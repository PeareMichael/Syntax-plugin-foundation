import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm, access, mkdir, symlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");

async function fixture(t) {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-package-test-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const project = path.join(temp, "plugin");
  const created = spawnSync(process.execPath, [CLI, "create", "--out", project], { cwd: ROOT, encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr || created.stdout);
  return { temp, project };
}

function packageProject(project, output, withPlaceholder = true) {
  const args = [CLI, "package", project, "--out", output];
  if (withPlaceholder) args.push("--test-only-placeholder-signature");
  return spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8" });
}

function inspect(packagePath) {
  return spawnSync(process.execPath, [CLI, "inspect", packagePath], { cwd: ROOT, encoding: "utf8" });
}

function rewriteZip(source, destination, mode) {
  const script = String.raw`
import sys, stat, zipfile
src, dst, mode = sys.argv[1:]
with zipfile.ZipFile(src, "r") as original, zipfile.ZipFile(dst, "w", allowZip64=False) as changed:
    for info in original.infolist():
        data = original.read(info)
        if mode == "tamper" and info.filename == "plugin/main.js":
            data += b"tampered"
        if mode == "dos-directory" and info.filename == "plugin/main.js":
            directory = zipfile.ZipInfo(info.filename)
            directory.create_system = 0
            directory.external_attr = 0x10
            changed.writestr(directory, data, compress_type=zipfile.ZIP_STORED)
        else:
            changed.writestr(info.filename, data, compress_type=zipfile.ZIP_STORED)
    if mode == "extra":
        changed.writestr("extra.txt", b"unexpected")
    elif mode == "duplicate":
        changed.writestr("manifest.json", original.read("manifest.json"))
    elif mode == "traversal":
        changed.writestr("plugin/../escape.js", b"unsafe")
    elif mode == "directory":
        changed.writestr("plugin/", b"")
    elif mode == "symlink":
        link = zipfile.ZipInfo("plugin/link")
        link.create_system = 3
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        changed.writestr(link, b"target")
    elif mode == "bomb":
        changed.writestr("plugin/bomb.bin", b"A" * 1000000, compress_type=zipfile.ZIP_DEFLATED)
    elif mode == "oversized":
        changed.writestr("plugin/large.bin", b"B" * (6 * 1024 * 1024), compress_type=zipfile.ZIP_STORED)
`;
  return spawnSync(process.env.PYTHON ?? "python3", ["-c", script, source, destination, mode], { cwd: ROOT, encoding: "utf8" });
}


async function mutateRawZip(source, destination, mode) {
  const bytes = Buffer.from(await readFile(source));
  const end = bytes.length - 22;
  if (mode === "gap-between-local-entries" || mode === "gap-before-central-directory") {
    const centralStart = bytes.readUInt32LE(end + 16);
    const centralSize = bytes.readUInt32LE(end + 12);
    const centralOffsets = [];
    let cursor = centralStart;
    const centralEnd = centralStart + centralSize;
    while (cursor < centralEnd) {
      assert.equal(bytes.readUInt32LE(cursor), 0x02014b50);
      centralOffsets.push(cursor);
      cursor += 46 + bytes.readUInt16LE(cursor + 28) +
        bytes.readUInt16LE(cursor + 30) + bytes.readUInt16LE(cursor + 32);
    }
    assert.equal(cursor, centralEnd);
    const gap = Buffer.from("UNREFERENCED-GAP");
    let insertion = centralStart;
    if (mode === "gap-between-local-entries") {
      const localOffsets = centralOffsets.map(offset => bytes.readUInt32LE(offset + 42)).sort((a, b) => a - b);
      assert.ok(localOffsets.length >= 2);
      const first = localOffsets[0];
      const nameLength = bytes.readUInt16LE(first + 26);
      const extraLength = bytes.readUInt16LE(first + 28);
      const compressedSize = bytes.readUInt32LE(first + 18);
      insertion = first + 30 + nameLength + extraLength + compressedSize;
      assert.equal(insertion, localOffsets[1]);
    }
    const shifted = Buffer.concat([bytes.subarray(0, insertion), gap, bytes.subarray(insertion)]);
    if (mode === "gap-between-local-entries") {
      for (const offset of centralOffsets) {
        const adjusted = offset + gap.length;
        const localOffset = shifted.readUInt32LE(adjusted + 42);
        if (localOffset >= insertion) shifted.writeUInt32LE(localOffset + gap.length, adjusted + 42);
      }
    }
    const newEnd = shifted.length - 22;
    shifted.writeUInt32LE(shifted.readUInt32LE(newEnd + 16) + gap.length, newEnd + 16);
    await writeFile(destination, shifted);
    return;
  }
  if (mode === "prepended-data") {
    const prefix = Buffer.from("SYNTAX-PREFIX!!");
    const shifted = Buffer.concat([prefix, bytes]);
    const endOffset = shifted.length - 22;
    const centralOffset = shifted.readUInt32LE(endOffset + 16) + prefix.length;
    const centralSize = shifted.readUInt32LE(endOffset + 12);
    shifted.writeUInt32LE(centralOffset, endOffset + 16);
    let cursor = centralOffset;
    const centralEnd = centralOffset + centralSize;
    while (cursor < centralEnd) {
      assert.equal(shifted.readUInt32LE(cursor), 0x02014b50);
      shifted.writeUInt32LE(shifted.readUInt32LE(cursor + 42) + prefix.length, cursor + 42);
      cursor += 46 + shifted.readUInt16LE(cursor + 28) +
        shifted.readUInt16LE(cursor + 30) + shifted.readUInt16LE(cursor + 32);
    }
    assert.equal(cursor, centralEnd);
    await writeFile(destination, shifted);
    return;
  }
  if (mode === "central-extra-truncated" || mode === "central-extra-length") {
    const centralSignature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    const firstCentral = bytes.indexOf(centralSignature);
    assert.notEqual(firstCentral, -1);
    const nameLength = bytes.readUInt16LE(firstCentral + 28);
    const extraLength = bytes.readUInt16LE(firstCentral + 30);
    const extraStart = firstCentral + 46 + nameLength;
    if (mode === "central-extra-truncated") {
      bytes.writeUInt16LE(extraLength + 1, firstCentral + 30);
    } else {
      const malformed = Buffer.from([0xfe, 0xca, 0xff, 0xff]);
      const shifted = Buffer.concat([bytes.subarray(0, extraStart), malformed, bytes.subarray(extraStart)]);
      shifted.writeUInt16LE(extraLength + malformed.length, firstCentral + 30);
      const endOffset = shifted.length - 22;
      shifted.writeUInt32LE(shifted.readUInt32LE(endOffset + 12) + malformed.length, endOffset + 12);
      await writeFile(destination, shifted);
      return;
    }
    await writeFile(destination, bytes);
    return;
  }
  if (mode === "zip64-local-extra" || mode === "zip64-central-extra") {
    const zip64 = Buffer.from([0x01, 0x00, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00]);
    const centralSignature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    const centralOffsets = [];
    for (let at = 0; (at = bytes.indexOf(centralSignature, at)) !== -1; at += 4) centralOffsets.push(at);
    assert.ok(centralOffsets.length >= 1);
    if (mode === "zip64-local-extra") {
      const localOffsets = centralOffsets.map(offset => bytes.readUInt32LE(offset + 42));
      const firstLocal = localOffsets[0];
      const nameLength = bytes.readUInt16LE(firstLocal + 26);
      const extraLength = bytes.readUInt16LE(firstLocal + 28);
      const insertion = firstLocal + 30 + nameLength;
      const shifted = Buffer.concat([bytes.subarray(0, insertion), zip64, bytes.subarray(insertion)]);
      shifted.writeUInt16LE(extraLength + zip64.length, firstLocal + 28);
      for (let index = 0; index < centralOffsets.length; index += 1) {
        const offset = centralOffsets[index] + zip64.length;
        shifted.writeUInt32LE(localOffsets[index] + (localOffsets[index] >= insertion ? zip64.length : 0), offset + 42);
      }
      const endOffset = shifted.length - 22;
      shifted.writeUInt32LE(shifted.readUInt32LE(endOffset + 16) + zip64.length, endOffset + 16);
      await writeFile(destination, shifted);
      return;
    }
    const firstCentral = centralOffsets[0];
    const nameLength = bytes.readUInt16LE(firstCentral + 28);
    const extraLength = bytes.readUInt16LE(firstCentral + 30);
    const insertion = firstCentral + 46 + nameLength;
    const shifted = Buffer.concat([bytes.subarray(0, insertion), zip64, bytes.subarray(insertion)]);
    shifted.writeUInt16LE(extraLength + zip64.length, firstCentral + 30);
    const endOffset = shifted.length - 22;
    shifted.writeUInt32LE(shifted.readUInt32LE(endOffset + 12) + zip64.length, endOffset + 12);
    await writeFile(destination, shifted);
    return;
  }
  if (mode === "trailing") {
    await writeFile(destination, Buffer.concat([bytes, Buffer.from("TRAILING")]));
    return;
  }
  if (mode === "multi-disk") bytes.writeUInt16LE(1, end + 4);
  else if (mode === "zip64") bytes.writeUInt16LE(0xffff, end + 10);
  else if (mode === "central-bounds") bytes.writeUInt32LE(0xffffff00, end + 16);
  else if (mode.startsWith("local-")) {
    const local = bytes.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
    assert.notEqual(local, -1);
    if (mode === "local-flags") bytes.writeUInt16LE(1, local + 6);
    else if (mode === "local-compression") bytes.writeUInt16LE(99, local + 8);
    else if (mode === "local-crc") bytes.writeUInt32LE(0x12345678, local + 14);
    else if (mode === "local-name") bytes[local + 30] ^= 0x01;
    else if (mode === "local-extra-truncated" || mode === "local-extra-length") {
      const nameLength = bytes.readUInt16LE(local + 26);
      const extra = local + 30 + nameLength;
      if (mode === "local-extra-truncated") {
        bytes.writeUInt16LE(1, local + 28);
      } else {
        bytes.writeUInt16LE(4, local + 28);
        bytes.writeUInt16LE(0xcafe, extra);
        bytes.writeUInt16LE(0xffff, extra + 2);
      }
    }
  } else if (mode === "overlapping-local-entries") {
    const centralSignature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    const centralOffsets = [];
    for (let at = 0; (at = bytes.indexOf(centralSignature, at)) !== -1; at += 4) centralOffsets.push(at);
    assert.ok(centralOffsets.length >= 2);
    const firstCentral = centralOffsets[0];
    const secondCentral = centralOffsets[1];
    const firstLocal = bytes.readUInt32LE(firstCentral + 42);
    const secondLocal = bytes.readUInt32LE(secondCentral + 42);
    const firstNameLength = bytes.readUInt16LE(firstLocal + 26);
    const firstExtraLength = bytes.readUInt16LE(firstLocal + 28);
    const firstData = firstLocal + 30 + firstNameLength + firstExtraLength;
    const secondNameLength = bytes.readUInt16LE(secondLocal + 26);
    const secondExtraLength = bytes.readUInt16LE(secondLocal + 28);
    const secondHeaderLength = 30 + secondNameLength + secondExtraLength;
    const secondHeader = Buffer.from(bytes.subarray(secondLocal, secondLocal + secondHeaderLength));
    secondHeader.copy(bytes, firstData);
    bytes.writeUInt32LE(firstData, secondCentral + 42);
  } else {
    const signature = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
    const central = bytes.indexOf(signature);
    assert.notEqual(central, -1);
    if (mode === "data-descriptor") bytes.writeUInt16LE(bytes.readUInt16LE(central + 8) | 0x08, central + 8);
    else if (mode === "encrypted") bytes.writeUInt16LE(bytes.readUInt16LE(central + 8) | 0x01, central + 8);
    else if (mode === "unsupported-compression") bytes.writeUInt16LE(99, central + 10);
  }
  await writeFile(destination, bytes);
}

test("payload reads reject final-file and parent-directory symlink swaps", async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-payload-nofollow-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const toolsDir = path.join(ROOT, "tools");
  const external = path.join(temp, "external");
  await mkdir(external);
  await writeFile(path.join(external, "secret.js"), "outside");
  const script = String.raw`
import sys
from pathlib import Path
sys.path.insert(0, sys.argv[1])
from package_plugin import PackageError, read_project_payload
try:
    read_project_payload(Path(sys.argv[2]), "plugin/main.js")
except PackageError as error:
    print("REJECTED:" + str(error))
else:
    print("ACCEPTED")
    raise SystemExit(3)
`;
  const invoke = project => spawnSync(process.env.PYTHON ?? "python3", [
    "-c", script, toolsDir, project
  ], { cwd: ROOT, encoding: "utf8" });

  const finalLinkProject = path.join(temp, "final-link-project");
  await mkdir(path.join(finalLinkProject, "plugin"), { recursive: true });
  await symlink(path.join(external, "secret.js"), path.join(finalLinkProject, "plugin/main.js"));
  const finalLink = invoke(finalLinkProject);
  assert.equal(finalLink.status, 0, finalLink.stderr || finalLink.stdout);
  assert.match(finalLink.stdout, /REJECTED:payload path could not be opened safely/);

  const parentLinkProject = path.join(temp, "parent-link-project");
  await mkdir(parentLinkProject);
  await symlink(external, path.join(parentLinkProject, "plugin"), "dir");
  const parentLink = invoke(parentLinkProject);
  assert.equal(parentLink.status, 0, parentLink.stderr || parentLink.stdout);
  assert.match(parentLink.stdout, /REJECTED:payload path could not be opened safely/);
});

