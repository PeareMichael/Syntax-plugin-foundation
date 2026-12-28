#!/usr/bin/env node
import { createHash } from "node:crypto";
import { access, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ID = /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9-]*){2,}$/;

function usage() {
  console.log(`SYNTAX Plugin Foundation — local authoring CLI

Commands:
  node tools/syntax-plugin.mjs create [options]
  node tools/syntax-plugin.mjs validate <project-directory>
  node tools/syntax-plugin.mjs package <project-directory> --out <zip-file> --test-only-placeholder-signature
  node tools/syntax-plugin.mjs inspect <zip-file>
  node tools/syntax-plugin.mjs report <zip-file> --host-test-status blocked --blocker <reason>

Create options:
  --template <universal|minimal|foundation-demo>  default: universal (minimal is a legacy alias)
  --id <reverse-domain-plugin-id>                  default: template-specific
  --name <display-name>                            default: Sample Plugin
  --description <description>                      default: template-specific
  --publisher-id <reverse-domain-id>               default: org.example.publisher
  --publisher-name <display-name>                  default: Example Publisher
  --entry-source <file>                             optional plugin/main.js source override
  --capabilities-json <json-array>                  optional pinned-catalogue declarations
  --out <directory>                                 default: ./my-syntax-plugin

Validation and inspection are local only. Package creation requires an explicit test-only placeholder signature; no signing or trust is performed.`);
}

function parseOptions(args, allowed) {
  const values = new Map();
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    if (!allowed.has(key)) throw new Error("Unknown option: " + key);
    if (values.has(key)) throw new Error("Option may only be supplied once: " + key);
    const value = args[index + 1];
    if (typeof value !== "string" || value.length === 0 || value.startsWith("--")) {
      throw new Error("Missing value for option: " + key);
    }
    values.set(key, value);
    index += 1;
  }
  return (key, fallback) => values.has(key) ? values.get(key) : fallback;
}

async function resolveCapabilities(raw, defaults) {
  if (raw === undefined) return defaults;
  let requested;
  try {
    requested = JSON.parse(raw);
  } catch {
    throw new Error("--capabilities-json must contain a valid JSON array.");
  }
  if (!Array.isArray(requested) || requested.length > 16) {
    throw new Error("--capabilities-json must be an array with no more than 16 declarations.");
  }

  const catalogue = JSON.parse(await readFile(path.join(ROOT, "contracts/plugin-capabilities.json"), "utf8"));
  const known = new Map(catalogue.capabilities.map(item => [item.id + "@" + item.version, item]));
  const seen = new Set();
  return requested.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item) ||
        Object.keys(item).sort().join(",") !== "id,reason,version" ||
        typeof item.id !== "string" || !Number.isInteger(item.version) ||
        typeof item.reason !== "string" || item.reason.trim().length === 0 ||
        item.reason.length > 160) {
      throw new Error("Invalid capability declaration at index " + index + ".");
    }
    if (seen.has(item.id)) throw new Error("duplicate capability ID: " + item.id);
    seen.add(item.id);
    if (!known.has(item.id + "@" + item.version)) {
      throw new Error("Capability " + item.id + "@" + item.version + " is not present in the pinned capability catalogue.");
    }
    return { id: item.id, version: item.version, reason: item.reason };
  });
}

