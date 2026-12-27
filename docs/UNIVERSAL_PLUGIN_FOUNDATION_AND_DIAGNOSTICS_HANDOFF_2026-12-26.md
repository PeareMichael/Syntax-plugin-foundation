# Universal Plugin Foundation + Universal Diagnostics — Device 2 Execution Handoff

Date: 2026-12-26  
Owner: Device 2 — `PeareMichael/Syntax-plugin-foundation`  
Status: Approved direction / implementation handoff; draft until verified against the live host contract.

## 1. Mission and architecture decision

The **Universal Plugin Foundation Template is the reusable foundation for every future SYNTAX plugin**. It is not a Diagnostics-only scaffold. Every future plugin must start from the same versioned template, SDK, package conventions, lifecycle model, capability policy, messaging rules, safe error model, test harness, fixtures and conformance suite.

**Universal Diagnostics is the first reference plugin built using that template.** It is also SYNTAX's system-test orchestrator: it should be able to request and coordinate approved tests of the host/PMS/plugin lifecycle, collect structured outcomes, identify failures, produce a useful report, and support a test → diagnose → recommend → improve → retest loop.

The template and Diagnostics must remain separate deliverables:
- Foundation template = shared platform contract and reusable developer experience.
- Universal Diagnostics = one plugin implementation consuming the foundation.
- PMS/host = authority for admission, permissions, trust, installation, execution, host-side evidence and report publication.

## 2. Target architecture and trust boundaries

1. Diagnostics requests a bounded, declared test operation through the standard plugin SDK.
2. The SYNTAX host/PMS authorises the operation using deny-by-default capabilities and host policy. The plugin cannot grant itself permissions.
3. Host-owned test adapters execute host/PMS checks and return bounded, typed results. Diagnostics may run its own package/SDK self-tests but must not pretend those are host runtime tests.
4. Diagnostics aggregates results and submits a structured report request through the standard host reporting interface.
5. The host validates, privacy-filters and enriches the report with authoritative host facts (host version, contract version, test adapter identity, timestamps, run ID, evidence provenance).
6. The report is saved locally/exported first. Optional GitHub publication is a separate host-mediated action, explicitly enabled by the user or an approved policy.
7. If GitHub publication is enabled, a host-side GitHub integration publishes only a sanitised report to an explicitly configured repository/branch/issue/PR. Credentials remain in the host's secure credential boundary; they are never embedded in the plugin, returned to the plugin, or exposed in logs/reports.

**Do not give the plugin direct GitHub credentials, unrestricted repository access, arbitrary network access, or authority to choose arbitrary destinations.** Diagnostics submits a report payload/request to the host; it does not call GitHub itself. GitHub publication must be optional, least-privilege, auditable, destination-allowlisted, size-limited, redacted and failure-tolerant. A GitHub outage or denied permission must not prevent local report generation.

## 3. Universal Plugin Foundation Template — required contents

Build and maintain a versioned canonical template with the following shared elements:

- **Manifest/package conventions:** stable plugin ID, semantic version, API/SDK compatibility range, entrypoint, declared capabilities, package format/version, deterministic inventory and metadata validation.
- **SDK/API:** typed public interfaces, version negotiation, lifecycle hooks, cancellation, bounded resource use and explicit compatibility behaviour.
- **Lifecycle:** create/load, validate, install/activate, start, pause/stop, disable, uninstall/remove and failure/rollback states; clearly identify which transitions are host-owned.
- **Capability security:** deny by default; explicit declarations; host-granted scoped permissions; runtime enforcement; revocation; negative tests for undeclared, denied, expired and revoked capabilities.
- **Messaging/session model:** bounded messages, schema validation, correlation/run IDs, timeouts, cancellation, replay/duplicate handling, quotas and clear session isolation.
- **Errors and diagnostics:** stable error codes, safe public messages, no raw stack traces/secrets by default, bounded structured diagnostic events and clear distinction between plugin-reported and host-verified facts.
- **Test harness:** reusable unit, contract, fixture, package, lifecycle, capability and negative-test harnesses; deterministic fixtures; compatibility matrix; test result schema.
- **Conformance suite:** every generated plugin must pass manifest/schema, SDK, lifecycle, capability, messaging, error, package and compatibility checks before it can be labelled template-conformant.
- **Developer tooling/docs:** starter generation, validation, package inspection, local test commands, sample plugin, upgrade/migration guidance and an explicit list of host-only tests.

