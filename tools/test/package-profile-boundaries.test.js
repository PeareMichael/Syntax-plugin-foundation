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
