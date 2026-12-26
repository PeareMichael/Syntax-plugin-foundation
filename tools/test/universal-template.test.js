import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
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
        { id: "ui.panel.present", version: 1, reason: "Duplicate declaration." }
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
