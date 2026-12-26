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


## 7. Diagnostics foundation template, system-test execution and GitHub reporting

This section clarifies and supersedes any narrower interpretation in Sections 3–5 that Universal Diagnostics only submits a report for display. The intended deliverable is a reusable diagnostics foundation that can execute approved tests against the SYNTAX system, aggregate outcomes and produce a trustworthy report.

### 7.1 Responsibilities and execution boundary

- Universal Diagnostics is the user-facing orchestrator and reusable test-profile/template package.
- It may execute bounded plugin-local self-checks within its sandbox.
- PMS/host internals must be tested through a narrow, host-owned Diagnostics Test Provider. The provider executes named allowlisted probes using host adapters; it does not expose arbitrary host objects, files, logs, shell, browser state or unrestricted APIs to the plugin.
- Proposed operation: `diagnostics.tests.run`, scoped to approved suite/case IDs, maximum run duration, resource budget and explicit run mode. This is a proposed contract addition, not part of the currently pinned API 1.1.0 production contract. Device 1 must review the threat/privacy model and explicitly accept a compatible contract before this is implemented as a production capability.
- Keep `diagnostics.report.present` as a separate presentation operation. Presentation does not itself execute tests.
- Default suites should be selectable and individually reportable: PMS records/persistence; manifest/schema; package admission/archive integrity; publisher trust; capability grants/denials/revocation; installation/update/rollback/removal; runtime/session/broker; timeout/cancellation; report privacy/presentation; and existing browser/updater regression. A suite is BLOCKED if its host component does not exist yet.
- Read-only probes are the default. Mutating, destructive, networked or state-changing tests require a separate explicit user confirmation and a defined rollback/cleanup path.
- Never claim that local fake-transport tests are host integration tests. Local tests and real host-provider tests must be separate suites and separate evidence categories.

### 7.2 Test results and canonical report

Each test case must produce a bounded structured result: stable case ID, PASS / FAIL / BLOCKED / NOT RUN, duration, fixed safe error code and opaque evidence reference. No implicit pass; unavailable or skipped tests are not passes.

The host owns canonical report validation, sanitisation, assembly and persistence. The plugin requests report presentation and receives only an opaque report ID and accepted acknowledgement. The canonical report includes:
- schema/report/run IDs and timestamp;
- app/PMS/host API/contract/plugin/test-profile versions;
- explicit suite and case scope with PASS / FAIL / BLOCKED / NOT RUN counts;
- verified source/build/commit identifiers when available;
- safe failure codes, durations and opaque evidence references/digests;
- separate evidence classes for plugin-local tests, host-runtime tests, CI and owner-device acceptance.

Exclude tokens, credentials, signing keys, personal data, unique device identifiers, raw logs, stack traces, private paths, browser data, report payloads and arbitrary plugin-supplied claims. The host independently supplies and validates its own version/build metadata.

### 7.3 GitHub reporting decision

**Universal Diagnostics must not upload directly to GitHub.** No GitHub token, repository write permission or arbitrary network access is added to the plugin.