test("package creation is deterministic for identical project source", async t => {
  const { temp, project } = await fixture(t);
  const first = path.join(temp, "first.zip");
  const second = path.join(temp, "second.zip");
  const a = packageProject(project, first);
  const b = packageProject(project, second);
  assert.equal(a.status, 0, a.stderr || a.stdout);
  assert.equal(b.status, 0, b.stderr || b.stdout);
  assert.deepEqual(await readFile(first), await readFile(second));
  assert.match(a.stdout, /TEST_PLACEHOLDER_NOT_A_SIGNATURE/);
  assert.match(a.stdout, /"hostInstallable": false/);
});

test("inspector validates the package but never treats placeholder signature as trusted", async t => {
  const { temp, project } = await fixture(t);
  const output = path.join(temp, "sample.zip");
  const built = packageProject(project, output);
  assert.equal(built.status, 0, built.stderr || built.stdout);
  const inspected = inspect(output);
  assert.equal(inspected.status, 0, inspected.stderr || inspected.stdout);
  const result = JSON.parse(inspected.stdout);
  assert.equal(result.packageFormat, "syntax-plugin-zip/1");
  assert.equal(result.signatureStatus, "TEST_PLACEHOLDER_NOT_A_SIGNATURE");
  assert.equal(result.publisherTrust, "NOT_EVALUATED");
  assert.equal(result.hostInstallable, false);
  assert.equal(result.inspectionStatus, "PASS_LOCAL_REFERENCE_INSPECTION");
  assert.equal(result.contractSourceCommit, "293baa3555d3292b93427fbc203b01d3415c805f");
  assert.equal(result.contractVersion, "0.2.0-draft");
  assert.equal(result.hostApiVersion, "1.1.0");
  assert.equal(result.fixtureSetVersion, "0.2.0-draft");
  assert.equal(result.fixtureSetBlobSha, "6cd090451842b570551f11acedbfa0e1605712de");
  assert.equal(result.hostTestStatus, "NOT_RUN");
  assert.equal(result.compatibilityStatus, "DRAFT_LOCAL_ONLY");
  assert.match(result.sourceCommit, /^[a-f0-9]{40}$/);
});

