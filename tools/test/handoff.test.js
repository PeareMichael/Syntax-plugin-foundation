import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("local handoff verifier confirms immutable contract and fixture identity without claiming remote host status", () => {
  const result = spawnSync(process.env.PYTHON ?? "python3", ["tools/verify_handoff.py"], {
    cwd: ROOT,
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.status, "PASS_LOCAL_HANDOFF");
  assert.equal(report.contractSourceCommit, "293baa3555d3292b93427fbc203b01d3415c805f");
  assert.equal(report.fixtureSetBlobSha, "6cd090451842b570551f11acedbfa0e1605712de");
  assert.equal(report.fixtureSetVersion, "0.2.0-draft");
  assert.equal(report.hostileZipCaseCount, 44);
  assert.equal(report.localCycleRecords, 5);
  assert.equal(report.remoteDevice1State, "NOT_QUERIED");
  assert.equal(report.hostTestStatus, "BLOCKED");
  assert.deepEqual(report.errors, []);
});
