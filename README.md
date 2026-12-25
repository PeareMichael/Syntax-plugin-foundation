# SYNTAX Plugin Foundation

Independent Device 2 workstream for the SYNTAX plugin platform.

## Start here — Device 2 operating guide

**Before starting work, read [docs/DEVICE_2_START_HERE.md](docs/DEVICE_2_START_HERE.md).** It contains the Device 2 ownership boundary, exact contract pin, implementation sequence, required evidence and approval boundaries.

## Goal 1 — first priority

**The active first goal is the universal plugin framework followed by five evidence-led improve-and-test cycles.** The mandatory cycle is test the current version → diagnose → write ranked recommendations → implement selected improvements → test the next version → record exact evidence. Recommendations must be written before work on the next version begins.

Read [docs/GOAL_1_FIVE_CYCLE_PLAN.md](docs/GOAL_1_FIVE_CYCLE_PLAN.md) for the active execution plan and completion criteria. The [rapid MVP blueprint](docs/PLUGIN_FOUNDATION_BLUEPRINT.md) remains the technical scope and architecture reference.

The practical target is create → validate → package → install for testing → run → diagnose → stop/remove. Real installation and execution inside SYNTAX depend on the host test-install path owned by Device 1.

## Current verified status — V0.6 candidate

**All five local improve-and-test cycles are complete. Goal 1 itself remains INCOMPLETE** because Device 1 has not yet supplied the real host test-install/runtime/admission path. The latest full local gate passed: [CI run 51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100), 59 tests passed, 0 failed, plus strict TypeScript, contract/fixture, package and handoff checks.

- [Cycle 5 / V0.6 closeout](docs/cycles/CYCLE_5_V0_6_CLOSEOUT.md)
- [Compatibility matrix](docs/COMPATIBILITY_MATRIX.md)
- [Device 2 → Device 1 host handoff](docs/DEVICE_2_HOST_HANDOFF.md)
- [One-command verification gate](docs/GOAL_1_VERIFICATION.md)

The real install/start/interact/diagnose/stop/remove acceptance remains **BLOCKED — Device 1 dependency**. No placeholder-signed package is installable, and no production signing or host installation has been performed.

**Operating mode:** routine technical and sequencing decisions are automated within the approved Goal 1 scope. The user is interrupted only for essential missing input, genuine blockers, or explicit approval gates. The plan requires small usable versions, continuous testing, evidence-led priorities, independent two-device progress and verified evidence before each cycle closes.

The canonical two-device coordination plan is maintained in [PeareMichael/Syntax](https://github.com/PeareMichael/Syntax/blob/coordination/two-device-development-system/docs/coordination/TWO_DEVICE_DEVELOPMENT_SYSTEM.md). That host-repository document is authoritative for both devices.

## Contract handoff

The canonical host contract snapshot is maintained by `PeareMichael/Syntax`. Device 2 consumes the exact immutable snapshot recorded in `docs/CONTRACT_HANDOFF.md` on the `contract/0.2.0-draft-snapshot` branch. Do not edit copied contract files independently; propose changes upstream and update the pinned commit only through an explicit compatibility review.

This repository is a contract consumer and plugin-side workstream. The initial handoff is a draft development baseline, not a production-certified runtime or a claim that plugin execution is implemented.

## Scope

Device 2 owns the universal plugin framework, SDK models/helpers, starter template, example plugin source, package tooling, diagnostics, contract conformance tests and compatibility evidence. The browser host, host permissions, trust decisions, installation authority and execution lifecycle remain in `PeareMichael/Syntax`.

No plugin code is trusted merely because it is stored in this repository.

## Local authoring quick start

The V0.6 candidate is implemented on the dedicated `device-2/pf-0-baseline-sdk-foundation` branch. `main` has not been changed.

Install the pinned Python validation dependencies:

```sh
python3 -m pip install -r requirements-dev.txt
```

Create and validate a local starter project:

```sh
node tools/syntax-plugin.mjs create --out ./my-syntax-plugin
node tools/syntax-plugin.mjs validate ./my-syntax-plugin
```

Run the SDK tests and starter smoke test:

```sh
npm test
```

These commands validate local source and contract shape only. They do not create a signed package, establish publisher trust, install a plugin or prove execution inside the SYNTAX Android host. The host-owned entrypoint/transport adapter remains a separate integration boundary.

Create and inspect a local test-only package:

```sh
node tools/syntax-plugin.mjs package ./my-syntax-plugin --out ./my-syntax-plugin-test.zip --test-only-placeholder-signature
node tools/syntax-plugin.mjs inspect ./my-syntax-plugin-test.zip
```

**Important:** the placeholder signature is 64 zero bytes, not a real signature. The inspector explicitly reports the package as untrusted and not host-installable. No signing keys, publisher trust or Android installation are involved. See [Package Build & Inspection](docs/PACKAGING_AND_INSPECTION.md).

Create the generic SDK demonstration template:

```sh
node tools/syntax-plugin.mjs create --template foundation-demo --out ./foundation-demo
node tools/syntax-plugin.mjs validate ./foundation-demo
```

Generate a machine-readable compatibility/provenance report for a local package:

```sh
node tools/syntax-plugin.mjs report ./my-syntax-plugin-test.zip --host-test-status blocked --blocker "Device 1 host test-install path is not available"
```

The report records the source commit, immutable contract pin, fixture-set blob SHA, package digest and host-test status. The local tool cannot mark a real host test as passed.

Type-check the public TypeScript declarations:

```sh
npm run typecheck:sdk
```

The SDK's `toSafeDiagnostic(error)` helper maps recognised error codes to fixed safe messages. It never returns arbitrary host error text or stack traces, and it does not add a host logging/telemetry API.

Run the complete local Goal 1 verification gate with one command:

```sh
npm run verify:goal1
```

This verifies the immutable local contract/fixture handoff, strict SDK TypeScript declarations, SDK/CLI/package/example regression tests, and starter/package/compatibility smoke flows. It does not query Device 1's live repository or claim a real host install.
