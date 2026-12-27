import test from "node:test";
import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rename, rm, symlink, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], { cwd: ROOT, encoding: "utf8" });
}

test("LOCAL GENERATOR: universal is the canonical alias for the shared minimal starter", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-universal-template-"));
  const project = path.join(temporary, "universal-plugin");
  try {
    const created = run(["create", "--template", "universal", "--out", project]);
    assert.equal(created.status, 0, created.stderr || created.stdout);
    const manifest = JSON.parse(await readFile(path.join(project, "manifest.json"), "utf8"));
    assert.equal(manifest.id, "org.example.syntax.sample");
    assert.deepEqual(manifest.requestedCapabilities.map(item => item.id), ["ui.panel.present"]);
    const validated = run(["validate", project]);
    assert.equal(validated.status, 0, validated.stderr || validated.stdout);
    assert.match(validated.stdout, /RESULT: PASS/);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});

test("LOCAL GENERATOR: Diagnostics can be scaffolded from the universal template with its existing source and least capability", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-universal-diagnostics-template-"));
  const project = path.join(temporary, "diagnostics-plugin");
  const source = path.join(ROOT, "plugins/universal-diagnostics/plugin/main.js");
  const capabilities = JSON.stringify([{
    id: "diagnostics.report.present",
    version: 1,
    reason: "Request the host to present its own privacy-filtered diagnostics report."
  }]);
  try {
    const created = run([
      "create", "--template", "universal",
      "--id", "org.example.syntax.universal-diagnostics",
      "--name", "SYNTAX Universal Diagnostics",
      "--description", "User-initiated host-presented diagnostics request; local development candidate only.",
      "--publisher-id", "org.example.syntax.development",
      "--publisher-name", "SYNTAX Development Placeholder",
      "--entry-source", source,
      "--capabilities-json", capabilities,
      "--out", project
    ]);
    assert.equal(created.status, 0, created.stderr || created.stdout);

    const manifest = JSON.parse(await readFile(path.join(project, "manifest.json"), "utf8"));
    assert.equal(manifest.id, "org.example.syntax.universal-diagnostics");
    assert.deepEqual(manifest.requestedCapabilities, JSON.parse(capabilities));
    assert.equal(manifest.entry, "plugin/main.js");
    assert.equal(manifest.files.length, 1);
    assert.equal(
      await readFile(path.join(project, "plugin/main.js"), "utf8"),
      await readFile(source, "utf8")
    );

    const validated = run(["validate", project]);
    assert.equal(validated.status, 0, validated.stderr || validated.stdout);
    assert.match(validated.stdout, /RESULT: PASS/);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});

test("LOCAL GENERATOR: unknown or duplicate capability declarations are rejected", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-invalid-capabilities-"));
  try {
    const unknownProject = path.join(temporary, "unknown");
    const unknown = run([
      "create", "--template", "universal",
      "--capabilities-json", JSON.stringify([{
        id: "filesystem.unrestricted",
        version: 1,
        reason: "This capability is not in the pinned catalogue."
      }]),
      "--out", unknownProject
    ]);
    assert.notEqual(unknown.status, 0);
    assert.match(unknown.stderr, /not present in the pinned capability catalogue/);

    const duplicateProject = path.join(temporary, "duplicate");
    const duplicate = run([
      "create", "--template", "universal",
      "--capabilities-json", JSON.stringify([
        { id: "ui.panel.present", version: 1, reason: "First declaration." },
        { id: "ui.panel.present", version: 2, reason: "Duplicate ID with a different version." }
      ]),
      "--out", duplicateProject
    ]);
    assert.notEqual(duplicate.status, 0);
    assert.match(duplicate.stderr, /duplicate capability ID/);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});


