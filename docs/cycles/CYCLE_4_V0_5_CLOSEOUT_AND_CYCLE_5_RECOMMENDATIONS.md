# Goal 1 — Cycle 4 Closeout: V0.5 Test, Comparison & Cycle 5 Recommendations

**Status:** Cycle 4 complete — V0.5 candidate tested; Cycle 5 recommendations recorded before V0.6 implementation.  
**Cycle:** 4 of 5 — Diagnostics and reusable SDK.  
**V0.5 tested source commit:** `9b3ac8b76cff669c1994e1dfe3f4a492d1916f97`.  
**CI run:** [51717022290](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717022290) — completed, success.  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`, `syntax.plugin-host 0.2.0-draft`.  
**Fixture set:** `syntax.plugin-contract 0.2.0-draft`; blob `6cd090451842b570551f11acedbfa0e1605712de`.  
**Generic demo package SHA-256:** `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.

This record is committed before Cycle 5/V0.6 implementation. No signing, release, merge or host installation is implied.

## 1. V0.5 delivered scope

- SDK `toSafeDiagnostic(error)` helper maps recognised `SyntaxPluginError` codes to fixed allowlisted messages.
- Arbitrary errors, forged code objects, stack traces and seeded secret text map to safe `INTERNAL_ERROR` output; original messages and stack data are never returned.
- Public TypeScript declarations now include the safe diagnostic API and explicit `SyntaxPluginError(code, message?)` constructor.
- Strict TypeScript consumer test and `tsconfig.sdk.json` added.
- CI pins TypeScript `5.8.3` and runs `npm run typecheck:sdk`.
- Lifecycle tests cover host-state/update events, listener unsubscription, stop/restart rejection and safe diagnostic mapping.
- The minimal panel template and generic Foundation Demo remain two distinct generic examples using the same SDK.
- SDK docs explicitly state that no general-purpose plugin logging/telemetry method exists; no host API was invented.

## 2. V0.5 test evidence

CI run [51717022290](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717022290), exact head `9b3ac8b76cff669c1994e1dfe3f4a492d1916f97`:

| Test area | Result |
|---|---|
| Python Draft 2020-12 + semantic/reference validator | PASS — 82 checks |
| Independent Ajv Draft 2020-12 validation | PASS |
| RFC 8785/JCS and cross-language checks | PASS |
| Deterministic 44-case hostile ZIP corpus generation | PASS |
| Commons Compress structural reference probe | PASS — 28 early rejects, 16 deferred |
| Package-stage reference checks | PASS — 16 rejects, 2 streaming-stage rejects |
| SDK/CLI/package/example regression tests | **PASS — 55 tests, 0 failures** |
| Strict TypeScript declaration consumer | **PASS — `tsc --noEmit -p tsconfig.sdk.json`** |
| Starter create → validate smoke | PASS |
| Foundation demo create → validate → package → inspect → compatibility report | PASS |
| Overall workflow | **SUCCESS** |

### Redaction evidence

The SDK test suite seeds an untrusted message and stack with a fake secret string, then verifies:
- known SDK errors retain only their allowlisted code;
- generic/forged errors map to `INTERNAL_ERROR`;
- fixed diagnostic messages contain no seeded secret, original error text or stack trace.

The helper does not emit telemetry or call a host logging method.

## 3. V0.4 → V0.5 comparison

| Area | V0.4 | V0.5 |
|---|---|---|
| Safe structured diagnostic mapping | Sample-local status categories | Reusable SDK helper with fixed messages |
| Secret/stack redaction | Example-level safe output | Direct SDK tests with seeded fake secret and stack |
| TypeScript declaration verification | Declaration file present, not compiled | Strict TS consumer compiles in CI |
| Lifecycle event coverage | Basic fake transport start/stop and capability cases | Adds host-state/update delivery, unsubscription and restart rejection |
| Generic examples | Minimal panel + foundation demo | Both remain aligned to one typed SDK surface |
| Host logging API | Not defined | Still not invented |
| Real SYNTAX host integration | Blocked | Still blocked; local evidence remains distinct |

## 4. Remaining gaps