async function create(args) {
  const option = parseOptions(args, new Set([
    "--template", "--id", "--name", "--description", "--publisher-id",
    "--publisher-name", "--entry-source", "--capabilities-json", "--out"
  ]));
  const requestedTemplate = option("--template", "universal");
  if (!["universal", "minimal", "foundation-demo"].includes(requestedTemplate)) {
    throw new Error("Template must be universal, minimal (legacy alias) or foundation-demo.");
  }
  const template = requestedTemplate === "foundation-demo" ? "foundation-demo" : "minimal";
  const defaults = template === "foundation-demo"
    ? { id: "org.example.syntax.foundation-demo", name: "Foundation Demo", description: "A generic local SDK and lifecycle demonstration." }
    : { id: "org.example.syntax.sample", name: "Sample Plugin", description: "A minimal SYNTAX plugin starter." };
  const id = option("--id", defaults.id);
  const name = option("--name", defaults.name);
  const description = option("--description", defaults.description);
  const publisherId = option("--publisher-id", "org.example.publisher");
  const publisherName = option("--publisher-name", "Example Publisher");
  let output = path.resolve(option("--out", "./my-syntax-plugin"));
  const templateRoot = path.join(ROOT, "templates", template);
  const sourcePath = path.resolve(option("--entry-source", path.join(templateRoot, "plugin/main.js")));
  const capabilities = await resolveCapabilities(option("--capabilities-json", undefined),
    template === "foundation-demo"
      ? [
          { id: "ui.panel.present", version: 1, reason: "Present a bounded host-rendered test result panel." },
          { id: "storage.private", version: 1, reason: "Write, read and delete one ephemeral private test record." },
          { id: "health.summary.read", version: 1, reason: "Read the coarse host health summary for the local demo." }
        ]
      : [
          { id: "ui.panel.present", version: 1, reason: "Display a bounded host-rendered information panel." }
        ]);

  if (!ID.test(id) || id.length > 253 || !ID.test(publisherId) || publisherId.length > 253) {
    throw new Error("Plugin and publisher IDs must be reverse-domain identifiers no longer than 253 characters.");
  }
  if (!name.trim() || name.length > 80 || !publisherName.trim() || publisherName.length > 80) {
    throw new Error("Display names must contain 1–80 non-whitespace characters.");
  }
  if (!description.trim() || description.length > 256) {
    throw new Error("Description must contain 1–256 non-whitespace characters.");
  }
  const resolvedRoot = await realpath(ROOT);
  const resolvedOutputParent = await realpath(path.dirname(output));
  const resolvedOutput = path.join(resolvedOutputParent, path.basename(output));
  const outputWithinRoot = path.relative(resolvedRoot, resolvedOutput);
  const rootWithinOutput = path.relative(resolvedOutput, resolvedRoot);
  const isContained = relative => relative === "" ||
    (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative));
  if (isContained(outputWithinRoot) || isContained(rootWithinOutput)) {
    throw new Error("Refusing to write generated projects inside or above the repository.");
  }

  // Continue using the canonical parent path that was checked above. Using the
  // caller's original path here would re-resolve a replaceable symlink after
  // the containment check and could redirect creation into the repository.
  output = resolvedOutput;

  const source = await readFile(sourcePath);
  // Deterministic race-window seam used only by the adversarial CLI test.
  if (process.env.SYNTAX_TEST_OUTPUT_CHECK_MARKER && process.env.SYNTAX_TEST_OUTPUT_CHECK_RELEASE) {
    await writeFile(process.env.SYNTAX_TEST_OUTPUT_CHECK_MARKER, "checked", { flag: "wx" });
    while (true) {
      try {
        await access(process.env.SYNTAX_TEST_OUTPUT_CHECK_RELEASE);
        break;
      } catch {
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    }
  }
  await mkdir(output, { recursive: false });
  try {
    if (process.env.SYNTAX_TEST_FAIL_AFTER_CREATE === "1") {
      throw new Error("test-only injected failure after starter directory creation");
    }
    const payloadDir = path.join(output, "plugin");
    await mkdir(payloadDir);
    await writeFile(path.join(payloadDir, "main.js"), source, { flag: "wx" });

    const manifest = {
      manifestVersion: 1,
      id,
      version: "0.1.0",
      name,
      description,
      publisher: { id: publisherId, displayName: publisherName },
      entry: "plugin/main.js",
      runtime: { name: "syntax-js-sandbox", version: "1" },
      hostApi: { minimum: "1.0.0", maximumExclusive: "2.0.0" },
      requestedCapabilities: capabilities,
      dependencies: [],
      files: [{
        path: "plugin/main.js",
        size: source.byteLength,
        sha256: createHash("sha256").update(source).digest("hex")
      }],
      dataSchemaVersion: 1
    };

    await writeFile(path.join(output, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", { flag: "wx" });
    const readme = await readFile(path.join(templateRoot, "README.md"), "utf8");
    await writeFile(path.join(output, "README.md"), readme, { flag: "wx" });
    console.log("Created local starter (" + requestedTemplate + "): " + output);
    console.log("Status: unsigned development source; no package, signature, publisher trust or host installation created.");
  } catch (error) {
    await rm(output, { recursive: true, force: true });
    throw error;
  }
}

function runPackageTool(args) {
  const python = process.env.PYTHON ?? "python3";
  const result = spawnSync(python, [path.join(ROOT, "tools/package_plugin.py"), ...args], {
    cwd: ROOT, encoding: "utf8"
  });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

function validate(project) {
  const python = process.env.PYTHON ?? "python3";
  const result = spawnSync(python, [path.join(ROOT, "tools/validate_manifest.py"), path.resolve(project), "--repo-root", ROOT], {
    cwd: ROOT, encoding: "utf8"
  });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

function packageProject(project, args) {
  let output;
  let placeholder = false;
  for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    if (key === "--test-only-placeholder-signature") {
      if (placeholder) throw new Error("Option may only be supplied once: " + key);
      placeholder = true;
    } else if (key === "--out") {
      if (output !== undefined) throw new Error("Option may only be supplied once: " + key);
      output = args[index + 1];
      if (typeof output !== "string" || !output || output.startsWith("--")) throw new Error("Missing value for --out.");
      index += 1;
    } else {
      throw new Error("Unknown package option: " + key);
    }
  }
  if (!output) throw new Error("Package command requires --out <zip-file>.");
  if (!placeholder) throw new Error("Package command requires --test-only-placeholder-signature; real signing is not implemented.");
  return runPackageTool(["build", path.resolve(project), "--out", path.resolve(output), "--test-only-placeholder-signature"]);
}

function inspectPackage(args) {
  if (args.length !== 1) throw new Error("Inspect command requires exactly one package file.");
  return runPackageTool(["inspect", path.resolve(args[0])]);
}

function compatibilityReport(args) {
  if (args.length < 1) throw new Error("Report command requires a package file.");
  const packagePath = path.resolve(args[0]);
  let status = "not-run";
  let blocker = "";
  const seen = new Set();
  for (let index = 1; index < args.length; index += 1) {
    const key = args[index];
    if (!["--host-test-status", "--blocker"].includes(key)) throw new Error("Unknown report option: " + key);
    if (seen.has(key)) throw new Error("Option may only be supplied once: " + key);
    seen.add(key);
    const value = args[index + 1];
    if (typeof value !== "string" || !value || value.startsWith("--")) throw new Error("Missing value for " + key + ".");
    if (key === "--host-test-status") status = value;
    else blocker = value;
    index += 1;
  }
  if (!["blocked", "skipped", "not-run"].includes(status)) throw new Error("Host status must be blocked, skipped or not-run; local tooling cannot assert a host pass.");
  const python = process.env.PYTHON ?? "python3";
  const reportArgs = [path.join(ROOT, "tools/compatibility_report.py"), packagePath, "--host-test-status", status];
  if (blocker) reportArgs.push("--blocker", blocker);
  const result = spawnSync(python, reportArgs, { cwd: ROOT, encoding: "utf8" });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "--help" || command === "help") return usage();
  if (command === "create") return create(args);
  if (command === "validate" && args.length === 1) return validate(args[0]);
  if (command === "package" && args.length >= 1) return packageProject(args[0], args.slice(1));
  if (command === "inspect") return inspectPackage(args);
  if (command === "report") return compatibilityReport(args);
  usage();
  throw new Error("Unknown or incomplete command.");
}

main().catch(error => {
  console.error("E_CLI: " + (error instanceof Error ? error.message : "unexpected error"));
  process.exitCode = 1;
});