test("LOCAL GENERATOR: an independent non-Diagnostics Foundation Demo uses the same universal template", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-universal-foundation-demo-"));
  const project = path.join(temporary, "foundation-demo");
  const source = path.join(ROOT, "templates/foundation-demo/plugin/main.js");
  const capabilities = JSON.stringify([
    {
      id: "ui.panel.present",
      version: 1,
      reason: "Present the bounded local foundation demonstration result."
    },
    {
      id: "storage.private",
      version: 1,
      reason: "Use a temporary plugin-private record for the local round-trip demonstration."
    },
    {
      id: "health.summary.read",
      version: 1,
      reason: "Read the coarse privacy-filtered health summary for the local demonstration."
    }
  ]);

  try {
    const created = run([
      "create", "--template", "universal",
      "--id", "org.example.syntax.foundation-demo",
      "--name", "SYNTAX Foundation Demo",
      "--description", "Independent non-Diagnostics example generated from the universal foundation.",
      "--publisher-id", "org.example.syntax.development",
      "--publisher-name", "SYNTAX Development Placeholder",
      "--entry-source", source,
      "--capabilities-json", capabilities,
      "--out", project
    ]);
    assert.equal(created.status, 0, created.stderr || created.stdout);

    const manifest = JSON.parse(await readFile(path.join(project, "manifest.json"), "utf8"));
    assert.equal(manifest.id, "org.example.syntax.foundation-demo");
    assert.deepEqual(manifest.requestedCapabilities, JSON.parse(capabilities));
    assert.equal(manifest.entry, "plugin/main.js");
    assert.equal(manifest.files.length, 1);
    assert.equal(
      await readFile(path.join(project, "plugin/main.js"), "utf8"),
      await readFile(source, "utf8")
    );

    const validated = run(["validate", project]);
    assert.equal(validated.status, 0, validated.stderr || validated.stdout);
    assert.match(validated.stdout, /RESULT: PASS/);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});


test("LOCAL GENERATOR: capability reason length is bounded and declarations reject extra fields", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-capability-reason-boundary-"));
  try {
    const acceptedProject = path.join(temporary, "accepted");
    const acceptedReason = "r".repeat(160);
    const acceptedCapabilities = JSON.stringify([{
      id: "ui.panel.present",
      version: 1,
      reason: acceptedReason
    }]);
    const accepted = run([
      "create", "--template", "universal",
      "--capabilities-json", acceptedCapabilities,
      "--out", acceptedProject
    ]);
    assert.equal(accepted.status, 0, accepted.stderr || accepted.stdout);
    const acceptedManifest = JSON.parse(
      await readFile(path.join(acceptedProject, "manifest.json"), "utf8")
    );
    assert.equal(acceptedManifest.requestedCapabilities[0].reason, acceptedReason);
    const acceptedValidation = run(["validate", acceptedProject]);
    assert.equal(acceptedValidation.status, 0, acceptedValidation.stderr || acceptedValidation.stdout);

    const tooLongProject = path.join(temporary, "too-long");
    const tooLong = run([
      "create", "--template", "universal",
      "--capabilities-json", JSON.stringify([{
        id: "ui.panel.present",
        version: 1,
        reason: "r".repeat(161)
      }]),
      "--out", tooLongProject
    ]);
    assert.notEqual(tooLong.status, 0);
    assert.match(tooLong.stderr, /Invalid capability declaration at index 0/);

    const whitespaceProject = path.join(temporary, "whitespace");
    const whitespace = run([
      "create", "--template", "universal",
      "--capabilities-json", JSON.stringify([{
        id: "ui.panel.present",
        version: 1,
        reason: "   "
      }]),
      "--out", whitespaceProject
    ]);
    assert.notEqual(whitespace.status, 0);
    assert.match(whitespace.stderr, /Invalid capability declaration at index 0/);

    const extraFieldProject = path.join(temporary, "extra-field");
    const extraField = run([
      "create", "--template", "universal",
      "--capabilities-json", JSON.stringify([{
        id: "ui.panel.present",
        version: 1,
        reason: "A bounded reason.",
        unexpected: true
      }]),
      "--out", extraFieldProject
    ]);
    assert.notEqual(extraField.status, 0);
    assert.match(extraField.stderr, /Invalid capability declaration at index 0/);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});


