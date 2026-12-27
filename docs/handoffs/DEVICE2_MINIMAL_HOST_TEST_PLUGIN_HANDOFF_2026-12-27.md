# SYNTAX Device 2 — Minimal Host-Test Plugin and Diagnostics Handoff

**Date:** 27 December 2026  
**Status:** MINIMAL PLUGIN PACKAGE VERIFIED LOCALLY; DIAGNOSTICS PACKAGE VERIFIED LOCALLY; REAL HOST INSTALLATION BLOCKED  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Implementation branch:** `device-2/universal-plugin-foundation-2026-12-26`  
**Exact verification commit:** `cecd7bd8e71ca5f7bd87f9997852fd292a0c700f`  
**GitHub Actions:** [CI #314 / 52187847441](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52187847441) — SUCCESS

This handoff records the new Device 2 minimal non-Diagnostics test plugin, its reproducible test-only package, and the subsequent Universal Diagnostics verification. It does not claim that either package is signed, trusted, host-installable or executed by Android.

## 1. Five-cycle reconciliation

The original five improvement-cycle records remain intact and are reconciled as follows:

| Cycle | Recorded outcome | Current interpretation |
|---|---|---|
| 1 — Foundation quality | VERIFIED COMPLETE | Local foundation and SDK baseline complete |
| 2 — Packaging reliability | VERIFIED COMPLETE | Local deterministic package tooling and inspection complete |
| 3 — First installable test plugin / host handoff | LOCAL WORK COMPLETE; HOST BLOCKED | New minimal host-test package preparation is now separately qualified below; real host install/lifecycle remains blocked |
| 4 — Diagnostics and reusable SDK | VERIFIED COMPLETE | Local Diagnostics and SDK implementation complete |
| 5 — Compatibility and hardening | LOCAL WORK COMPLETE; HOST BLOCKED | Five local cycles complete; host compatibility and runtime acceptance remain blocked |

Cycle 3 and Cycle 5 are not marked as real-host complete. No completed cycle was restarted or its historical evidence overwritten.

## 2. New minimal non-Diagnostics host-test plugin

**Plugin identity**

- ID: `org.example.syntax.host-test`
- Version: `0.1.0`
- Publisher ID: `org.example.syntax.development` (development placeholder only)
- Requested capability: `ui.panel.present@1` only
- Source: `plugins/minimal-host-test/plugin/main.js`
- Entry function: `runMinimalHostTest(client)`

The plugin uses the existing universal template and the host-provided SDK client. It performs one bounded panel presentation. It does not request storage, diagnostics, network, background execution or any other capability. It does not define or assume a host bootstrap or transport.

A focused unit test at `tools/test/minimal-host-test.test.js` verifies that the entry function calls only the injected `presentPanel` method once with the expected bounded success panel.

**Reproducible package qualification**

The `tools/smoke-minimal-host-test.mjs` workflow:

1. Generates the plugin from the canonical universal template using the dedicated source.
2. Verifies the generated source, plugin identity and least-privilege capability declaration.
3. Runs manifest/payload validation.
4. Builds a test-only package using the explicit placeholder-signature option.
5. Independently inspects the package and generates a blocked compatibility report.
6. Repeats the build in a separate output directory and requires byte-for-byte identical package bytes and SHA-256.

CI #314 verified:

- Package SHA-256: `2c3596eb262b440e0693a61aed3c1bc0c0e678e0723c473b02e1060adb9ac32e`
- Deterministic reproduction: PASS
- Manifest and payload inventory validation: PASS
- Package inspection: PASS_LOCAL_REFERENCE_INSPECTION
- Signature: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`
- Publisher trust: `NOT_EVALUATED`
- Host test: `BLOCKED`
- `hostInstallable=false`

The generated archive is transient CI output and is removed after the smoke test. The digest and exact source are preserved for reproducibility; no installable or trusted artifact is being handed over.

## 3. Universal Diagnostics verification

Universal Diagnostics remains a separate ordinary plugin generated from the same universal template.

- Plugin ID: `org.example.syntax.universal-diagnostics`
- Version: `0.1.0`
- Requested capability: `diagnostics.report.present@1` only
- Source: `plugins/universal-diagnostics/plugin/main.js`
- Package SHA-256: `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`

The plugin requests a host-presented report only after explicit user action, permits one report attempt per client launch, and accepts only an opaque report ID plus an accepted acknowledgement. It does not receive report contents or hold publisher credentials.

The same CI run regenerated, validated, inspected and reproduced the Diagnostics package byte-for-byte. The report schema, structural/privacy-negative fixtures and semantic/privacy-negative fixtures passed. These are Device 2 local/CI and simulated tests, not host-generated report or Android runtime evidence.

## 4. Exact CI evidence

CI #314 / run ID `52187847441` checked out exact branch head `cecd7bd8e71ca5f7bd87f9997852fd292a0c700f`.

- Python Draft 2020-12 and semantic contract checks: PASS.
- Diagnostics report schema/privacy checks: PASS.
- Independent Ajv conformance: PASS.
- Hostile ZIP corpus generation and Commons Compress structural probe: PASS.
- Deferred package/streaming checks: PASS.
- Complete Goal 1 Node suite: **155 passed, 0 failed, 0 skipped**.
- SDK TypeScript consumer check: PASS.
- Starter, Foundation Demo, minimal host-test plugin and Universal Diagnostics package smoke checks: PASS.
- Both new and existing package smokes explicitly report local-only / host-blocked status.

An earlier attempt exposed a smoke-harness parsing defect because the CLI's create command emits human-readable status output rather than JSON. The smoke was corrected to parse only commands whose output is JSON. CI #314 is the successful exact-head verification; the earlier failed attempt is not counted as a pass.

## 5. Contract and host compatibility boundary

Device 2 remains pinned to the immutable candidate:

- Contract source: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`
- Contract: `syntax.plugin-host 0.2.0-draft`
- Host API: `1.1.0`
- Fixture-set blob: `6cd090451842b570551f11acedbfa0e1605712de`

Device 1's recorded host baseline remains `0.1.0-draft` / API `1.0.0`. The candidate pins are not interchangeable. Production contract acceptance, final host package-profile alignment, accepted host entrypoint/bridge, host trust/admission, explicit consent and controlled executable host test-install route remain outstanding.

Device 2 does not alter Device 1 source or production contract. Device 1 alone owns publisher trust, admission, consent, installation, runtime, capability enforcement and host report validation/storage.

## 6. Acceptance and next action

**Device 2 local deliverables:** the new minimal plugin source/test/package smoke and the Universal Diagnostics source/package smoke are verified at the exact CI head above.

**Device 2 Gate B / matched readiness:** NOT YET COMPLETE. The accepted common production contract and final host package profile remain pending, and the full Gate B evidence must be reconciled against those accepted pins.

**Real host install/start/interact/diagnose/stop/remove:** BLOCKED / NOT RUN pending Device 1's accepted interfaces and host-ready gate. The test-only packages must not be installed.

No signing, publisher enrolment, trust-root change, plugin installation, capability grant, APK build/signing, merge, external publication, deployment or release was performed or authorised. The user's physical-device acceptance remains a separate later gate with its own explicit APK-build approval.

**Next:** preserve both exact plugin candidates and continue only contract-independent Device 2 preparation until Device 1 supplies an accepted common contract and executable host handoff; then coordinate SM-02 joint integration.


## 7. Latest exact-head requalification — CI #320 — 27 December 2026

- Exact source/test head: `127016ba190742684eea7201a1e33263b61d26ea`.
- Exact-head CI [#320 / 52188182558](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52188182558): **SUCCESS**.
- The minimal-plugin interaction regression test is explicitly labelled **SIMULATED / LOCAL ONLY** and now proves one and only one `presentPanel` call, exact bounded content, and no diagnostics, storage or network method calls.
- Full workflow passed: Python contract/schema/semantic checks; Diagnostics report schema/privacy fixtures; independent Ajv; hostile ZIP corpus; Commons Compress structural probe; deferred package/streaming checks; and complete `npm run verify:goal1`.
- The package smoke and Diagnostics smoke remain local-only and deterministic. Placeholder signing, untrusted publisher and `hostInstallable=false` remain explicit. No package installation was attempted.
- PR #4 remains open, draft and unmerged. The immutable Device 2 `0.2.0-draft` contract pin remains unaccepted for production; Device 1 host contract reconciliation, trust/admission, consent, runtime, host report surface and controlled test-install path remain outstanding.
- **Disposition:** Device 2 minimal plugin qualification is complete at the local/CI layer; Diagnostics plugin-side qualification is complete at the local/CI layer; actual host compatibility and Gate B matched readiness remain blocked. No signing, enrolment, install, publication, deployment, merge or release was performed.


## 8. Device 1 latest consumer/interface re-audit — 27 December 2026

**Read-only integration gate check; no host contract or Device 1 code changed.**

- Device 1 PR #20 remains open/draft. Its contract reconciliation documents the 0.1.0/API 1.0.0 host baseline versus the 0.2.0/API 1.1.0 candidate; it does not record owner acceptance.
- Device 1 PR #24 (`8c30d0d009ccd1d805e08495a50949de4caf5bf7`) passes its reported JVM/contract CI and improves permission/admission metadata gates. Its own remaining gaps explicitly include a runtime-session adapter/controller; it does not prove active runtime termination or in-flight request rejection after revocation.
- Device 1's separate `work/diagnostics-host-runtime-v0.1` branch (`4bd2414f9b4e90d4ccfb4d9887c8e91ce3c19edf`) has a JavaScriptSandbox/MessagePort broker candidate for Host API 1.0.0. The inspected broker method allowlist has five legacy methods and does not include `diagnostics.report.present`.
- Device 1's `contract/diagnostics-report-v1` branch defines the matching 0.2.0/API 1.1.0 Diagnostics proposal, but it remains a draft contract/specification and is not evidence of a wired production broker/provider.
- Device 2 Diagnostics requires Host API minimum 1.1.0; the inspected Device 1 runtime branch is pinned to 1.0.0. The package-profile delta also remains unresolved (Device 2 61 payload / 25 MiB / no descriptors versus Device 1 baseline 200 payload / 50 MiB / descriptors permitted).

**Handoff disposition: HOLD — no joint integration proposal yet.** Device 2 may continue independent work against its immutable draft pin. Do not downgrade the Diagnostics API, weaken package checks, invent a bridge, alter Device 1, or treat CI as owner/device acceptance.

Before SM-02, require explicit owner acceptance and one immutable common contract/package pin; Device 1 must implement and test the Diagnostics broker/provider, connect permission revocation to active runtime/in-flight requests, and provide the actual host bootstrap, trust/admission/consent and controlled test-install route. Device 2 Gate B remains **NOT READY**.


## 9. Diagnostics launch-isolation regression — CI #321 — 27 December 2026

- Added a simulated regression proving that a fresh SDK client for a later launch receives its own one-request allowance, while repeat calls through the same client remain blocked without a second transport request.
- Exact source/test commit: `7e6841d746e90f857027e0b01edc74442f3bec0d`.
- Exact-head CI [#321 / 52188625690](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52188625690): **SUCCESS**; full Goal 1 verification suite and all contract/schema/privacy/package checks passed.
- This is Device 2 simulated client behaviour only. Device 1 must prove its actual host runtime creates and retires SDK clients at the correct launch/session boundary; no Android host execution is implied.
- Current integration disposition remains **HOLD** under section 8. PR #4 remains draft/open/unmerged; no contract acceptance, signing, install, merge, publication or release is claimed.