- Default: the host retains the full canonical report locally and presents it in SYNTAX.
- Optional first increment: a separate PMS host-side GitHub Reporting Connector, explicitly connected and authorised by the user, publishes a sanitised GitHub Check Run summary (PASS / FAIL / BLOCKED counts, tested commit and safe summary). The selected repository and commit/PR context are host-validated.
- Optional later increment: publishing the full sanitised JSON report to a dedicated diagnostics report branch/path. This requires a separately accepted GitHub App permission design (including repository Contents write), strict allowlisting, redaction, retention, audit logging and explicit per-report confirmation. It must never silently commit to a source branch, open issues or modify pull requests.
- Reporting is independent of test execution: GitHub export failure must not change the test result or cause an automatic rerun.
- GitHub credentials remain in the host-side connector and are never passed to the plugin. Apply least-privilege token permissions as documented by GitHub: [workflow permissions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) and [secure-use guidance](https://docs.github.com/en/actions/reference/security/secure-use).

### 7.4 Device 2 continuation tasks

- [ ] Audit current candidate against the reusable orchestrator/template role; preserve existing bounded request client and local test coverage.
- [ ] Define versioned test-profile, suite and case-result schemas with explicit status semantics.
- [ ] Add a plugin-side adapter for requesting the proposed host test provider only after the host contract is accepted; until then, keep a mock interface clearly marked local/simulated.
- [ ] Add local tests for selection, bounded request, malformed/oversized results, duplicate/late response, cancellation and safe error mapping.
- [ ] Add fixtures for PASS, FAIL, BLOCKED and NOT RUN, permission denial/revocation, timeout and closed session.
- [ ] Define canonical report schema and privacy test vectors; host remains authoritative for canonical report assembly.
- [ ] Define the GitHub reporting connector interface as host-owned documentation only; do not add GitHub capability, credentials or direct upload code to the plugin.
- [ ] Keep package validation unsigned/untrusted/test-only until Device 1 supplies the accepted trust and installer path.
- [ ] Handoff test profiles, schemas, fixtures and expected host-provider contract to Device 1.

### 7.5 Dependency gates

Real PMS system tests remain blocked until Device 1 supplies the accepted Diagnostics test-provider contract, implemented host adapters, real package admission/trust, runtime/broker enforcement and host report storage/presentation. GitHub Check Run export remains blocked until a separate host-side connector, account connection, permission model and explicit user authorisation exist.


## 8. Universal Plugin Foundation Template — shared foundation for every future plugin

**This is a core Device 2 deliverable, not an optional diagnostics feature.** The plugin foundation must become the standard starting point and shared contract for every future SYNTAX plugin. Universal Diagnostics is the first reference plugin built on it and also the system-test client.

### 8.1 What every future plugin inherits

- A versioned, validated manifest: stable plugin ID, publisher identity, display metadata, plugin version, host API compatibility, entrypoint, declared capabilities and package inventory.
- A common SDK and lifecycle contract: initialise, start, handle user invocation/events, stop, cancellation and safe error reporting.
- A standard capability declaration and request model. Capabilities are deny-by-default and host-enforced; the template never grants its own permissions.
- A consistent host-client interface. Plugins use only documented SDK methods and never receive direct access to Android internals, host storage, shell, browser data, arbitrary network or unrestricted filesystem APIs.
- Standard bounded execution expectations: request IDs, timeout/cancellation, message/schema validation, resource limits and session-closed handling.
- A standard safe diagnostic interface: plugin self-check registration, health/status result schema, version/build identity and safe error codes. Plugin-specific checks are opt-in, bounded and must not disclose secrets or private data.
- Common test harness, mock host, contract fixtures, negative/adversarial tests, package validation and reproducible build instructions.
- Standard package structure and deterministic package tooling, with clear separation between unsigned test packages and packages admitted by the real PMS trust system.
- Standard privacy, logging, error-handling, accessibility and user-consent rules.
- Compatibility/versioning and migration guidance so future plugins do not invent incompatible lifecycle or reporting patterns.

### 8.2 Universal Diagnostics' special role

Universal Diagnostics is the first complete example of the template, not a privileged plugin and not a source of authority for other plugins.

It will:
1. run its own template-based self-checks;
2. discover or select approved diagnostic profiles and suites exposed by the host;
3. request host-owned system probes through a narrowly scoped, allowlisted Diagnostics Test Provider;
4. aggregate only bounded structured outcomes;
5. ask the host to assemble, sanitise, store and present the canonical report;
6. optionally request a host-side GitHub export after explicit user authorisation.

Future plugins should be able to supply their own optional self-test descriptors/cases using the shared schema. Universal Diagnostics can discover and run those only through the approved host/test-provider contract and explicit permissions. It must not introspect or execute arbitrary plugin internals.

### 8.3 Template conformance gate for every future plugin

A plugin is not considered foundation-conformant until it passes:
- manifest and package schema validation;
- SDK/API and lifecycle conformance tests;
- capability declaration, default-deny and permission-denial tests;
- timeout, cancellation, malformed-message and closed-session tests;
- safe diagnostics and privacy tests;
- deterministic package and dependency checks;
- compatibility checks against its declared host API;
- source and test evidence with exact commit and package digest.

A future plugin may add product-specific features, but it must not bypass or fork the shared security, lifecycle, diagnostics and package contracts without a separately reviewed versioned change.

## 9. Revised Device 2 execution order

1. Audit and freeze current SDK/contract/package work; identify reusable pieces rather than rewriting them.
2. Specify and version the Universal Plugin Foundation Template: manifest, lifecycle, SDK surface, capability model, diagnostic descriptor/result, test harness and package conventions.
3. Build a minimal reference plugin from the template and prove the template works without Universal Diagnostics-specific assumptions.
4. Refactor/complete Universal Diagnostics as the first template-conformant plugin, with plugin self-checks plus a client for approved host system-test suites.
5. Define the host test-provider contract proposal and report schema/fixtures. Submit the proposal to Device 1 for review; do not claim it is production API until accepted.
6. Complete adversarial/local tests and deterministic test-package evidence. Keep all local mock results clearly labelled simulated.
7. Deliver the reusable template, reference plugin, Diagnostics plugin, schemas, test harness, fixtures, package tooling and versioned handoff to Device 1.
8. After Device 1 supplies a compatible implemented host, add a separate real-host integration suite and prove the first complete end-to-end run.
9. Freeze and document the foundation version for future plugin projects; subsequent plugins start from that versioned template and pass its conformance gate.

## 10. Shared action-plan relationship

This Device 2 work is the plugin authoring/foundation stream. Device 1 is the host/PMS stream. Device 2 can complete the reusable template, SDK contracts, reference plugin, local tests, package tooling and test/report schemas independently. Actual PMS system tests, host-generated reports and GitHub publication depend on Device 1 implementing the accepted host-side provider, runtime, report store and optional reporting connector. Keep those as explicit cross-device dependencies rather than simulating completion.
