# PF-0 — Device 2 Baseline & Fast Feedback Report

**Status:** Verified baseline; PF-0 complete.  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Work branch:** `device-2/pf-0-baseline-sdk-foundation`  
**Baseline commit before this report:** `628bb88865db7314c1ff95942859fb9099e9e21a`  
**Baseline CI:** [Run 51713758971](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51713758971) — completed, success.  
**Report purpose:** Record the reproducible starting point before SDK/framework implementation.

## 1. Contract and fixture pins

| Item | Exact baseline |
|---|---|
| Authority repository | `PeareMichael/Syntax` |
| Host contract source commit | `293baa3555d3292b93427fbc203b01d3415c805f` |
| Contract ID/version | `syntax.plugin-host 0.2.0-draft` |
| Protocol | `syntax.plugin/1` |
| Manifest schema | v1, JSON Schema Draft 2020-12 |
| Package format | `syntax-plugin-zip/1` |
| Host API | `1.1.0` |
| Capability catalogue | `1.1.0-draft` |
| Fixture set | `syntax.plugin-contract 0.2.0-draft` |
| Device 2 fixture index blob | `6cd090451842b570551f11acedbfa0e1605712de` |
| Immutable Device 2 snapshot | `contract/0.2.0-draft-snapshot` |

The snapshot is read-only. Contract, schema, fixture, copied documentation and validator changes must be proposed to Device 1 and adopted only through an explicitly reviewed new pin.

## 2. Repository inventory

Present at baseline:
- Immutable contract snapshot and copied contract documents.
- Four Draft 2020-12 JSON Schemas and machine-readable capability catalogue.
- Positive, negative, protocol, JCS and publisher-statement fixtures.
- 44-case hostile ZIP corpus index and deterministic corpus generator.
- Python semantic/reference validator and independent Ajv validator.
- Java/Commons Compress structural ZIP probe and Python package-stage reference checks.
- Contract-conformance GitHub Actions workflow.
- Device 2 start guide, Goal 1 five-cycle plan, rapid MVP blueprint and contract handoff.

Not present at baseline:
- Plugin SDK source/package.
- Plugin authoring template or examples.
- Create/validate/package/inspect developer CLI.
- SDK-specific unit/protocol tests and starter smoke test.
- Package artifact generation from plugin source.
- Host simulator or SYNTAX host test-install route in this repository.

The existing validators and ZIP probes are reference/conformance assets. They are not a production SDK, package installer, extraction implementation, signature verifier, publisher trust system or runtime.

## 3. Toolchain and repeatable baseline command

The successful workflow used:
- Ubuntu 24.04 runner.
- Python 3.12; `jsonschema==4.26.0`; `rfc8785==0.1.4`.
- Node.js 22; Ajv 8.17.1; ajv-formats 3.0.1; canonicalize 5.1.0.
- Java and Maven for the Commons Compress structural probe; the workflow reports the runner-provided versions.
- GitHub Actions pinned action revisions and repository permission `contents: read`.

Repeatable baseline command is the repository's **SYNTAX Plugin Contract Conformance** workflow on a Device 2 task branch. It executes:
1. `python tools/validate_contracts.py .`
2. `node tools/validate_contracts-ajv.mjs .`
3. `python tools/generate_hostile_zip_corpus.py . <temporary-corpus-directory>`
4. The Maven Commons Compress structural probe.
5. `python tools/validate_generated_packages.py . <temporary-corpus-directory>`

The workflow was corrected to include `device-2/**` push branches. This matches the canonical two-device branch naming convention; the earlier trigger list omitted it.

## 4. Baseline test results

Run [51713758971](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51713758971), exact Device 2 commit `628bb88865db7314c1ff95942859fb9099e9e21a`:
- Python Draft 2020-12 and semantic/reference validation — PASS.
- Independent Ajv Draft 2020-12 validation — PASS.
- Deterministic hostile ZIP corpus generation — PASS.
- Commons Compress strict ZIP structural probe — PASS.
- Deferred package and streaming reference checks — PASS.
- Overall workflow — **SUCCESS**.

This is contract/reference conformance evidence only. It does not prove production archive extraction, real signature verification, publisher trust, host broker enforcement, runtime isolation or Android installation.

Historical contract-branch run [51709366395](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51709366395) also succeeded, but the task-branch run above is the PF-0 baseline used for this workstream.

## 5. Host dependency status

Device 1's current Goal -1 consolidation branch at review time was `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`. Its plugin contract audit states that no production plugin host, runtime adapter, broker, installer, package extractor, trust store or end-to-end install path exists yet. The current architecture record treats AndroidX JavaScriptSandbox 1.1.1 as a candidate proof target, not an implemented or accepted runtime.

Therefore:
- Local SDK, manifest, protocol, package and simulator tests can proceed independently.
- Real SYNTAX install/start/interact/stop/remove acceptance remains **BLOCKED — Device 1 host path/runtime not yet available**.
- Device 2 must not invent host behaviour or claim a real host install.

## 6. PF-0 decisions

1. Keep the exact `0.2.0-draft` contract pin and fixture SHA above.
2. Keep the contract snapshot immutable.
3. Use Node.js 22 as the first developer-tooling baseline because it is already exercised in CI and matches the declared `syntax-js-sandbox` plugin runtime direction; keep SDK code independent of Node-only APIs so plugin code remains portable to the host runtime.
4. Start with one JavaScript/TypeScript-facing SDK surface and a small local CLI; do not add multiple runtime languages.
5. Keep Ajv and other authoring-tool dependencies out of the plugin runtime payload. The plugin SDK runtime surface should remain dependency-light.
6. Make local validation and package inspection explicit; never treat them as host admission or trust.
7. Keep host installation as a tracked external dependency while local work continues.

## 7. PF-0 acceptance

- [x] Repository and ownership inventory recorded.
- [x] Exact contract and fixture pins recorded.
- [x] Immutable snapshot preserved.
- [x] Device 2 development branch established.
- [x] Branch CI trigger corrected and read back.
- [x] Contract/reference baseline run passed on the task branch.
- [x] Fast feedback commands recorded.
- [x] Device 1 host-install dependency identified.
- [x] SDK design direction prepared for PF-1.

**Next:** PF-1 — implement the smallest reusable SDK skeleton, manifest model/validator, one minimal starter plugin and a create/validate smoke test. No merge, signing, release, APK build or installation is included.
