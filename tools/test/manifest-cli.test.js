import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, unlink, symlink, rm, access } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CLI = path.join(ROOT, "tools/syntax-plugin.mjs");

async function fixture(t) {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-manifest-test-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const project = path.join(temp, "plugin");
  const created = spawnSync(process.execPath, [CLI, "create", "--out", project], { cwd: ROOT, encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr || created.stdout);
  return { temp, project };
}

function validate(project) {
  return spawnSync(process.execPath, [CLI, "validate", project], { cwd: ROOT, encoding: "utf8" });
}

async function readManifest(project) {
  return JSON.parse(await readFile(path.join(project, "manifest.json"), "utf8"));
}

async function writeManifest(project, value) {
  await writeFile(path.join(project, "manifest.json"), JSON.stringify(value, null, 2) + "\n");
}

test("valid generated starter passes the local manifest and inventory validator", async t => {
  const { project } = await fixture(t);
  const result = validate(project);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /RESULT: PASS/);
});

test("duplicate JSON keys are rejected by strict manifest parsing", async t => {
  const { project } = await fixture(t);
  const manifestPath = path.join(project, "manifest.json");
  const raw = await readFile(manifestPath, "utf8");
  await writeFile(manifestPath, raw.replace('"name": "Sample Plugin",', '"name": "Sample Plugin",\n  "name": "Duplicate Name",'));
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_MANIFEST_JSON: duplicate JSON key: name/);
});

test("unknown manifest fields are rejected by the pinned schema", async t => {
  const { project } = await fixture(t);
  const manifest = await readManifest(project);
  manifest.unexpected = true;
  await writeManifest(project, manifest);
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_MANIFEST_SCHEMA/);
});

test("invalid plugin identity is rejected", async t => {
  const { project } = await fixture(t);
  const manifest = await readManifest(project);
  manifest.id = "not-an-id";
  await writeManifest(project, manifest);
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_MANIFEST_SCHEMA/);
});

test("missing declared payload is rejected", async t => {
  const { project } = await fixture(t);
  await unlink(path.join(project, "plugin/main.js"));
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_INVENTORY_MISSING|E_PAYLOAD_MISSING/);
});

test("undeclared payload file is rejected", async t => {
  const { project } = await fixture(t);
  await writeFile(path.join(project, "plugin/extra.js"), "export const extra = true;\n");
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_INVENTORY_UNDECLARED/);
});

test("payload size and SHA-256 tampering are rejected", async t => {
  const { project } = await fixture(t);
  await writeFile(path.join(project, "plugin/main.js"), "export const changed = true;\n");
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_PAYLOAD_SIZE/);
  assert.match(result.stderr, /E_PAYLOAD_SHA256/);
});

test("symlink payload entries are rejected", async t => {
  const { project, temp } = await fixture(t);
  const outside = path.join(temp, "outside.js");
  await writeFile(outside, "export const outside = true;");
  await symlink(outside, path.join(project, "plugin/linked.js"));
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /E_PAYLOAD_SYMLINK/);
});

