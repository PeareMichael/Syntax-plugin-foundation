import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");
const MINIMAL_SOURCE = path.join(ROOT, "plugins/minimal-host-test/plugin/main.js");
const BLOCKER = "Device 1 accepted contract, publisher trust/admission, consent and controlled host test-install/runtime path are not yet available.";
const PLUGIN = Object.freeze({
  id: "org.example.syntax.host-test",
  name: "SYNTAX Minimal Host Test",
  description: "Minimal single-capability plugin candidate for the SYNTAX host integration test."
});

function run(args) {
  const result = spawnSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: "utf8"
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error("SYNTAX plugin CLI failed (" + args[0] + "): " + (result.stderr || result.stdout));
  }
  return result.stdout;
}

async function buildOnce(directory, label) {
  const project = path.join(directory, "project");
  const archive = path.join(directory, "syntax-minimal-host-test.zip");

  run([
    "create", "--template", "universal",
    "--id", PLUGIN.id,
    "--name", PLUGIN.name,
    "--description", PLUGIN.description,
    "--publisher-id", "org.example.syntax.development",
    "--publisher-name", "SYNTAX Development Placeholder",
    "--entry-source", MINIMAL_SOURCE,
    "--out", project
  ], { jsonOutput: false });

  const manifest = JSON.parse(await readFile(path.join(project, "manifest.json"), "utf8"));
  const generatedEntry = await readFile(path.join(project, "plugin/main.js"), "utf8");
  const expectedEntry = await readFile(MINIMAL_SOURCE, "utf8");
  assert.equal(generatedEntry, expectedEntry, "generated package must contain the dedicated minimal plugin source");
  assert.equal(manifest.id, PLUGIN.id);
  assert.deepEqual(manifest.requestedCapabilities.map(item => item.id + "@" + item.version), [
    "ui.panel.present@1"
  ]);

  run(["validate", project], { jsonOutput: false });
  const built = JSON.parse(run(["package", project, "--out", archive, "--test-only-placeholder-signature"]));
  const inspected = JSON.parse(run(["inspect", archive]));
  const report = JSON.parse(run([
    "report", archive,
    "--host-test-status", "blocked",
    "--blocker", BLOCKER
  ]));
  const bytes = await readFile(archive);
  const digest = createHash("sha256").update(bytes).digest("hex");

  assert.equal(built.packageSha256, digest);
  assert.equal(inspected.packageSha256, digest);
  assert.equal(report.packageSha256, digest);
  assert.equal(report.pluginId, PLUGIN.id);
  assert.equal(report.pluginVersion, "0.1.0");
  assert.equal(report.hostTestStatus, "BLOCKED");
  assert.equal(report.hostBlocker, BLOCKER);
  assert.equal(report.hostInstallable, false);
  assert.equal(report.signatureStatus, "TEST_PLACEHOLDER_NOT_A_SIGNATURE");
  assert.equal(report.contractSourceCommit, "293baa3555d3292b93427fbc203b01d3415c805f");
  assert.equal(report.fixtureSetBlobSha, "6cd090451842b570551f11acedbfa0e1605712de");

  return { label, bytes, digest, report };
}

async function main() {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-minimal-host-test-"));
  try {
    const firstDir = path.join(temporary, "first");
    const secondDir = path.join(temporary, "second");
    await mkdir(firstDir);
    await mkdir(secondDir);
    const first = await buildOnce(firstDir, "first");
    const second = await buildOnce(secondDir, "second");

    assert.ok(first.bytes.equals(second.bytes), "minimal test package must be byte-for-byte reproducible");
    assert.equal(first.digest, second.digest);

    console.log("PASS dedicated minimal host-test source: create → validate → package → inspect → blocked compatibility report");
    console.log("PASS least-privilege capability: ui.panel.present@1 only");
    console.log("PASS byte-for-byte reproduction across independent output directories");
    console.log("MINIMAL_TEST_PLUGIN_ID=" + PLUGIN.id);
    console.log("MINIMAL_TEST_PLUGIN_VERSION=" + first.report.pluginVersion);
    console.log("MINIMAL_TEST_PLUGIN_PACKAGE_SHA256=" + first.digest);
    console.log("MINIMAL_TEST_PLUGIN_SIGNATURE_STATUS=TEST_PLACEHOLDER_NOT_A_SIGNATURE");
    console.log("MINIMAL_TEST_PLUGIN_PUBLISHER_TRUST=NOT_EVALUATED");
    console.log("MINIMAL_TEST_PLUGIN_HOST_TEST_STATUS=BLOCKED");
    console.log("MINIMAL_TEST_PLUGIN_HOST_INSTALLABLE=false");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

main().catch(error => {
  process.stderr.write(String(error && error.message ? error.message : "Minimal host-test plugin smoke failed") + "\n");
  process.exitCode = 1;
});
