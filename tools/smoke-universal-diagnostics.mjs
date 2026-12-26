import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");
const PROJECT = path.join(ROOT, "plugins/universal-diagnostics");
const BLOCKER = "Device 1 production host runtime, package trust/admission, consent UI and controlled host test-install route are not accepted.";

function run(args) {
  const result = spawnSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: "utf8"
  });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error("SYNTAX plugin CLI failed (" + args[0] + ") with exit status " + result.status);
  }
  return result.stdout;
}

async function buildOnce(directory, label) {
  const archive = path.join(directory, "syntax-universal-diagnostics.zip");
  run(["validate", PROJECT]);
  run(["package", PROJECT, "--out", archive, "--test-only-placeholder-signature"]);
  run(["inspect", archive]);
  run(["report", archive, "--host-test-status", "blocked", "--blocker", BLOCKER]);
  const bytes = await readFile(archive);
  return {
    label,
    archive,
    bytes,
    sha256: createHash("sha256").update(bytes).digest("hex")
  };
}

async function main() {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-universal-diagnostics-"));
  try {
    const firstDir = path.join(temporary, "first");
    const secondDir = path.join(temporary, "second");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(firstDir);
    await mkdir(secondDir);
    const first = await buildOnce(firstDir, "first");
    const second = await buildOnce(secondDir, "second");
    if (!first.bytes.equals(second.bytes)) {
      throw new Error("Universal Diagnostics package is not byte-for-byte reproducible.");
    }
    console.log("PASS Universal Diagnostics validate → package → inspect → blocked compatibility report");
    console.log("PASS deterministic package reproduction across separate output directories");
    console.log("DIAGNOSTICS_PLUGIN_ID=org.example.syntax.universal-diagnostics");
    console.log("DIAGNOSTICS_PLUGIN_VERSION=0.1.0");
    console.log("DIAGNOSTICS_CAPABILITIES=diagnostics.report.present@1");
    console.log("DIAGNOSTICS_PACKAGE_SHA256=" + first.sha256);
    console.log("DIAGNOSTICS_SIGNATURE_STATUS=TEST_PLACEHOLDER_NOT_A_SIGNATURE");
    console.log("DIAGNOSTICS_PUBLISHER_TRUST=NOT_EVALUATED");
    console.log("DIAGNOSTICS_HOST_TEST_STATUS=BLOCKED");
    console.log("DIAGNOSTICS_HOST_INSTALLABLE=false");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

main().catch(error => {
  process.stderr.write(String(error && error.message ? error.message : "Universal Diagnostics smoke failed") + "\n");
  process.exitCode = 1;
});