test("package creation requires explicit test-only placeholder mode", async t => {
  const { temp, project } = await fixture(t);
  const output = path.join(temp, "not-created.zip");
  const result = packageProject(project, output, false);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /test-only-placeholder-signature/);
  await assert.rejects(access(output));
});

test("package creation refuses to overwrite an existing archive", async t => {
  const { temp, project } = await fixture(t);
  const output = path.join(temp, "existing.zip");
  await writeFile(output, "keep");
  const result = packageProject(project, output);
  assert.notEqual(result.status, 0);
  assert.equal(await readFile(output, "utf8"), "keep");
});

test("inspector rejects DOS directory attributes even when the entry name looks like a file", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  const malformed = path.join(temp, "dos-directory.zip");
  assert.equal(packageProject(project, source).status, 0);
  const rewritten = rewriteZip(source, malformed, "dos-directory");
  assert.equal(rewritten.status, 0, rewritten.stderr || rewritten.stdout);
  const inspected = inspect(malformed);
  assert.notEqual(inspected.status, 0);
  assert.match(inspected.stderr, /ZIP directory attributes are not permitted/);
});

test("inspector rejects a truncated archive", async t => {
  const { temp, project } = await fixture(t);
  const output = path.join(temp, "source.zip");
  assert.equal(packageProject(project, output).status, 0);
  const bytes = await readFile(output);
  const truncated = path.join(temp, "truncated.zip");
  await writeFile(truncated, bytes.subarray(0, bytes.length - 20));
  const result = inspect(truncated);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_PACKAGE:/);
});

