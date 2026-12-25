# SYNTAX Plugin Foundation — Product & Development Blueprint

**Status:** Proposed implementation blueprint for Device 2  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Planning baseline:** 25 December 2026  
**Contract pin:** `syntax.plugin-host 0.2.0-draft`  
**Purpose:** Define how the finished plugin foundation should be started, how plugins should move through their lifecycle, what Device 2 must deliver, and the order and estimated duration of the work.

> This is a development plan, not a claim that the features below already exist. The accepted draft contract remains authoritative wherever this document is more general. Any contract ambiguity must be recorded for Device 1; do not invent host behaviour or silently change the contract.

## 1. Product outcome

Build a dependable, developer-friendly plugin foundation for SYNTAX. A developer should be able to create a plugin using a documented SDK, describe it with a valid manifest, package it reproducibly, inspect and test the package, and hand it to the SYNTAX host for controlled admission and execution.

The finished system should support a clear separation:

- **Device 1 — SYNTAX host:** browser integration, plugin discovery/admission, user consent, trust and permission decisions, runtime isolation, lifecycle authority, host UI and installation/update handoff.
- **Device 2 — this repository:** plugin SDK and typed developer APIs, manifest-facing models and helpers, package creation/inspection, examples, authoring documentation, contract conformance tests and versioned compatibility evidence.

Device 2 must not grow into a second browser host or independently implement host trust, permission grants, installation authority or the production execution sandbox.

## 2. How plugin startup and use should work

This is the intended end-to-end product flow. The host owns the security-sensitive transitions; the Device 2 SDK provides the plugin-side interfaces and tooling needed to participate.

### A. SYNTAX host starts

1. The Android application starts its browser and host services.
2. The host's plugin subsystem initialises under host control.
3. The host reads its configured plugin registry/install locations. It must not execute files merely because they are present.
4. The host reports plugin availability and status through host-owned UI/API surfaces.

**Device 2 contribution:** document the plugin-facing expectations and provide models/helpers needed by authors and tooling. Host startup implementation belongs to Device 1.

### B. A plugin is prepared and discovered

1. A developer creates a plugin project from the documented minimal template.
2. The developer defines the plugin identity, version, entry point, compatibility declaration and requested capabilities in its manifest, using only fields supported by the pinned schema/contract.
3. The package tool validates the manifest and project structure.
4. The package tool creates a deterministic `syntax-plugin-zip/1` package.
5. The host discovers the package as a candidate; discovery is not approval or execution.

**Device 2 contribution:** SDK project layout, manifest models/helpers, validation feedback, deterministic pack/inspect commands and example projects.

### C. Host admission and permission decision

1. The host validates the package and manifest against its pinned contract implementation.
2. The host checks compatibility and package integrity.
3. The host evaluates publisher/trust policy and requested capabilities.
4. The user/host policy explicitly decides which capabilities, if any, are granted.
5. A requested capability is never treated as an automatic grant. The catalogue is default-deny.
6. Rejected, incompatible or untrusted candidates remain blocked with a useful reason.

**Ownership:** Device 1 implements admission, trust, permissions and user-facing decisions. Device 2 must not simulate approval in a way that could be mistaken for host enforcement.

### D. Plugin execution and lifecycle

After the host has admitted a plugin and established the approved execution context:

1. The host creates and owns the isolated runtime/context.
2. The plugin starts through its declared entry point using the contract-defined protocol.
3. The plugin receives only the documented SDK/API surface and explicitly granted capabilities.
4. Host/plugin messages use typed, validated protocol models. Inputs and outputs are treated as untrusted.
5. The host tracks lifecycle state, handles failures, and can stop or revoke the plugin.
6. Plugin storage and resources, if supported by the contract, remain scoped to the plugin identity and host policy.
7. A crash, invalid message or denied operation must fail safely and must not grant extra authority.

**Device 2 contribution:** typed protocol models, SDK bridge/client abstractions, examples, error handling conventions and tests for contract-compliant messages. The production sandbox, isolation guarantees and lifecycle authority belong to Device 1.

### E. Update and removal