test("LOCAL GENERATOR: capability versions must match the exact pinned catalogue entry", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-capability-version-pin-"));
  try {
    const project = path.join(temporary, "unsupported-version");
    const result = run([
      "create", "--template", "universal",
      "--capabilities-json", JSON.stringify([{
        id: "ui.panel.present",
        version: 2,
        reason: "A known capability at an unpinned version."
      }]),
      "--out", project
    ]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /is not present in the pinned capability catalogue/);
    await assert.rejects(access(project));
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});


test("LOCAL GENERATOR: output paths inside or above the repository are rejected", async () => {
  const project = path.join(ROOT, ".syntax-generator-repo-output-" + process.pid);
  const result = run(["create", "--template", "universal", "--out", project]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Refusing to write generated projects inside or above the repository/);
  await assert.rejects(access(project));
});


test("LOCAL GENERATOR: symlinked output parents cannot redirect writes into the repository", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-generator-symlink-boundary-"));
  const alias = path.join(temporary, "repository-alias");
  const output = path.join(alias, ".syntax-generator-symlink-escape-" + process.pid);
  try {
    await symlink(ROOT, alias, "dir");
    const result = run(["create", "--template", "universal", "--out", output]);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Refusing to write generated projects inside or above the repository/);
    await assert.rejects(access(output));
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});

test("LOCAL GENERATOR: swapping a checked symlink parent cannot redirect output into the repository", async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), "syntax-generator-parent-swap-"));
  const safeParent = path.join(temporary, "safe-parent");
  const alias = path.join(temporary, "output-parent");
  const oldAlias = path.join(temporary, "output-parent-original");
  const outputName = ".syntax-generator-parent-swap-" + process.pid;
  const output = path.join(alias, outputName);
  const safeOutput = path.join(safeParent, outputName);
  const repositoryOutput = path.join(ROOT, outputName);
  const marker = path.join(temporary, "checked");
  const release = path.join(temporary, "release");
  let child;
  try {
    await mkdir(safeParent);
    await symlink(safeParent, alias, "dir");
    child = spawn(process.execPath, [CLI, "create", "--template", "universal", "--out", output], {
      cwd: ROOT,
      env: {
        ...process.env,
        SYNTAX_TEST_OUTPUT_CHECK_MARKER: marker,
        SYNTAX_TEST_OUTPUT_CHECK_RELEASE: release
      },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", chunk => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", chunk => { stderr += chunk; });
    const exited = new Promise(resolve => child.once("close", (code, signal) => resolve({ code, signal })));

    let ready = false;
    for (let attempt = 0; attempt < 500; attempt += 1) {
      try {
        await access(marker);
        ready = true;
        break;
      } catch {
        const status = await Promise.race([
          exited.then(value => ({ exited: value })),
          new Promise(resolve => setTimeout(() => resolve(null), 10))
        ]);
        if (status?.exited) throw new Error("generator exited before the race window: " + JSON.stringify(status.exited) + " " + stderr);
      }
    }
    assert.equal(ready, true, "generator did not reach the post-validation race window");

    await rename(alias, oldAlias);
    await symlink(ROOT, alias, "dir");
    await writeFile(release, "continue");
    const status = await exited;
    assert.equal(status.code, 0, stderr || stdout);
    await access(path.join(safeOutput, "manifest.json"));
    await assert.rejects(access(repositoryOutput));
  } finally {
    if (child && child.exitCode === null) {
      child.kill("SIGKILL");
      await new Promise(resolve => child.once("close", resolve));
    }
    await rm(repositoryOutput, { recursive: true, force: true });
    await rm(temporary, { recursive: true, force: true });
  }
});