The template must be exercised by at least one non-Diagnostics minimal example as well as Universal Diagnostics, so shared abstractions are not accidentally tailored only to Diagnostics.

## 4. Universal Diagnostics — required capabilities

Diagnostics should provide a coherent test-and-report workflow with these areas:

1. **Preflight:** identify available host capabilities, host/API/contract versions, test adapters and unavailable checks. Never infer that a test ran merely because it is supported in source.
2. **Test planning:** select only approved, non-destructive checks; declare required capabilities and expected duration/resource bounds.
3. **Test execution/orchestration:** run SDK/plugin self-tests and invoke host-provided PMS/host test adapters through the bounded standard interface. Support cancellation, timeouts and per-test isolation.
4. **Coverage:** manifest and package validity; compatibility; capability allow/deny/revoke; lifecycle transitions; install/enable/disable/remove; messaging/session limits; error handling; report generation; optional GitHub reporter integration.
5. **Evidence classification:** every check has one of PASS, FAIL, BLOCKED, NOT_RUN, NOT_SUPPORTED or NOT_EVALUATED, plus evidence source and execution status. Source compilation is not test execution; a simulated adapter is not a real host install; a plugin-authored claim is not host-verified evidence.
6. **Diagnosis:** group failures by subsystem, provide reproducible evidence and likely cause without inventing certainty.
7. **Recommendations:** produce ranked, actionable recommendations before a subsequent improvement cycle begins. Separate required fixes, reliability improvements and optional enhancements.
8. **Reporting:** create a versioned machine-readable JSON report and readable summary, with run ID, timestamp, app/host/plugin/SDK/contract versions, test inventory, outcomes, evidence references, failures, blocked reasons, recommendations and privacy/redaction metadata.
9. **Retest:** compare reports across versions/runs and show resolved, recurring and newly introduced failures.

Reports must never include secrets, access tokens, private keys, personal data, unrestricted filesystem paths, raw stack traces or arbitrary host logs. Use redaction, allowlisted fields, bounded lengths and explicit provenance.

## 5. GitHub report publication decision

**Include a GitHub reporting integration point in the foundation design, but implement the publisher as a host-side adapter, not plugin-owned networking.**

Recommended flow:
- Diagnostics creates a report request using the shared report schema.
- Host validates schema, run provenance, size, redaction and publication permission.
- Host stores/exports the report locally regardless of publication outcome.
- If the user has explicitly enabled GitHub reporting, the host publisher uses a narrowly scoped credential and an allowlisted destination.
- Prefer creating/updating a report artifact or issue comment on a configured repository/PR; do not permit arbitrary repo search, branch writes, commits or PR mutations by the plugin.
- Record publication status, destination, timestamp and returned URL in host-owned metadata. Do not return credentials to the plugin.
- Support preview/dry-run, explicit confirmation for first-time destination or any broader write, retries with idempotency, and clear failure reporting.

Device 2 should define the report schema, publisher interface contract, redaction rules, test doubles and conformance tests. Device 1 owns the real GitHub credential storage and publisher implementation.

## 6. Device 2 implementation sequence

### D2-0 — Recover and pin the contract
- Read the current contract handoff and immutable source snapshot.
- Record exact contract commit, schema/fixture hashes and SDK/API versions.
- Reconcile Device 1's latest PMS integration state and identify missing host adapter contracts.
- Treat the currently pinned 0.2.0-draft / Host API 1.1.0 candidate as a development target only. It is not production-authoritative until Device 1/user accepts the migration after review.
- Do not independently edit copied contract files or silently change the pin.