test("inspector rejects undeclared archive entries", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  const mutated = path.join(temp, "extra.zip");
  assert.equal(packageProject(project, source).status, 0);
  const rewrite = rewriteZip(source, mutated, "extra");
  assert.equal(rewrite.status, 0, rewrite.stderr);
  const result = inspect(mutated);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /undeclared root or metadata entry/);
});

test("inspector rejects duplicate archive paths", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  const mutated = path.join(temp, "duplicate.zip");
  assert.equal(packageProject(project, source).status, 0);
  const rewrite = rewriteZip(source, mutated, "duplicate");
  assert.equal(rewrite.status, 0, rewrite.stderr);
  const result = inspect(mutated);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /duplicate ZIP entry path/);
});

test("inspector rejects path traversal entries", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  const mutated = path.join(temp, "traversal.zip");
  assert.equal(packageProject(project, source).status, 0);
  const rewrite = rewriteZip(source, mutated, "traversal");
  assert.equal(rewrite.status, 0, rewrite.stderr);
  const result = inspect(mutated);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unsafe|dot segment/);
});

test("inspector rejects payload tampering against the manifest inventory", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  const mutated = path.join(temp, "tampered.zip");
  assert.equal(packageProject(project, source).status, 0);
  const rewrite = rewriteZip(source, mutated, "tamper");
  assert.equal(rewrite.status, 0, rewrite.stderr);
  const result = inspect(mutated);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /payload size mismatch|payload SHA-256 mismatch/);
});