1. The TypeScript consumer validates declarations but does not prove compatibility with Device 1's eventual concrete host bridge.
2. The fake transport remains simulated. No real host session, Android runtime, admission or lifecycle has been exercised.
3. The package signature remains a zero-byte-value placeholder of 64 bytes; publisher trust is not evaluated.
4. The inspector is local reference tooling, not the host's production hostile-archive parser.
5. Device 1 still needs to confirm the plugin entrypoint and transport mapping and provide the test-install path.
6. The generic examples are not canonical Universal Diagnostics or Plugin Sandbox Self-Test implementations.

## 5. Ranked recommendations for Cycle 5 / V0.6

| Rank | ID / recommendation | Evidence and impact | Priority / effort | Owner / dependency | Acceptance test | Decision |
|---:|---|---|---|---|---|---|
| 1 | **C5-R1 — Add a cross-repository handoff verifier** | Contract pin and fixture blob are recorded, but the final handoff should mechanically verify local copied contract/fixture identity and required Device 1 references. | High / Medium | Device 2; immutable Device 1 snapshot only. | Tool verifies exact contract source commit, fixture Git blob SHA, schema/fixture conformance and required handoff fields; fails on drift. | **Do now** |
| 2 | **C5-R2 — Prove package reproducibility across independent processes** | Current deterministic test builds twice, but a dedicated cross-process/repository-state check strengthens repeatability evidence. | High / Small–Medium | Device 2; fixed contract/toolchain. | Two independent CLI processes create byte-identical package bytes and SHA-256; report exact source commit and environment pins. | **Do now** |
| 3 | **C5-R3 — Strengthen recovery and cleanup evidence** | Create/package tools contain cleanup paths, but post-write failure cleanup is not directly fault-injected. | Medium / Medium | Device 2; safe local temporary files only. | Testable failure injection is isolated to test harness; partial project/archive output is removed, existing user files remain untouched, and cleanup failures are surfaced. | **Do now, test-only mechanism** |
| 4 | **C5-R4 — One-command Goal 1 verification and onboarding** | Tests and docs exist across several commands; a single reproducible verification entrypoint reduces missed steps. | Medium / Small | Device 2; current pinned toolchain. | `npm run verify:goal1` executes typecheck, SDK/CLI tests, starter/package smoke and compatibility checks; README gives the shortest path. | **Do now** |
| 5 | **C5-R5 — Real host bridge/install compatibility** | Device 1 still has no test-install route/runtime evidence. | Critical / External dependency | Device 1 must provide host bridge, entrypoint, runtime and admission/test-install path; user approval remains required for gated device work. | Actual SYNTAX host accepts a properly trusted package and passes install/start/interact/diagnose/stop/remove. | **Blocked — Device 1** |

## 6. Selected V0.6 scope

V0.6 will implement C5-R1 through C5-R4:
- verify the immutable contract and fixture handoff locally;
- prove deterministic package output across independent CLI processes;
- add a test-only, isolated failure-injection path for cleanup verification;
- add one-command Goal 1 verification and concise onboarding.

It will not change the contract, implement a production parser, create signing/trust infrastructure, implement canonical reference plugins or claim a real host test. C5-R5 remains blocked until Device 1 provides the host path.

## 7. Cycle 4 acceptance

- [x] V0.4 candidate tested and Cycle 4 recommendations recorded before V0.5 implementation.
- [x] Safe diagnostic conversion helper implemented.
- [x] Redaction tests prove seeded fake secrets and stack traces are not returned.
- [x] TypeScript declaration consumer compiles with pinned TypeScript.
- [x] Lifecycle event ordering/unsubscription/restart tests added.
- [x] Two generic examples remain aligned to the same SDK.
- [x] Full contract/reference workflow passed.
- [x] 55 tests passed with 0 failures.
- [x] Full local package handoff smoke passed.
- [x] No host logging method, canonical plugin or signing feature was invented.
- [x] V0.6 recommendations recorded before Cycle 5 implementation.

**Cycle 4 status: VERIFIED COMPLETE.**  
**Goal 1 remains incomplete pending the real Device 1 host install/lifecycle test.**