test("special filesystem entries in the payload tree are rejected", async t => {
  const { project, temp } = await fixture(t);
  const fifo = path.join(project, "plugin/untracked.pipe");
  const created = spawnSync(process.env.PYTHON ?? "python3", [
    "-c", "import os,sys; os.mkfifo(sys.argv[1])", fifo
  ], { cwd: ROOT, encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr || created.stdout);
  const result = validate(project);
  assert.notEqual(result.status, 0);
  assert.ok(result.stderr.includes("E_PAYLOAD_SPECIAL_FILE: plugin/untracked.pipe"), result.stderr);
});

test("create refuses to overwrite an existing project directory", async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-create-existing-"));
  try {
    const project = path.join(temp, "existing");
    await mkdir(project);
    const marker = path.join(project, "keep.txt");
    await writeFile(marker, "preserve");
    const result = spawnSync(process.execPath, [CLI, "create", "--out", project], { cwd: ROOT, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.equal(await readFile(marker, "utf8"), "preserve");
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test("invalid create identity is rejected before output is created", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-create-invalid-"));
  try {
    const project = path.join(temp, "invalid");
    const result = spawnSync(process.execPath, [CLI, "create", "--id", "../escape", "--out", project], { cwd: ROOT, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    await assert.rejects(access(project));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});


test("CLI rejects unknown, duplicate and valueless options", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-create-options-"));
  try {
    const output = path.join(temp, "out");
    const cases = [
      ["--unknown", "value"],
      ["--id", "org.example.valid", "--id", "org.example.other"],
      ["--name"]
    ];
    for (const args of cases) {
      const result = spawnSync(process.execPath, [CLI, "create", ...args, "--out", output], { cwd: ROOT, encoding: "utf8" });
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /E_CLI:/);
    }
    await assert.rejects(access(output));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});

test("whitespace-only display names are rejected before creating output", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-create-name-"));
  try {
    const output = path.join(temp, "out");
    const result = spawnSync(process.execPath, [CLI, "create", "--name", "   ", "--out", output], { cwd: ROOT, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Display names must contain/);
    await assert.rejects(access(output));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});


test("generic foundation demo template declares only its three intended v1 capabilities", async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-foundation-demo-template-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const project = path.join(temp, "foundation-demo");
  const created = spawnSync(process.execPath, [CLI, "create", "--template", "foundation-demo", "--out", project], { cwd: ROOT, encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr || created.stdout);
  const manifest = await readManifest(project);
  assert.equal(manifest.id, "org.example.syntax.foundation-demo");
  assert.deepEqual(manifest.requestedCapabilities.map(item => item.id), [
    "ui.panel.present", "storage.private", "health.summary.read"
  ]);
  const result = validate(project);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /RESULT: PASS/);
});

test("CLI rejects unknown template names before creating output", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-template-invalid-"));
  try {
    const project = path.join(temp, "unknown");
    const result = spawnSync(process.execPath, [CLI, "create", "--template", "canonical-self-test", "--out", project], { cwd: ROOT, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Template must be universal, minimal.*foundation-demo/);
    await assert.rejects(access(project));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});


test("starter creation removes partial output after an injected post-create failure", async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "syntax-create-cleanup-"));
  try {
    const project = path.join(temp, "partial");
    const result = spawnSync(process.execPath, [CLI, "create", "--out", project], {
      cwd: ROOT,
      encoding: "utf8",
      env: { ...process.env, SYNTAX_TEST_FAIL_AFTER_CREATE: "1" }
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /test-only injected failure/);
    await assert.rejects(access(project));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});


test("restored named manifest-negative coverage replaces the nine omitted indexed cases", async t => {
  const cases = [
    ["manifest.invalid-runtime-pair", async (project, manifest) => {
      manifest.runtime.version = "2";
      await writeManifest(project, manifest);
      return /runtime pair is not the supported v1 draft pair/;
    }],
    ["manifest.invalid-path-trailing-slash", async (project, manifest) => {
      manifest.files[0].path = "plugin/";
      manifest.entry = "plugin/";
      await writeManifest(project, manifest);
      return /path contains empty or dot segment/;
    }],
    ["manifest.invalid-path-trailing-dot", async (project, manifest) => {
      manifest.files[0].path = "plugin/main.js.";
      manifest.entry = "plugin/main.js.";
      await writeManifest(project, manifest);
      return /path segment has trailing dot\\/space/;
    }],
    ["manifest.invalid-path-reserved-device-name", async (project, manifest) => {
      manifest.files[0].path = "plugin/CON.txt";
      manifest.entry = "plugin/CON.txt";
      await writeManifest(project, manifest);
      return /path contains reserved device name/;
    }],
    ["manifest.invalid-path-case-collision", async (project, manifest) => {
      const data = Buffer.from("export const collision = true;\\n", "utf8");
      await writeFile(path.join(project, "plugin/MAIN.js"), data);
      manifest.files.push({
        path: "plugin/MAIN.js",
        size: data.length,
        sha256: createHash("sha256").update(data).digest("hex")
      });
      manifest.files.sort((a, b) => Buffer.compare(Buffer.from(a.path, "ascii"), Buffer.from(b.path, "ascii")));
      await writeManifest(project, manifest);
      return /inventory path collision after NFC\\/casefold/;
    }],
    ["manifest.invalid-host-api-incompatible", async (project, manifest) => {
      manifest.hostApi.minimum = "2.0.0";
      manifest.hostApi.maximumExclusive = "3.0.0";
      await writeManifest(project, manifest);
      return /host API version is outside declared range/;
    }],
    ["manifest.invalid-host-api-maximum-exclusive", async (project, manifest) => {
      manifest.hostApi.minimum = "1.0.0";
      manifest.hostApi.maximumExclusive = "1.1.0";
      await writeManifest(project, manifest);
      return /host API version is outside declared range/;
    }],
    ["manifest.invalid-unknown-capability", async (project, manifest) => {
      manifest.requestedCapabilities.push({ id: "unknown.capability", version: 1 });
      await writeManifest(project, manifest);
      return /unknown capability ID: unknown\\.capability/;
    }],
    ["manifest.invalid-unsupported-capability-version", async (project, manifest) => {
      manifest.requestedCapabilities[0].version += 1;
      await writeManifest(project, manifest);
      return /unsupported capability version:/;
    }]
  ];

  for (const [caseName, mutate] of cases) {
    await t.test(caseName, async t => {
      const { project } = await fixture(t);
      const manifest = await readManifest(project);
      const expected = await mutate(project, manifest);
      const result = validate(project);
      assert.notEqual(result.status, 0, caseName + " unexpectedly passed");
      assert.match(result.stderr, expected, result.stderr || result.stdout);
    });
  }
});