1. A new package is prepared and versioned as a candidate.
2. Compatibility and integrity are checked before it is offered.
3. The host controls replacement, user confirmation, rollback/recovery and removal.
4. The host must not silently elevate capabilities during an update; changed requests require a fresh host decision.
5. Device 2 publishes reproducible package metadata and compatibility evidence when an artifact is explicitly approved for handoff.

Signing, publisher enrolment, public distribution and production update policy are later gated work. This blueprint does not authorise those activities.

## 3. Finished Plugin Foundation — capability checklist

The intended foundation is complete when the applicable items below have implementation and evidence, not merely documentation.

### Developer experience
- [ ] Clear SDK package structure and supported version policy.
- [ ] Typed models for contract-defined manifests, messages, errors and lifecycle-facing interfaces.
- [ ] Minimal starter template and at least one useful example plugin.
- [ ] Authoring guide explaining setup, manifest fields, local validation, packaging and troubleshooting.
- [ ] Clear compatibility matrix tied to exact host contract versions.

### Package and validation tooling
- [ ] Manifest validation with actionable error locations/messages.
- [ ] Semantic checks beyond JSON Schema where required by the contract.
- [ ] Deterministic package creation for `syntax-plugin-zip/1`.
- [ ] Package inspection/listing and metadata reporting.
- [ ] Rejection tests for malformed, ambiguous, oversized, path-traversal and otherwise hostile package inputs, aligned with the contract/reference checks.
- [ ] Reproducible output metadata and SHA-256 digest reporting.

### SDK and protocol
- [ ] Typed protocol representations mapped to the pinned contract.
- [ ] Safe serialization/deserialization helpers and negative tests.
- [ ] Capability request representation that never implies a grant.
- [ ] Documented error and compatibility behaviour.
- [ ] No undocumented host APIs or guessed capabilities.

### Quality and integration
- [ ] Automated tests for valid, invalid, boundary and hostile inputs.
- [ ] CI runs the repository's required contract checks on every relevant change.
- [ ] Compatibility report names exact host commit, contract version, fixture-set version and digest, Device 2 commit, workflow run and known limitations.
- [ ] Versioned artifact can be handed to Device 1 without relying on a floating `latest`.
- [ ] Cross-repository compatibility is demonstrated against a host consumer/test harness when Device 1 provides it.
- [ ] Documentation clearly distinguishes simulated tests from actual host/runtime/device acceptance.

## 4. Goals, sequence and estimated timeline

Estimates are working-time ranges for one focused development stream, not calendar promises. They assume the pinned contract and fixtures remain stable, CI access is available, and Device 1 answers contract questions promptly. Work can overlap where dependencies permit.

| Goal | Scope and deliverables | Exit / acceptance evidence | Estimate |
|---|---|---|---|
| **PF-0 — Repository baseline** | Inspect repo, preserve immutable contract snapshot, establish SDK development branch, record toolchain and current tests. | Clean baseline report; pinned contract and fixture hashes; reproducible local/CI commands. | 0.5–1 day |
| **PF-1 — SDK/API design** | Map every proposed SDK type and developer-facing function to the accepted contract; record unresolved questions; settle project layout and versioning. | Reviewed design note; no invented host behaviour; contract traceability table. | 1–2 days |
| **PF-2 — Manifest and protocol foundation** | Implement typed models, manifest parsing/validation helpers, protocol serialization and semantic validation required by the contract. | Positive, negative and boundary tests; existing reference validators remain passing. | 3–5 days |
| **PF-3 — Package toolchain** | Deterministic package builder, inspector, structural validation and digest/report output. | Repeat builds produce identical package bytes for identical inputs; malformed/hostile package tests pass. | 3–5 days |
| **PF-4 — SDK usability and examples** | Starter template, minimal example plugin(s), documented SDK entry points, authoring and troubleshooting guide. | A new developer can create, validate, package and inspect the example by following the guide. | 2–4 days |
| **PF-5 — Quality and CI hardening** | Expand conformance, regression, boundary and hostile-input suites; make CI results easy to interpret. | Required checks pass on a clean branch; failure cases are demonstrated; no contract snapshot drift. | 2–4 days |
| **PF-6 — Host compatibility integration** | Consume Device 1's JVM-testable host contract consumer/simulator when available; exchange immutable artifacts and exact metadata. | Paired compatibility run against exact commits and digests; limitations explicitly listed. | 2–5 days, dependent on Device 1 |
| **PF-7 — Foundation release candidate** | Freeze a versioned development artifact, final documentation, compatibility matrix and handoff report. | Reproducible artifact digest; complete evidence; Device 1 acknowledges handoff. This is not public release approval. | 1–2 days |