test("inspector rejects unreferenced bytes between local entries and before the central directory", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  for (const mode of ["gap-between-local-entries", "gap-before-central-directory"]) {
    const mutated = path.join(temp, mode + ".zip");
    await mutateRawZip(source, mutated, mode);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, /unreferenced bytes/);
  }
});

test("inspector rejects otherwise valid ZIP archives with prepended data", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  const mutated = path.join(temp, "prepended.zip");
  assert.equal(packageProject(project, source).status, 0);
  await mutateRawZip(source, mutated, "prepended-data");
  const result = inspect(mutated);
  assert.notEqual(result.status, 0, "prepended ZIP data unexpectedly passed");
  assert.match(result.stderr, /ZIP prepended data is not permitted/);
});

test("inspector rejects ZIP64, multi-disk, trailing data and invalid central bounds", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  const cases = [
    ["zip64", /ZIP64/],
    ["multi-disk", /multi-disk/],
    ["trailing", /trailing data|truncated/],
    ["central-bounds", /central directory bounds/]
  ];
  for (const [mode, expected] of cases) {
    const mutated = path.join(temp, mode + ".zip");
    await mutateRawZip(source, mutated, mode);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, expected, mode);
  }
});

test("inspector rejects ZIP64 extra fields in either local or central records", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  for (const mode of ["zip64-local-extra", "zip64-central-extra"]) {
    const mutated = path.join(temp, mode + ".zip");
    await mutateRawZip(source, mutated, mode);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, /ZIP64 .*extra fields are not permitted/);
  }
});

test("inspector rejects malformed central ZIP extra-field lengths", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  const cases = ["central-extra-truncated", "central-extra-length"];
  for (const mode of cases) {
    const mutated = path.join(temp, mode + ".zip");
    await mutateRawZip(source, mutated, mode);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, /E_PACKAGE: invalid ZIP archive:/, mode);
  }
});

test("inspector rejects local ZIP headers that disagree with central metadata", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  const cases = [
    ["local-flags", /local and central flags or compression method differ/],
    ["local-compression", /local and central flags or compression method differ/],
    ["local-crc", /local and central size or CRC metadata differ/],
    ["local-name", /local and central filenames differ/],
    ["local-extra-truncated", /malformed ZIP extra field/],
    ["local-extra-length", /malformed ZIP extra field length/]
  ];
  for (const [mode, expected] of cases) {
    const mutated = path.join(temp, mode + ".zip");
    await mutateRawZip(source, mutated, mode);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, expected, mode);
  }
});

test("inspector rejects overlapping ZIP local-entry ranges", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  const mutated = path.join(temp, "overlap.zip");
  await mutateRawZip(source, mutated, "overlapping-local-entries");
  const result = inspect(mutated);
  assert.notEqual(result.status, 0, "overlapping local entries unexpectedly passed");
  assert.match(result.stderr, /ZIP local entries overlap/);
});

test("inspector rejects encryption, data descriptors and unsupported compression", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  const cases = [
    ["encrypted", /encrypted/],
    ["data-descriptor", /data-descriptor/],
    ["unsupported-compression", /compression/]
  ];
  for (const [mode, expected] of cases) {
    const mutated = path.join(temp, mode + ".zip");
    await mutateRawZip(source, mutated, mode);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, expected, mode);
  }
});

