# SYNTAX Plugin Foundation — Compatibility Matrix

**Snapshot date:** 25 December 2026  
**Status:** V0.4 candidate local evidence; real host integration blocked.

## Exact Device 2 baseline

| Field | Value |
|---|---|
| Repository | `PeareMichael/Syntax-plugin-foundation` |
| Branch | `device-2/pf-0-baseline-sdk-foundation` |
| V0.4 tested source commit | `64a465f4005da85f63ad18f30801435febd755fa` |
| SDK package version | `@syntax/plugin-sdk 0.1.0` |
| Developer toolchain | Node.js 22; Python 3.12 |
| Python validation dependencies | `jsonschema==4.26.0`; `rfc8785==0.1.4` |
| Independent JS validator | Ajv 8.17.1; ajv-formats 3.0.1 |
| Host contract source | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Contract | `syntax.plugin-host 0.2.0-draft` |
| Protocol | `syntax.plugin/1` |
| Manifest schema | v1; JSON Schema Draft 2020-12 |
| Package format | `syntax-plugin-zip/1` draft |
| Host API | `1.1.0` |
| Capability catalogue | `1.1.0-draft` |
| Fixture set | `syntax.plugin-contract 0.2.0-draft` |
| Fixture-set Git blob SHA | `6cd090451842b570551f11acedbfa0e1605712de` |

## V0.4 generic demo package evidence

| Field | Value |
|---|---|
| Generic sample ID | `org.example.syntax.foundation-demo` |
| Sample version | `0.1.0` |
| Package SHA-256 | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` |
| Package format | `syntax-plugin-zip/1` local draft layout |
| Signature status | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` |
| Publisher trust | `NOT_EVALUATED` |
| Host installable | `false` |
| Compatibility status | `HOST_TEST_BLOCKED` |
| Host test status | `BLOCKED` |
| Host blocker | Device 1 host test-install path/runtime/admission gates are not ready. |

The package was generated transiently during CI; the SHA-256 is the recorded identity of that exact test artifact. It is not a signed or host-installable package.

## Test evidence

| Test layer | Exact evidence | Result |
|---|---|---|
| Full contract/reference + SDK workflow | [GitHub Actions run 51716699463](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51716699463), commit `64a465f4005da85f63ad18f30801435febd755fa` | PASS |
| Python schema/semantic/JCS reference | Same run; 82 checks | PASS |
| Independent Ajv schema conformance | Same run | PASS |
| Hostile ZIP corpus generation | Same run; 44 indexed cases | PASS |
| Commons Compress structural reference | Same run; 28 early rejects, 16 deferred | PASS |
| Package-stage reference tests | Same run; 16 rejects, 2 streaming-stage rejects | PASS |
| SDK/CLI/package/example tests | Same run; 51 tests, 0 failures | PASS |
| Starter create → validate smoke | Same run | PASS |
| Foundation demo create → validate → package → inspect → compatibility report | Same run; digest above | PASS |
| Real SYNTAX install/start/interact/diagnose/stop/remove | Device 1 test path unavailable | **BLOCKED** |

## Host compatibility status

| Host component | Current status | Evidence / owner |
|---|---|---|
| Android browser host | Separate Device 1 workstream | Device 1 repository |
| Plugin admission/installer | Not implemented in reviewed Device 1 baseline | Device 1 Goal -1 audit |
| Host-controlled JS runtime | Candidate architecture only; no runtime/device proof | Device 1 |
| Host broker/transport | No concrete bridge mapping supplied | Device 1 review required |
| Plugin lifecycle authority | Host-owned; no real host path exercised | Device 1 |
| User capability grant UI | Host-owned; no real host path exercised | Device 1 |
| Host diagnostics surface | Host-owned; no real host path exercised | Device 1 |
| Real test-install route | Not available in reviewed Device 1 baseline | **BLOCKED** |