**Indicative total:** approximately 2.5–5 focused working weeks for Device 2, plus any wait time for cross-device dependencies. Allow a wider 4–8 calendar-week planning window if development is intermittent or integration questions arise. Re-estimate after PF-0 and PF-1 using actual repository and CI evidence.

## 5. Immediate execution order

The next Device 2 session should proceed in this order:

1. Read this blueprint, `docs/DEVICE_2_START_HERE.md`, `docs/CONTRACT_HANDOFF.md` and the canonical two-device coordination plan.
2. Confirm the exact current branch/commit and ensure work is not occurring on the immutable contract snapshot.
3. Create a short-lived SDK development branch from the approved Device 2 baseline.
4. Complete PF-0: inventory actual files, scripts, dependencies and workflow checks. Do not infer implementation from this plan.
5. Complete PF-1: write the SDK/API design note and contract traceability table.
6. Begin PF-2 only after the design maps cleanly to the pinned contract; record any unresolved host questions for Device 1.
7. Update the progress record with owner, goal, status, branch, commit, contract pin, tests/evidence, blocker and next action.

The plan should be updated when evidence changes the estimates or dependencies. Preserve earlier decisions and explain changes rather than silently rewriting the history.

## 6. Version and compatibility rules

The current baseline remains:

- Host repository: `PeareMichael/Syntax`
- Accepted source commit: `293baa3555d3292b93427fbc203b01d3415c805f`
- Contract: `syntax.plugin-host 0.2.0-draft`
- Protocol: `syntax.plugin/1`
- Manifest schema: v1 (JSON Schema Draft 2020-12)
- Package format: `syntax-plugin-zip/1`
- Host API: `1.1.0`
- Capability catalogue: `1.1.0-draft`
- Fixture set: `syntax.plugin-contract 0.2.0-draft`

The contract snapshot branch is immutable. Any proposed change goes to the authority repository for review and validation. Device 2 adopts a new snapshot only after an explicit compatibility review and exact source pin are recorded.

Every compatibility claim must identify:
- Host contract source commit and version.
- Fixture-set version and Git blob SHA.
- Device 2 branch and exact commit.
- Workflow/test commands and run identifiers with pass/fail results.
- Artifact filename/version and SHA-256, if produced.
- Known limitations and next integration action.

## 7. Boundaries and approval gates

This blueprint authorises planning and ordinary reversible development on a separate feature branch. It does not authorise:
- Editing or rewriting the immutable contract snapshot.
- Merging to `main` or another protected/shared branch.
- Creating/signing production packages, creating signing keys, or enrolling publishers.
- Public releases, publishing, deployment or external distribution.
- APK builds, Android installation or physical-device acceptance.
- Claiming production sandbox isolation, trust or security certification based only on SDK tests.

The host remains responsible for security-sensitive runtime decisions. Keep secrets out of source control and logs; do not ask the user to recreate existing secrets.

## 8. Definition of “Plugin Foundation complete”

PF-7 can be marked complete only when:
1. A developer can follow the documented workflow to create a valid example plugin.
2. The SDK models and helpers conform to the pinned contract.
3. The package tool produces and inspects deterministic packages.
4. Required contract, regression, boundary and hostile-input tests pass.
5. CI evidence is tied to exact commits and immutable fixture digests.
6. Device 1 can consume the versioned handoff and its compatibility report.
7. Remaining host/runtime/device acceptance work is clearly separated and not misrepresented as complete.

**The outcome is a usable, testable, versioned plugin-development foundation that SYNTAX can integrate—not a standalone replacement for the SYNTAX host.**