### D2-1 — Finalise the universal template specification
- Define manifest/package, SDK, lifecycle, capability, messaging/session, error, safe diagnostics, test harness, fixture and conformance interfaces.
- Define compatibility/versioning and template upgrade rules.
- Add an architecture decision record explaining why Diagnostics consumes the template rather than defining it.
- Add a minimal non-Diagnostics example to validate reusability.

### D2-2 — Implement and test the template
- Build the generator/starter, typed SDK surface, validation and conformance suite.
- Add positive and negative tests for all security boundaries.
- Ensure no fake installer/runtime is presented as production host functionality.
- Produce repeatable local verification and machine-readable results.

### D2-3 — Rebuild Universal Diagnostics on the template
- Refactor Diagnostics to use only the shared SDK and standard plugin conventions.
- Implement preflight, test catalogue, bounded orchestration interface, result model, diagnosis, ranked recommendations, report schema and comparison/retest workflow.
- Test all plugin-owned logic locally with deterministic fixtures and host adapter fakes.
- Label all fake/simulated/blocked host checks honestly.

### D2-4 — Define reporting and GitHub publisher contract
- Finalise report JSON schema, redaction/allowlist policy, evidence provenance and size limits.
- Define a host reporting API and host-side GitHub publisher interface.
- Add tests for denied publication, missing credentials, wrong destination, oversized/secret-bearing reports, duplicate/retry behaviour and GitHub outage.
- Do not add GitHub tokens, credentials or direct GitHub API calls to Diagnostics.

### D2-5 — Package and hand off for host integration
- Produce a test-only package only where the current tooling supports it; clearly mark placeholder signatures as untrusted and not host-installable.
- Supply package digest, source commit, contract pin, fixture hash, conformance report and known blockers.
- Provide Device 1 with the exact host adapter contract, test catalogue, report schema and integration checklist.
- Keep publisher and real host-install tests BLOCKED until Device 1 exposes the real host implementation.

## 7. Device 1 / Device 2 ownership split

**Device 2 owns:** universal template, plugin SDK, plugin-side lifecycle declarations, package tooling and validation, Diagnostics plugin, local test harness/fixtures, report schema, safe report request protocol, publisher interface contract, conformance evidence and handoff documentation.

**Device 1 owns:** Android SYNTAX host/PMS UI and policy, package admission and cryptographic verification, publisher trust, secure installation and rollback, host runtime/broker, actual capability enforcement, host test adapters, host-side report validation/storage, GitHub credential management and GitHub publication implementation.

Both devices coordinate on versioned contracts. Device 2 must not claim real installation, execution, capability enforcement or host test success until Device 1's real implementation has executed the corresponding tests.

## 8. Acceptance gates

Device 2 work is complete for handoff only when:
- A newly generated non-Diagnostics plugin and Universal Diagnostics both conform to the same template.
- The SDK and conformance suite cover all shared contract areas and meaningful negative cases.
- Diagnostics can run its plugin-owned tests, accurately classify host checks, produce a complete sanitised report and generate ranked recommendations.
- Report schema and host-mediated GitHub publisher contract are documented and tested with safe fakes.
- No secrets or direct GitHub authority are present in plugin code/package.
- CI evidence, exact commits, test totals and limitations are recorded and read back from GitHub.
- Device 1 receives a reproducible integration handoff.

This does **not** claim host end-to-end completion. The separate end-to-end gate requires Device 1's real PMS install/runtime/test adapters, real host execution of Diagnostics, host-verified report generation and (only if separately enabled) a successful host-mediated GitHub publication test.

## 9. Guardrails

- Work autonomously on routine implementation and sequencing inside this scope; interrupt only for genuine blockers or explicit approval gates.
- Preserve existing SDK/plugin work and use isolated branches/PRs.
- No production contract migration without explicit approval from the user and Device 1.
- No signing-key generation, publisher trust enrolment, real signing, credential handling, APK build/signing, merge, release, publication or deployment without the required explicit approval.
- No emulator testing. Device 1's physical-device acceptance remains owner-run after an approved APK is built and provided.
- Never combine source compilation, local simulated tests, CI-executed tests and physical-device evidence into one undifferentiated pass claim.