test("inspector rejects directory entries, symlinks and resource-limit violations", async t => {
  const { temp, project } = await fixture(t);
  const source = path.join(temp, "source.zip");
  assert.equal(packageProject(project, source).status, 0);
  const cases = [
    ["directory", /directory entries/],
    ["symlink", /special-file/],
    ["bomb", /expansion ratio/],
    ["oversized", /exceeds 5 MiB/]
  ];
  for (const [mode, expected] of cases) {
    const mutated = path.join(temp, mode + ".zip");
    const rewrite = rewriteZip(source, mutated, mode);
    assert.equal(rewrite.status, 0, rewrite.stderr || rewrite.stdout);
    const result = inspect(mutated);
    assert.notEqual(result.status, 0, mode + " unexpectedly passed");
    assert.match(result.stderr, expected, mode);
  }
});


test("compatibility report binds package digest, exact contract pin and blocked host status", async t => {
  const { temp, project } = await fixture(t);
  const packagePath = path.join(temp, "sample.zip");
  assert.equal(packageProject(project, packagePath).status, 0);
  const blocker = "Device 1 host test-install path and runtime are not available.";
  const reportRun = spawnSync(process.execPath, [
    CLI, "report", packagePath, "--host-test-status", "blocked", "--blocker", blocker
  ], { cwd: ROOT, encoding: "utf8" });
  assert.equal(reportRun.status, 0, reportRun.stderr || reportRun.stdout);
  const report = JSON.parse(reportRun.stdout);
  assert.equal(report.reportFormat, "syntax.plugin-compatibility-report/1");
  assert.equal(report.contractSourceCommit, "293baa3555d3292b93427fbc203b01d3415c805f");
  assert.equal(report.fixtureSetBlobSha, "6cd090451842b570551f11acedbfa0e1605712de");
  assert.equal(report.hostTestStatus, "BLOCKED");
  assert.equal(report.hostBlocker, blocker);
  assert.equal(report.compatibilityStatus, "HOST_TEST_BLOCKED");
  assert.equal(report.hostInstallable, false);
  assert.match(report.packageSha256, /^[a-f0-9]{64}$/);
  assert.match(report.sourceCommit, /^[a-f0-9]{40}$/);
});

test("local compatibility report cannot assert a real host pass", async t => {
  const { temp, project } = await fixture(t);
  const packagePath = path.join(temp, "sample.zip");
  assert.equal(packageProject(project, packagePath).status, 0);
  const result = spawnSync(process.execPath, [
    CLI, "report", packagePath, "--host-test-status", "passed"
  ], { cwd: ROOT, encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /cannot assert a host pass/);
});


test("package builder removes a partial archive after an injected post-create failure", async t => {
  const { temp, project } = await fixture(t);
  const output = path.join(temp, "partial.zip");
  const result = spawnSync(process.execPath, [
    CLI, "package", project, "--out", output, "--test-only-placeholder-signature"
  ], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, SYNTAX_TEST_FAIL_AFTER_PACKAGE_OPEN: "1" }
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /test-only injected failure after package file creation/);
  await assert.rejects(access(output));
});


test("package bytes remain identical across separate processes and working directories", async t => {
  const { temp, project } = await fixture(t);
  const first = path.join(temp, "from-repo.zip");
  const second = path.join(temp, "from-temp-cwd.zip");
  const a = packageProject(project, first);
  const b = spawnSync(process.execPath, [
    CLI, "package", project, "--out", second, "--test-only-placeholder-signature"
  ], { cwd: temp, encoding: "utf8" });
  assert.equal(a.status, 0, a.stderr || a.stdout);
  assert.equal(b.status, 0, b.stderr || b.stdout);
  const firstReport = JSON.parse(a.stdout);
  const secondReport = JSON.parse(b.stdout);
  assert.equal(firstReport.packageSha256, secondReport.packageSha256);
  assert.deepEqual(await readFile(first), await readFile(second));
});


test("package builder refuses output paths inside the plugin project without mutating it", async t => {
  const { project } = await fixture(t);
  const output = path.join(project, "plugin", "generated-package.zip");
  const result = packageProject(project, output);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /refusing to write a package inside the plugin project/);
  await assert.rejects(access(output));
  const validation = spawnSync(process.execPath, [CLI, "validate", project], {
    cwd: ROOT, encoding: "utf8"
  });
  assert.equal(validation.status, 0, validation.stderr || validation.stdout);
});
