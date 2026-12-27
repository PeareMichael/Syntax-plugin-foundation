import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");

async function createProject(t) {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-package-profile-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const project = path.join(temp, "plugin");
  const created = spawnSync(process.execPath, [CLI, "create", "--out", project], { cwd: ROOT, encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr || created.stdout);
  return { temp, project };
}

async function setPayloadCount(project, count) {
  const manifestPath = path.join(project, "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const existing = new Set(manifest.files.map(item => item.path));
  let index = 0;
  while (manifest.files.length < count) {
    const name = `plugin/boundary-${String(index++).padStart(3, "0")}.js`;
    if (existing.has(name)) continue;
    const data = Buffer.from("export const boundary = true;\n", "utf8");
    await mkdir(path.dirname(path.join(project, name)), { recursive: true });
    await writeFile(path.join(project, name), data);
    manifest.files.push({
      path: name,
      size: data.length,
      sha256: createHash("sha256").update(data).digest("hex")
    });
    existing.add(name);
  }
  manifest.files.sort((a, b) => Buffer.compare(Buffer.from(a.path, "ascii"), Buffer.from(b.path, "ascii")));
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
}

function packageProject(project, output) {
  return spawnSync(process.execPath, [
    CLI, "package", project, "--out", output, "--test-only-placeholder-signature"
  ], { cwd: ROOT, encoding: "utf8" });
}

function inspectPackage(output) {
  return spawnSync(process.execPath, [CLI, "inspect", output], { cwd: ROOT, encoding: "utf8" });
}

test("draft package profile accepts exactly 61 payloads and emits 64 ZIP entries", async t => {
  const { temp, project } = await createProject(t);
  await setPayloadCount(project, 61);
  const output = path.join(temp, "boundary-61.zip");
  const result = packageProject(project, output);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const inspected = inspectPackage(output);
  assert.equal(inspected.status, 0, inspected.stderr || inspected.stdout);
  const report = JSON.parse(inspected.stdout);
  assert.equal(report.payloadFiles, 61);
  const count = spawnSync(process.env.PYTHON ?? "python3", [
    "-c", "import sys,zipfile; print(len(zipfile.ZipFile(sys.argv[1]).infolist()))", output
  ], { cwd: ROOT, encoding: "utf8" });
  assert.equal(count.status, 0, count.stderr || count.stdout);
  assert.equal(Number(count.stdout.trim()), 64);
  assert.equal(report.hostInstallable, false);
  assert.equal(report.compatibilityStatus, "DRAFT_LOCAL_ONLY");
});

test("draft package profile rejects 62 payloads before archive creation", async t => {
  const { temp, project } = await createProject(t);
  await setPayloadCount(project, 62);
  const output = path.join(temp, "boundary-62.zip");
  const result = packageProject(project, output);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_MANIFEST_SCHEMA|is too long/i);
  await assert.rejects(readFile(output));
});

test("draft package profile accepts a 5 MiB payload and rejects 5 MiB plus one byte", async t => {
  const { temp, project } = await createProject(t);
  const manifestPath = path.join(project, "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const mainPath = path.join(project, "plugin", "main.js");
  const exact = Buffer.alloc(5 * 1024 * 1024, 0x61);
  await writeFile(mainPath, exact);
  manifest.files[0].size = exact.length;
  manifest.files[0].sha256 = createHash("sha256").update(exact).digest("hex");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

  const acceptedPath = path.join(temp, "file-limit-accepted.zip");
  const accepted = packageProject(project, acceptedPath);
  assert.equal(accepted.status, 0, accepted.stderr || accepted.stdout);
  const inspected = inspectPackage(acceptedPath);
  assert.equal(inspected.status, 0, inspected.stderr || inspected.stdout);
  assert.equal(JSON.parse(inspected.stdout).payloadFiles, 1);

  const over = Buffer.concat([exact, Buffer.from([0x61])]);
  await writeFile(mainPath, over);
  manifest.files[0].size = over.length;
  manifest.files[0].sha256 = createHash("sha256").update(over).digest("hex");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const rejectedPath = path.join(temp, "file-limit-rejected.zip");
  const rejected = packageProject(project, rejectedPath);
  assert.notEqual(rejected.status, 0, "5 MiB plus one byte unexpectedly passed");
  assert.match(rejected.stderr, /greater than the maximum of 5242880/);
  await assert.rejects(readFile(rejectedPath));
});


test("draft package inspector accepts exactly 25 MiB expanded payload and rejects 25 MiB plus one byte", async t => {
  const { temp, project } = await createProject(t);
  const script = String.raw`
import hashlib, json, os, random, stat, sys, zipfile
from pathlib import Path
import rfc8785

root, project_name, output_name, mode = sys.argv[1:]
sys.path.insert(0, str(Path(root) / "tools"))
import package_plugin

project = Path(project_name)
output = Path(output_name)
manifest_path = project / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
manifest["files"] = []
payloads = {}

def payload_bytes(seed, length):
    left = random.Random(seed).randbytes(12 * 1024)
    right = random.Random(seed + 1000).randbytes(12 * 1024)
    pair = left + right
    return (pair * (length // len(pair) + 1))[:length]

for index in range(5):
    name = "plugin/main.js" if index == 0 else "plugin/expanded-%02d.bin" % index
    data = payload_bytes(index + 1, 5 * 1024 * 1024)
    (project / name).parent.mkdir(parents=True, exist_ok=True)
    (project / name).write_bytes(data)
    manifest["files"].append({
        "path": name,
        "size": len(data),
        "sha256": hashlib.sha256(data).hexdigest()
    })
    payloads[name] = data

if mode == "over":
    name = "plugin/expanded-over.bin"
    data = b"x"
    (project / name).write_bytes(data)
    manifest["files"].append({
        "path": name,
        "size": len(data),
        "sha256": hashlib.sha256(data).hexdigest()
    })
    payloads[name] = data

manifest["files"].sort(key=lambda item: item["path"].encode("ascii"))
manifest_raw = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")
manifest_path.write_bytes(manifest_raw)
statement = {
    "format": package_plugin.PUBLISHER_FORMAT,
    "pluginId": manifest["id"],
    "pluginVersion": manifest["version"],
    "publisherId": manifest["publisher"]["id"],
    "manifestSha256": hashlib.sha256(manifest_raw).hexdigest(),
    "payloadInventorySha256": package_plugin.inventory_digest(manifest),
    "packageFormat": package_plugin.PACKAGE_FORMAT,
    "keyId": package_plugin.TEST_KEY_ID,
    "createdAt": package_plugin.TEST_CREATED_AT,
    "signatureAlgorithm": "Ed25519"
}
entries = {
    "manifest.json": manifest_raw,
    "META-INF/syntax/publisher.json": rfc8785.dumps(statement),
    "META-INF/syntax/publisher.sig": bytes(64),
    **payloads
}
with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6, allowZip64=False) as archive:
    archive.comment = b""
    for name, data in sorted(entries.items()):
        info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.create_system = 3
        info.external_attr = (stat.S_IFREG | 0o644) << 16
        info.flag_bits = 0
        archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)
print(output.stat().st_size)
`;
  const python = process.env.PYTHON ?? "python3";
  const exactPath = path.join(temp, "expanded-exact-limit.zip");
  const exactBuild = spawnSync(python, ["-c", script, ROOT, project, exactPath, "exact"], {
    cwd: ROOT, encoding: "utf8"
  });
  assert.equal(exactBuild.status, 0, exactBuild.stderr || exactBuild.stdout);
  assert.ok(Number(exactBuild.stdout.trim()) < 25 * 1024 * 1024);
  const exact = inspectPackage(exactPath);
  assert.equal(exact.status, 0, exact.stderr || exact.stdout);
  assert.equal(JSON.parse(exact.stdout).payloadFiles, 5);

  const overPath = path.join(temp, "expanded-over-limit.zip");
  const overBuild = spawnSync(python, ["-c", script, ROOT, project, overPath, "over"], {
    cwd: ROOT, encoding: "utf8"
  });
  assert.equal(overBuild.status, 0, overBuild.stderr || overBuild.stdout);
  assert.ok(Number(overBuild.stdout.trim()) < 25 * 1024 * 1024);
  const over = inspectPackage(overPath);
  assert.notEqual(over.status, 0, "25 MiB plus one byte of expanded payload unexpectedly passed");
  assert.match(over.stderr, /streamed payload size limit exceeded/);
});


test("draft package inspector rejects a compressed archive larger than 25 MiB before ZIP parsing", async t => {
  const { temp, project } = await createProject(t);
  const script = [
    "import hashlib, json, random, stat, sys, zipfile",
    "from pathlib import Path",
    "import rfc8785",
    "root, project_name, output_name = sys.argv[1:]",
    "sys.path.insert(0, str(Path(root) / 'tools'))",
    "import package_plugin",
    "project = Path(project_name)",
    "output = Path(output_name)",
    "manifest_path = project / 'manifest.json'",
    "manifest = json.loads(manifest_path.read_text(encoding='utf-8'))",
    "manifest['files'] = []",
    "payloads = {}",
    "for index in range(5):",
    "    name = 'plugin/main.js' if index == 0 else 'plugin/random-%02d.bin' % index",
    "    data = random.Random(index + 700).randbytes(5 * 1024 * 1024)",
    "    (project / name).parent.mkdir(parents=True, exist_ok=True)",
    "    (project / name).write_bytes(data)",
    "    manifest['files'].append({'path': name, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest()})",
    "    payloads[name] = data",
    "manifest['files'].sort(key=lambda item: item['path'].encode('ascii'))",
    "manifest_raw = (json.dumps(manifest, indent=2) + '\\n').encode('utf-8')",
    "manifest_path.write_bytes(manifest_raw)",
    "statement = {'format': package_plugin.PUBLISHER_FORMAT, 'pluginId': manifest['id'], 'pluginVersion': manifest['version'], 'publisherId': manifest['publisher']['id'], 'manifestSha256': hashlib.sha256(manifest_raw).hexdigest(), 'payloadInventorySha256': package_plugin.inventory_digest(manifest), 'packageFormat': package_plugin.PACKAGE_FORMAT, 'keyId': package_plugin.TEST_KEY_ID, 'createdAt': package_plugin.TEST_CREATED_AT, 'signatureAlgorithm': 'Ed25519'}",
    "entries = {'manifest.json': manifest_raw, 'META-INF/syntax/publisher.json': rfc8785.dumps(statement), 'META-INF/syntax/publisher.sig': bytes(64), **payloads}",
    "with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6, allowZip64=False) as archive:",
    "    archive.comment = b''",
    "    for name, data in sorted(entries.items()):",
    "        info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))",
    "        info.compress_type = zipfile.ZIP_DEFLATED",
    "        info.create_system = 3",
    "        info.external_attr = (stat.S_IFREG | 0o644) << 16",
    "        archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6)",
    "print(output.stat().st_size)"
  ].join("\n");
  const output = path.join(temp, "compressed-over-limit.zip");
  const built = spawnSync(process.env.PYTHON ?? "python3", ["-c", script, ROOT, project, output], {
    cwd: ROOT, encoding: "utf8"
  });
  assert.equal(built.status, 0, built.stderr || built.stdout);
  assert.ok(Number(built.stdout.trim()) > 25 * 1024 * 1024);
  const inspected = inspectPackage(output);
  assert.notEqual(inspected.status, 0);
  assert.match(inspected.stderr, /compressed package exceeds 25 MiB/);
});


test("draft package inspector accepts an archive exactly 25 MiB", async t => {
  const { temp, project } = await createProject(t);
  const script = [
    "import hashlib, io, json, random, stat, sys, zipfile",
    "from pathlib import Path",
    "import rfc8785",
    "root, project_name, output_name = sys.argv[1:]",
    "sys.path.insert(0, str(Path(root) / 'tools'))",
    "import package_plugin",
    "project = Path(project_name)",
    "output = Path(output_name)",
    "manifest_path = project / 'manifest.json'",
    "manifest = json.loads(manifest_path.read_text(encoding='utf-8'))",
    "manifest['files'] = []",
    "target = 25 * 1024 * 1024",
    "lengths = [5 * 1024 * 1024] * 5",
    "for attempt in range(10):",
    "    payloads = {}",
    "    manifest['files'] = []",
    "    for index, length in enumerate(lengths):",
    "        name = 'plugin/main.js' if index == 0 else 'plugin/exact-%02d.bin' % index",
    "        data = random.Random(index + 900).randbytes(length)",
    "        (project / name).parent.mkdir(parents=True, exist_ok=True)",
    "        (project / name).write_bytes(data)",
    "        manifest['files'].append({'path': name, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest()})",
    "        payloads[name] = data",
    "    manifest['files'].sort(key=lambda item: item['path'].encode('ascii'))",
    "    manifest_raw = (json.dumps(manifest, indent=2) + '\\\\n').encode('utf-8')",
    "    manifest_path.write_bytes(manifest_raw)",
    "    statement = {'format': package_plugin.PUBLISHER_FORMAT, 'pluginId': manifest['id'], 'pluginVersion': manifest['version'], 'publisherId': manifest['publisher']['id'], 'manifestSha256': hashlib.sha256(manifest_raw).hexdigest(), 'payloadInventorySha256': package_plugin.inventory_digest(manifest), 'packageFormat': package_plugin.PACKAGE_FORMAT, 'keyId': package_plugin.TEST_KEY_ID, 'createdAt': package_plugin.TEST_CREATED_AT, 'signatureAlgorithm': 'Ed25519'}",
    "    entries = {'manifest.json': manifest_raw, 'META-INF/syntax/publisher.json': rfc8785.dumps(statement), 'META-INF/syntax/publisher.sig': bytes(64), **payloads}",
    "    buffer = io.BytesIO()",
    "    with zipfile.ZipFile(buffer, 'w', compression=zipfile.ZIP_STORED, allowZip64=False) as archive:",
    "        archive.comment = b''",
    "        for name, data in sorted(entries.items()):",
    "            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))",
    "            info.compress_type = zipfile.ZIP_STORED",
    "            info.create_system = 3",
    "            info.external_attr = (stat.S_IFREG | 0o644) << 16",
    "            archive.writestr(info, data)",
    "    package_bytes = buffer.getvalue()",
    "    delta = len(package_bytes) - target",
    "    if delta == 0:",
    "        break",
    "    lengths[-1] -= delta",
    "    if lengths[-1] <= 0:",
    "        raise RuntimeError('could not converge on exact archive size')",
    "else:",
    "    raise RuntimeError('exact package-size construction did not converge')",
    "output.write_bytes(package_bytes)",
    "print(len(package_bytes))"
  ].join("\n");
  const output = path.join(temp, "compressed-exact-limit.zip");
  const built = spawnSync(process.env.PYTHON ?? "python3", ["-c", script, ROOT, project, output], {
    cwd: ROOT, encoding: "utf8"
  });
  assert.equal(built.status, 0, built.stderr || built.stdout);
  assert.equal(Number(built.stdout.trim()), 25 * 1024 * 1024);
  const inspected = inspectPackage(output);
  assert.equal(inspected.status, 0, inspected.stderr || inspected.stdout);
  assert.equal(JSON.parse(inspected.stdout).packageBytes, 25 * 1024 * 1024);
});