## 10. Immediate next actions for Device 2

1. Recover this repository's live branch/PR/CI state and the pinned contract handoff; do not assume this document's branch is still current.
2. Create or continue an isolated Device 2 implementation branch from the verified latest Device 2 work, preserving all existing work.
3. Audit the existing foundation SDK/template and Diagnostics candidate against Sections 3–5; produce a gap matrix with file paths and test evidence.
4. Implement the highest-priority shared template gaps first, then migrate Diagnostics to the template.
5. Add report schema, privacy/redaction and host-mediated GitHub publisher contract/tests.
6. Run the full Device 2 local/CI verification, repair failures, and record exact commit/test/artifact evidence.
7. Update the handoff to Device 1 with exact adapter requirements and explicit BLOCKED items.

**Do not start by adding more Diagnostics-only features. First make the universal foundation genuinely reusable; then make Diagnostics its first complete reference implementation.**


## 11. Shared cross-device milestone — first complete end-to-end plugin

**This is the next joint SYNTAX milestone for every relevant device.** The milestone is to demonstrate one minimal plugin, generated from the Universal Plugin Foundation Template, working through the real SYNTAX PMS end to end, with Universal Diagnostics exercising and reporting on the supported path.

### Milestone outcome

A minimal non-Diagnostics example plugin and Universal Diagnostics must both conform to the same reusable foundation. At least one minimal plugin must then complete the real host-controlled path:

**Package → validate → trust/admission decision → permission decision → install → lifecycle start → bounded messaging → diagnostics/test → sanitised report → stop → remove.**

The host remains authoritative for admission, trust, permissions, execution, evidence and publication. Use the non-Diagnostics plugin to prove that the template is genuinely reusable; use Diagnostics as the first full reference plugin and system-test orchestrator.

### Device ownership and deliverables

**Device 2 — foundation and plugin deliverables**
- Deliver the versioned universal template, SDK, package conventions, minimal non-Diagnostics example and conformance suite.
- Deliver Universal Diagnostics built on the same template.
- Deliver deterministic fixtures, fake-adapter tests, report schema, redaction rules, host reporting contract and publisher-interface tests.
- Supply a pinned, reproducible integration bundle: exact source commit, contract pin, package digest, fixture/schema hashes, CI run and test evidence, plus known limitations.
- Do not wait for Device 1 to finish the host before completing independent template, plugin and fake-adapter work.

**Device 1 — real host deliverables**
- Deliver real package admission/validation, trust decision, secure install/update/rollback/removal, runtime/lifecycle, capability enforcement, bounded messaging and host-owned test adapters.
- Deliver host report validation, redaction, local storage/export and the optional host-side GitHub publisher.
- Publish the exact accepted host contract and adapter semantics for Device 2 to consume. Keep unapproved contract candidates draft-only.

**Joint integration**
- Pin compatible contract versions and fixture hashes before each integration checkpoint.
- Connect Device 2's plugin and Diagnostics to Device 1's real host adapters without speculative shims.
- Run the vertical-slice path, capture host-verified evidence, repair failures, and rerun regressions.
- Keep host-unavailable checks explicitly BLOCKED; fake-adapter success must never be represented as real-host acceptance.

### Fast autonomous execution rules

1. Recover live repository, branch, PR, contract and CI state before every work session; read back the authoritative checklist and current head.
2. Select the shortest dependency-ready critical path. Work in parallel on independent tasks and never wait idly for the other device.
3. Build the smallest end-to-end vertical slice before broadening feature coverage. Add only what is required to make that slice secure, testable and reusable.
4. Keep changes small, isolated and continuously verified. Run focused tests after each change, then relevant full regression suites at integration checkpoints.
5. Maintain one shared milestone checklist with a named device owner, dependency, status and evidence reference for every acceptance item. Update it with verified results, not estimates.
6. When blocked, record the precise missing dependency and evidence, then continue all independent work. Do not invent contracts, fake host behaviour or silently change ownership.
7. Make routine technical, sequencing and repair decisions autonomously within the approved scope. Avoid routine questions and status interruptions; surface only genuine blockers or actions requiring explicit approval.
8. Preserve existing work and use isolated branches/PRs. Commit and push only within the authorised repository workflow, then verify the exact branch, commit, file contents and CI evidence by read-back.
9. Do not expand scope or polish unrelated features before the vertical slice works. Put optional ideas in a deferred list.
10. Never bypass security, explicit approval or release boundaries. This handoff does not authorise production contract migration, signing/trust enrolment, credential handling, APK build/signing, merge, release, publication or deployment.