Latest reviewed Device 1 references:
- Goal -1 consolidation: `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`.
- Goal -0.5 readiness: `PeareMichael/Syntax@87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.

## Interpretation

A passing local package/SDK suite proves only Device 2's pinned-contract and local-tool behaviour. It does not prove Android host compatibility, runtime isolation, publisher authenticity, user-grant enforcement by the host or real plugin installation. The generic Foundation Demo is not one of Device 1's canonical reference plugins. Its fake-transport test remains explicitly simulated.

Update this matrix only with exact commits, immutable contract/fixture pins, package digests and real host evidence. Never replace a blocked result with a simulated pass.


## V0.6 Goal 1 final local verification snapshot

| Field | Value |
|---|---|
| Tested source commit | `c15180040f932e2a6a00ef3ed3b2894c73c16fe4` |
| Full verification run | [51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100) — SUCCESS |
| One-command gate | `npm run verify:goal1` — PASS |
| Local handoff verifier | `PASS_LOCAL_HANDOFF` |
| SDK/CLI/package/example/handoff tests | 59 passed, 0 failed |
| Strict TypeScript consumer | PASS |
| Cross-process package reproducibility | PASS |
| Starter/package partial-output cleanup | PASS |
| Foundation demo package SHA-256 | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` |
| Contract source pin | `293baa3555d3292b93427fbc203b01d3415c805f` |
| Fixture-set Git blob | `6cd090451842b570551f11acedbfa0e1605712de` |
| Local five-cycle records | Present and cross-checked |
| Remote Device 1 state from local verifier | NOT_QUERIED |
| Real SYNTAX host install/lifecycle | **BLOCKED — Device 1 dependency** |

The full five-cycle local verification is complete. Goal 1 itself remains **INCOMPLETE** until the exact test package can be properly trusted/admitted and passes install, start, interaction, diagnostics, stop and removal through the actual SYNTAX host. The package digest above remains for the explicitly untrusted test-placeholder archive; it must not be installed.

## Device 2 Universal Diagnostics candidate — 26 December 2026

| Field | Value |
|---|---|
| Status | **DEVICE 2 PLUGIN-SIDE CANDIDATE VERIFIED; SYNTAX HOST TEST BLOCKED** |
| Task branch | `device-2/diagnostics-test-prep` |
| Verified source/test/tooling commit | `fd6046f8bc61c5bd690c96117f9f627fb7547edb` |
| Full verification | [GitHub Actions run 52001716871](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52001716871) — SUCCESS |
| SDK/CLI/package/example/handoff tests | 68 passed, 0 failed, 0 skipped |
| Diagnostics candidate tests | 9 SIMULATED / LOCAL ONLY tests passed |
| Plugin ID | `org.example.syntax.universal-diagnostics` (development placeholder) |
| Publisher ID | `org.example.syntax.development` (not enrolled or trusted) |
| Version / capability | `0.1.0`; `diagnostics.report.present` v1 only |
| Contract pin | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Contract / API | `syntax.plugin-host 0.2.0-draft`; host API `1.1.0` |
| Fixture blob | `6cd090451842b570551f11acedbfa0e1605712de` |
| Test-only package SHA-256 | `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e` |
| Deterministic package reproduction | PASS — byte-identical across separate output directories |
| Signature / trust / host installable | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` / `NOT_EVALUATED` / `false` |
| Real host install and lifecycle | **BLOCKED — Device 1 dependency** |

The candidate is complete for Device 2 local test preparation and test-only packaging. The package is generated transiently and removed after CI verification; it is not signed, trusted, installable or approved for installation. Fake-transport tests remain simulated only. See [the full diagnostics candidate closeout](DEVICE_2_UNIVERSAL_DIAGNOSTICS_CLOSEOUT_2026-12-26.md).

## Device 1 latest host and contract recheck — 26 December 2026

- Experimental runtime branch `work/syntax-android-plugin-runtime-isolation-v0.1` head: `719b7a63dee753a28fc62eedc24fbc1372286c9a`; [no-emulator CI run 52000650391](https://github.com/PeareMichael/Syntax/actions/runs/52000650391) passed JVM unit tests and instrumentation-source compilation.
- Runtime components now exist on an experimental branch, including AndroidX JavaScriptSandbox, broker/session, lifecycle, ZIP admission and publisher-trust primitives. They are not a production host handoff: the composition root and installer/consent path are not wired into the app; default activation rejects packages without trusted admission; the AndroidX JavaScriptEngine dependency is alpha; device and hostile-script validation remain outstanding.
- Contract reconciliation branch `device-1/plugin-contract-reconciliation-2026-12-26` head: `7edd3331473f76f55c4aa02b848b81b4951a19e8`. Its proposal explicitly retains host `0.1.0-draft` / API `1.0.0` and does not accept migration to Device 2's immutable `0.2.0-draft` / API `1.1.0` pin. Draft PR [#20](https://github.com/PeareMichael/Syntax/pull/20) remains unmerged.
- Therefore Device 2 host adapter and real host tests remain blocked. Do not treat experimental runtime source, JVM simulator tests or fake transport as accepted host API/device evidence.

