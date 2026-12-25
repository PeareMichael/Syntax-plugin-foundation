import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm, access } from "node:fs/promises";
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
import sys, zipfile
src, dst, mode = sys.argv[1:]
with zipfile.ZipFile(src, "r") as original, zipfile.ZipFile(dst, "w", allowZip64=False) as changed:
    for info in original.infolist():
        data = original.read(info)
        if mode == "tamper" and info.filename == "plugin/main.js":
            data += b"tampered"
        changed.writestr(info.filename, data, compress_type=zipfile.ZIP_STORED)
    if mode == "extra":
        changed.writestr("extra.txt", b"unexpected")
    elif mode == "duplicate":
        changed.writestr("manifest.json", original.read("manifest.json"))
    elif mode == "traversal":
        changed.writestr("plugin/../escape.js", b"unsafe")
`;
  return spawnSync(process.env.PYTHON ?? "python3", ["-c", script, source, destination, mode], { cwd: ROOT, encoding: "utf8" });
}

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