### Shared milestone acceptance checklist

- [ ] Accepted, version-pinned host/plugin contracts and compatibility rules.
- [ ] Universal template generates a minimal non-Diagnostics plugin.
- [ ] Universal Diagnostics uses the same template and SDK.
- [ ] Template conformance and meaningful negative/security tests pass.
- [ ] Device 1 real package validation, trust/admission and deny-by-default permission checks pass.
- [ ] Real install, lifecycle, bounded messaging, stop and removal pass on the host.
- [ ] Diagnostics invokes host-owned test adapters and correctly distinguishes host evidence from simulated/local results.
- [ ] Sanitised report is validated and stored locally with provenance.
- [ ] Optional GitHub publishing is tested only through the host-side publisher and only when explicitly enabled.
- [ ] Relevant automated suites pass; exact CI runs, commits, artifacts and limitations are recorded.
- [ ] Approved APK is produced only after explicit build approval; physical-device acceptance remains a separate user-run gate.

**Milestone completion is not declared** until the real host vertical slice and the reusable-template checks are evidenced. Source compilation, simulated tests, CI-only plugin tests and physical-device acceptance remain separate evidence categories.


## 12. Master-plan supersession and latest Device 2 evidence — 27 December 2026

This handoff remains useful for its architecture, ownership split and shared end-to-end target. For current phase order, gates, dependencies and evidence governance, it is **supporting history** and is superseded by the controlling [SYNTAX PMS Master Plan and Source of Truth](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md), read at Device 1 plan commit `2201116c7d39984f50c73fb5fcf5e6bb1b815098`.

The current Device 2 work branch is `device-2/universal-plugin-foundation-2026-12-26`; latest verified source/test commit is `b6f4fda560176f5ba5dde5f5832de1f89a9f4d3c`. Exact-head CI [52031711831](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031711831) passed **98 tests, 0 failed**. Recent SDK hardening covers untrusted host error-message redaction, request-ID factory exceptions and malformed host response objects. PR #4 remains open, draft and unmerged.

The current [Device 1 ↔ Device 2 Contract Reconciliation Matrix](https://github.com/PeareMichael/Syntax-plugin-foundation/blob/device-2/universal-plugin-foundation-2026-12-26/docs/DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md) records the exact descriptor/schema/protocol/capability/package differences. Device 2 remains pinned to 0.2.0-draft / Host API 1.1.0; Device 1's production baseline remains 0.1.0-draft / API 1.0.0 pending owner acceptance. The newer diagnostics method/capability and stricter package-profile limits must not be silently treated as accepted by Device 1.

All original handoff boundaries remain in force: Device 2 local and fake-adapter tests do not prove host install/runtime; no plugin-held GitHub credentials; no contract migration, signing, trust enrolment, APK build/install, merge, external publication, deployment or release without the required explicit approval.


## 13. Latest SDK API input validation — 27 December 2026

The Device 2 SDK additionally validates the `presentPanel` input object before destructuring it. Null and undefined inputs now return a safe rejected `INVALID_PARAMS` promise; regression tests confirm there is no synchronous throw, transport dispatch or pending request. Tested source/test commit: `b8f53aa953c26c10e36617028c460097fee76862`; exact-head CI [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841) passed **99/99 tests**. The controlling PMS master plan and contract reconciliation matrix linked above remain in force. This does not unblock or claim real Device 1 host integration.
