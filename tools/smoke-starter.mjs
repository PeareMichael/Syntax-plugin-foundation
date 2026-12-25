import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-plugin-smoke-"));
const project = path.join(temp, "sample-plugin");
const cli = path.join(root, "tools/syntax-plugin.mjs");

try {
  const create = spawnSync(process.execPath, [cli, "create", "--out", project], { cwd: root, encoding: "utf8" });
  assert.equal(create.status, 0, create.stderr || create.stdout);
  const validate = spawnSync(process.execPath, [cli, "validate", project], { cwd: root, encoding: "utf8" });
  assert.equal(validate.status, 0, validate.stderr || validate.stdout);
  assert.match(validate.stdout, /RESULT: PASS/);
  console.log("PASS starter create → validate smoke test");
  console.log("NOTE: package, host install and runtime execution are not part of this smoke test.");
} finally {
  await rm(temp, { recursive: true, force: true });
}
