import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");
const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-foundation-v04-"));
const project = path.join(temp, "foundation-demo");
const archive = path.join(temp, "foundation-demo.zip");
const blocker = "Device 1 host test-install path/runtime/admission gates are not ready.";

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], { cwd: ROOT, encoding: "utf8" });
}

try {
  const create = run(["create", "--template", "foundation-demo", "--out", project]);
  assert.equal(create.status, 0, create.stderr || create.stdout);

  const validate = run(["validate", project]);
  assert.equal(validate.status, 0, validate.stderr || validate.stdout);

  const build = run(["package", project, "--out", archive, "--test-only-placeholder-signature"]);
  assert.equal(build.status, 0, build.stderr || build.stdout);
  const built = JSON.parse(build.stdout);

  const inspect = run(["inspect", archive]);
  assert.equal(inspect.status, 0, inspect.stderr || inspect.stdout);
  const inspected = JSON.parse(inspect.stdout);

  const compatibility = run([
    "report", archive,
    "--host-test-status", "blocked",
    "--blocker", blocker
  ]);
  assert.equal(compatibility.status, 0, compatibility.stderr || compatibility.stdout);
  const report = JSON.parse(compatibility.stdout);

  assert.equal(built.packageSha256, inspected.packageSha256);
  assert.equal(inspected.packageSha256, report.packageSha256);
  assert.equal(report.hostTestStatus, "BLOCKED");
  assert.equal(report.hostBlocker, blocker);
  assert.equal(report.hostInstallable, false);
  assert.equal(report.signatureStatus, "TEST_PLACEHOLDER_NOT_A_SIGNATURE");
  assert.equal(report.contractSourceCommit, "293baa3555d3292b93427fbc203b01d3415c805f");
  assert.equal(report.fixtureSetBlobSha, "6cd090451842b570551f11acedbfa0e1605712de");

  console.log("PASS foundation-demo create → validate → package → inspect → compatibility-report");
  console.log("V0.4_PACKAGE_SHA256=" + report.packageSha256);
  console.log("V0.4_SOURCE_COMMIT=" + report.sourceCommit);
  console.log("V0.4_HOST_TEST_STATUS=" + report.hostTestStatus);
  console.log("V0.4_HOST_INSTALLABLE=" + report.hostInstallable);
} finally {
  await rm(temp, { recursive: true, force: true });
}
