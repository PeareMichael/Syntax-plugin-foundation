# Device 2 — Universal Diagnostics continuation plan

**Prepared:** 26 December 2026  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Planning branch:** `planning/universal-diagnostics-device2-continuation-2026-12-26`  
**Candidate implementation branch:** `device-2/diagnostics-test-prep`  
**Candidate branch head at planning:** `aa04e6d382295496e6a64bcbc3bda0a4f0c8d8e5`  
**Verified plugin source/test/tooling commit:** `fd6046f8bc61c5bd690c96117f9f627fb7547edb`  
**Existing candidate PR:** [#1](https://github.com/PeareMichael/Syntax-plugin-foundation/pull/1) — open, draft, unmerged.

## 1. Mission and responsibility boundary

Complete the Device 2 plugin-side Universal Diagnostics candidate so it is clean, reproducible, contract-conformant and ready for a later real-host test handoff.

Device 2 owns the plugin package, SDK usage, authoring, local validation, package tooling, test vectors and compatibility evidence. Device 1 owns Android PMS, package admission, publisher trust, consent, runtime, broker, native report presentation and host acceptance.

This plan continues independent Device 2 work. It does not make the Device 2 candidate host-installable and does not authorise signing, publisher enrolment, installation, release, publication, deployment or merge.

## 2. Frozen baseline — preserve, do not redo

- Candidate plugin ID: `org.example.syntax.universal-diagnostics` (development placeholder).
- Publisher ID: `org.example.syntax.development` (development placeholder; not enrolled or trusted).
- Candidate version: `0.1.0`.
- Only requested capability: `diagnostics.report.present` v1.
- Contract pin: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`.
- Contract: `syntax.plugin-host 0.2.0-draft`; protocol `syntax.plugin/1`; package `syntax-plugin-zip/1`; Host API `1.1.0`.
- Fixture blob: `6cd090451842b570551f11acedbfa0e1605712de`.
- Plugin source entry: `plugins/universal-diagnostics/plugin/main.js`.
- Plugin tests: `tools/test/universal-diagnostics.test.js`.
- Existing candidate tests are labelled **SIMULATED / LOCAL ONLY**. The function is dependency-injected and does not invent a host bootstrap, transport or runtime.
- Full `npm run verify:goal1` passed on source/test/tooling commit `fd6046f8bc61c5bd690c96117f9f627fb7547edb`: 68 passed, 0 failed, 0 skipped. Candidate suite contains nine local/simulated tests.
- Test-only package digest: `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e`. It was produced with an explicit placeholder-signature option, reported `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`. The transient artifact was removed after CI.

Do not repeat the completed V0.6 framework work or rewrite the candidate from scratch without a specific defect or regression backed by evidence.

## 3. Product and privacy contract

The candidate remains a small, user-initiated request client:

- Entry function: `runUniversalDiagnostics(client, options)`.
- Valid detail levels: `overview` and `detailed`.
- One explicit host request through the SDK method `diagnostics.report.present`.
- Capability: `diagnostics.report.present` v1 only.
- Host creates and renders its own privacy-filtered native report.
- Plugin receives only an opaque `reportId` and `presentation: "accepted"`; no report contents.
- No background polling, telemetry, auto-repair, automatic retry, network, filesystem, DOM, cookies, browsing history, credentials or private-session access.
- Failures are mapped to fixed safe diagnostic codes/messages; arbitrary host strings and stack traces must not leak.

Do not add extra capabilities, host methods, runtime globals, UI/bootstrap APIs or speculative host checks. Any proposed contract change must be isolated and submitted to Device 1 for upstream review; never edit the immutable copied contract snapshot in place.

## 4. Continuation work phases

### Phase D2-0 — Recover and freeze current evidence

- [x] Re-read current Device 2 candidate branch and PR #1.
- [x] Read back candidate manifest, source, tests, report specification, trust specification, work order and closeout.
- [x] Confirm the exact contract pin and placeholder identity/trust state.
- [ ] Refresh this plan's exact branch/commit and CI evidence after the next implementation or test cycle.
- [ ] Keep candidate code and planning documents separate from Device 1 host implementation.

### Phase D2-1 — Focused source and contract audit

- [ ] Re-check every SDK call against the pinned protocol, capability catalogue and report specification.
- [ ] Verify request cardinality, method/capability identity, request parameters, response schema and opaque report ID handling.
- [ ] Verify permission denial, revocation during an in-flight request, timeout, closed session and malformed/unknown response handling.
- [ ] Check that the plugin never receives or serialises report content, host diagnostics payloads, stack traces or arbitrary error strings.
- [ ] Check foreground/user-triggered and bounded execution; no polling, retry loops, telemetry or extra data access.
- [ ] Record only evidence-backed defects; do not manufacture extra scope when the candidate already conforms.

### Phase D2-2 — Targeted regression and adversarial tests

- [ ] Preserve the nine existing local/simulated tests and their explicit evidence label.
- [ ] Add tests only for demonstrated gaps, especially extra response fields, invalid/oversized report IDs, unexpected object prototypes/types, duplicate invocation, late response after revocation/stop, and any request replay/correlation edge not already covered by SDK tests.
- [ ] Verify exact one-request behaviour and that no undeclared method/capability is invoked.
- [ ] Verify the plugin's returned object contains only the safe status, opaque ID or fixed safe diagnostic.
- [ ] Keep fake transport as a local test double only. Do not call its results host integration evidence.

### Phase D2-3 — Reproducible package and compatibility evidence

- [ ] Validate manifest against the immutable Draft 2020-12 schema and semantic rules.
- [ ] Recompute payload size/digest and compare with manifest inventory.
- [ ] Produce a deterministic test-only package in CI using the explicit placeholder-signature mode; inspect package contents and reproduce byte-for-byte in a separate output directory.
- [ ] Ensure CI labels the package unsigned/untrusted/not host-installable and removes transient artifacts after verification.
- [ ] Generate a compatibility report against the pinned 0.2.0-draft / API 1.1.0 contract, clearly marking host readiness as BLOCKED until Device 1 supplies an accepted compatible host and real test route.
- [ ] Run `npm run verify:goal1` and record exact commit, workflow, test counts, package digest and limitations.

### Phase D2-4 — Clean host handoff package

- [ ] Provide a concise handoff containing plugin ID/version, placeholder publisher, capability request, exact contract pin, manifest/source digests, test and package evidence, known limitations and host-side prerequisites.
- [ ] Supply request/response fixtures and test vectors for allowed, denied, revoked, malformed, timed-out and closed-session cases.
- [ ] Specify the expected host interaction: explicit user action → capability decision → host-generated report presentation → opaque acknowledgement → safe plugin result.
- [ ] Make no claim that the plugin is signed, trusted, installable or executed by Android.
- [ ] Read back all handoff records from the candidate branch before marking Device 2 plugin-side work ready.

### Phase D2-5 — Conditional real-host collaboration (blocked dependency)

Proceed only after Device 1 supplies all of the following:

1. Explicit owner acceptance of the production contract migration, or a new compatible immutable host contract pin that preserves the Diagnostics report semantics.
2. A reviewed, production Android host API and SDK adapter mapping for the Diagnostics method and capability.
3. Real PMS package admission, publisher trust and explicit consent/test-install procedure.
4. A wired host runtime, session/broker, per-operation capability enforcement and host-generated report presenter.
5. A controlled host integration test path with evidence collection and safe removal/rollback.

When all five are present:
- Reconcile the exact host contract and update the candidate pin through a reviewed Device 2 change; do not rewrite the immutable snapshot.
- Implement only the adapter mapping that the real host exposes.
- Add a host-backed test suite separately from local fake-transport tests.
- Install, invoke, deny/revoke, stop and remove only through the approved controlled test route.
- Report local SDK tests, package validation and real host/device evidence as separate categories.

Until then, keep Phase D2-1 to D2-4 host-independent and mark host execution **BLOCKED**, not failed or passed.

## 5. Explicit stop conditions and prohibited claims

- Do not implement against the experimental Device 1 runtime branch or an unaccepted `send/subscribe` proposal as though it were a production API.
- Do not alter Device 1 repository, branches, pull requests or production host source from Device 2.
- Do not copy EXTENZA Admin Diagnostics IDs, publisher identities, runtime globals, capabilities, source or signing material.
- Do not generate or enrol publisher keys, sign a deliverable package, install the plugin, publish/release/deploy or merge without the applicable explicit approval.
- Do not treat a placeholder-signed ZIP, deterministic package test, fake transport, local smoke test or source compilation as host installation or execution evidence.
- Do not claim report privacy is proven by the plugin alone; host-side report generation and sanitisation must be verified in Device 1.

## 6. Definition of Device 2 completion

Device 2 plugin-side work is ready for host handoff when the source audit and targeted tests pass, the pinned manifest/schema and semantic checks pass, the test-only package is reproducible and correctly labelled unsigned/untrusted/not installable, and the handoff evidence is read-back verified.

This completion means **plugin-side candidate ready for a compatible host test**. It does not mean SYNTAX PMS is production-complete, Universal Diagnostics is installed, or host integration/device acceptance has passed.
