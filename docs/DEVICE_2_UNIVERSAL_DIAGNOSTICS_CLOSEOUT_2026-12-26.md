# SYNTAX Universal Diagnostics — Device 2 candidate closeout

**Date:** 26 December 2026  
**Status:** DEVICE 2 PLUGIN-SIDE CANDIDATE VERIFIED; SYNTAX HOST TEST BLOCKED  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Branch:** `device-2/diagnostics-test-prep`  
**Verified source/test/tooling commit:** `fd6046f8bc61c5bd690c96117f9f627fb7547edb`  
**Workflow:** [52001716871](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52001716871) — SUCCESS

## 1. Candidate identity and contract

| Field | Value |
|---|---|
| Plugin ID | `org.example.syntax.universal-diagnostics` (**development placeholder**) |
| Publisher ID | `org.example.syntax.development` (**placeholder; not enrolled or trusted**) |
| Version | `0.1.0` |
| Requested capability | `diagnostics.report.present` v1 only |
| Contract source | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Contract | `syntax.plugin-host 0.2.0-draft` |
| Protocol / package | `syntax.plugin/1` / `syntax-plugin-zip/1` |
| Host API | `1.1.0` |
| Fixture set | `syntax.plugin-contract 0.2.0-draft` |
| Fixture blob | `6cd090451842b570551f11acedbfa0e1605712de` |

The candidate is dependency-injected through `runUniversalDiagnostics(client, options)`. It sends one explicit request at `overview` or `detailed` level and accepts only the opaque `reportId` plus `presentation: "accepted"`. It does not receive report contents or define a host bootstrap, transport or runtime.

## 2. Verified implementation and local tests

- Nine Universal Diagnostics tests are labelled **SIMULATED / LOCAL ONLY**.
- They cover the single request and capability boundary, overview/detailed modes, opaque acknowledgement, denial, closed sessions, timeout, malformed acknowledgements, unknown/arbitrary errors, redaction, and in-flight revocation.
- Full `npm run verify:goal1` passed on the exact commit.
- Local handoff verifier: `PASS_LOCAL_HANDOFF`.
- SDK/CLI/package/example/handoff test suite: **68 passed, 0 failed, 0 skipped**.
- Python Draft 2020-12 and semantic contract checks passed.
- Independent Ajv validation and fixture checks passed.
- Deterministic hostile ZIP generation, Commons Compress structural probe, and deferred package/streaming checks passed.
- Starter and existing Foundation Demo smoke tests passed.

These results are local SDK/package and simulated transport evidence only. They do not prove Android host behaviour.

## 3. Test-only package evidence

The new `npm run smoke:diagnostics` step validates the candidate manifest, builds and inspects the test-only package, generates a blocked compatibility report, and rebuilds into a separate output directory to compare exact package bytes.

| Field | Verified result |
|---|---|
| Package SHA-256 | `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e` |
| Deterministic reproduction | PASS — byte-identical across separate output directories |
| Signature status | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` |
| Publisher trust | `NOT_EVALUATED` |
| Host test status | `BLOCKED` |
| Host installable | `false` |

The archive is generated transiently by CI and removed after verification. It is not a signed package, trusted package, installable package or deliverable for installation. No signing key, publisher enrolment, installation, publication or release was performed.

## 4. Device 1 handoff recheck — 26 December 2026

Device 1 now has experimental Android runtime code, but no accepted compatible production host handoff:

- `work/syntax-android-plugin-runtime-isolation-v0.1` head: `719b7a63dee753a28fc62eedc24fbc1372286c9a`.
- Its no-emulator Android workflow [52000650391](https://github.com/PeareMichael/Syntax/actions/runs/52000650391) passed JVM unit tests and compiled Android instrumentation sources.
- The branch contains an AndroidX JavaScriptSandbox factory, broker, runtime/lifecycle components, ZIP admission, publisher trust and verified-package primitives.
- Its own runtime/security records state that the composition root is not wired into MainActivity or PluginManagementActivity; production package-source/consent integration is absent; the default activation path rejects packages without trusted admission; the JavaScriptEngine dependency is alpha; and device/hostile-script/resource-exhaustion validation is outstanding.
- The current Plugin Management activity remains a metadata/permission screen and explicitly does not execute plugin code.
- Device 1 contract reconciliation branch `device-1/plugin-contract-reconciliation-2026-12-26` head `7edd3331473f76f55c4aa02b848b81b4951a19e8` records a proposal only. It explicitly retains host contract `0.1.0-draft` / API `1.0.0` and does not accept migration to Device 2's immutable `0.2.0-draft` / API `1.1.0` pin. Draft PR [#20](https://github.com/PeareMichael/Syntax/pull/20) remains unmerged.

**Decision:** Do not implement a Device 2 host adapter against the experimental branch or proposed transport. No compatible accepted host API, production package admission/trust/consent route, or executable host test-install procedure has been supplied.

## 5. Separate acceptance gates

- **Device 2 plugin-side candidate:** VERIFIED for local test preparation and test-only packaging.
- **SYNTAX host test readiness:** BLOCKED — Device 1 dependency.
- **Real install → start → interact → diagnose → stop → remove:** NOT RUN / BLOCKED.
- **Signing, publisher enrolment, installation, merge, publication, deployment and release:** NOT authorised and not performed.

## 6. Next dependency

Device 1 must publish an accepted immutable compatible contract pin and a reviewed host handoff covering the real entrypoint/bootstrap, concrete bridge and timeout/correlation semantics, host-owned capability and lifecycle enforcement, trusted package admission with explicit consent, host diagnostics presentation, and a controlled executable test-install route. Device 2 can then implement the smallest bounded adapter and host-backed tests against that exact API.
