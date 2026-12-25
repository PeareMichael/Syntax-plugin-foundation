# SYNTAX Plugin Foundation — Goal 1: Five-Cycle Improve & Test Plan

**Status:** Active first goal for Device 2  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Planning baseline:** 25 December 2026  
**Parent blueprint:** [Rapid MVP & Universal Framework Blueprint](PLUGIN_FOUNDATION_BLUEPRINT.md)  
**Contract baseline:** `syntax.plugin-host 0.2.0-draft`, source commit `293baa3555d3292b93427fbc203b01d3415c805f`

## Goal 1 — Build the universal plugin framework, then improve it through five evidence-led cycles

Deliver a small, reusable framework that lets developers create other SYNTAX plugins, validate them, package them reproducibly, and test them. The first practical target is a minimal plugin package that can be installed for testing through the SYNTAX host when Device 1's compatible test-install path is available.

Do not expand into a large plugin catalogue or marketplace before this goal is achieved. Keep the first implementation small and usable. Every cycle must produce test evidence and a concrete recommendation list for what should improve before the next version is tested.

## Required five-cycle loop

The work must complete **five distinct improve-and-test cycles**, in order. Each cycle follows the same mandatory sequence:

1. **Establish the version:** identify the exact source commit, framework version, contract pin and previous test evidence.
2. **Test the current version:** run the relevant fast, contract, package, starter-smoke and integration tests available at that stage. Record pass, fail, skipped and blocked separately.
3. **Diagnose:** inspect failures, flaky behaviour, confusing developer experience, missing diagnostics, compatibility gaps, performance/reproducibility issues and user-visible friction.
4. **Recommend before changing:** write a ranked, evidence-based list of improvements for the next version. For each recommendation record the observed evidence, user/developer impact, effort/risk, dependencies and proposed acceptance test.
5. **Select a bounded improvement set:** choose the highest-value safe improvements that fit the cycle. Keep the universal framework as the priority; avoid speculative features.
6. **Implement:** make the selected changes on a dedicated development branch. Preserve the immutable contract snapshot and keep plugin-specific code separate from shared framework APIs.
7. **Test the next version:** run the tests again, including regression tests and new tests for each change. Package a new immutable versioned artifact where packaging is available.
8. **Compare and record:** compare results against the previous version, publish the exact commit/artifact digest and test evidence, list remaining limitations, and carry forward recommendations to the next cycle.

A recommendation list must exist **before** implementation of the next version begins. Do not skip the recommendation stage even when the current version passes. A passing test is evidence, not a reason to stop improving.

## Five planned cycles

| Cycle | Starting point | Improvement focus | Required tested result |
|---|---|---|---|
| **Cycle 1 — Foundation quality** | First working universal skeleton / V0.1 | Remove setup friction; tighten project structure, manifest validation, error messages, starter template and fast tests. Recommendations must come from the first baseline test. | V0.2 candidate: create a minimal plugin, validate it, and pass starter/contract tests. |
| **Cycle 2 — Packaging reliability** | Tested V0.2 candidate | Improve deterministic packaging, package inspection, metadata checks, digest reporting, archive boundary/negative tests and reproducibility. | V0.3 candidate: repeatable create → validate → package → inspect flow with stable SHA-256 and regression evidence. |
| **Cycle 3 — First installable test plugin** | Tested V0.3 candidate | Close the host handoff gaps; improve the minimal example, compatibility checks, install/test instructions, lifecycle visibility and failure reporting. | V0.4 candidate: install, start, interact with, diagnose, stop and remove the exact test plugin on a SYNTAX host, **if Device 1's test-install path is ready**. |
| **Cycle 4 — Diagnostics and reusable SDK** | Tested V0.4 candidate | Improve structured logs, stable error codes, redaction, status/health reporting, SDK ergonomics, API boundaries and a second distinct example. | V0.5 candidate: actionable diagnostics and at least two examples using the same reusable framework; regression tests pass. |
| **Cycle 5 — Compatibility and hardening** | Tested V0.5 candidate | Address evidence-backed compatibility issues, improve cross-repository automation, documentation, failure recovery, repeatability and onboarding. | V0.6 Goal 1 candidate: reproducible framework/package workflow, complete five-cycle evidence, compatibility matrix and handoff report. |

Version labels are planning targets, not claims that these versions already exist. If repository inspection shows a different starting point, preserve the five-cycle sequence and map the labels to the actual version history rather than skipping work or misrepresenting versions.

## Recommendation quality rules

Recommendations must be specific and testable. Rank them using:

- **Severity:** correctness, data integrity, compatibility or test-blocking issues first.
- **Developer impact:** how much easier or more reliable plugin creation becomes.
- **Reusability:** improvements that benefit many plugins outrank one-off plugin features.
- **Evidence:** reproducible test failures, observed friction, diagnostics or measured results outrank assumptions.
- **Cost and risk:** prefer small changes with clear acceptance criteria; defer broad rewrites.
- **Dependencies:** explicitly identify work owned by Device 1 or the accepted host contract.

For each recommendation use this record:

| Field | Required content |
|---|---|
| ID / title | Stable short identifier and clear improvement |
| Evidence | Test, log, code path or observed friction supporting it |
| Impact | What improves for plugin authors, testers or host compatibility |
| Priority | Critical / High / Medium / Low |
| Effort | Small / Medium / Large, with assumptions |
| Owner | Device 2, Device 1 or shared |
| Dependency | Exact dependency or “none known” |
| Acceptance test | Observable pass condition |
| Decision | Do now / defer / reject, with brief reason |

Do not add features merely to increase version numbers. If no defects are found, recommend measured improvements such as stronger negative tests, clearer diagnostics, better onboarding, more deterministic outputs or broader reusable examples.

## Minimum test gate for every cycle

- Existing pinned contract/schema/fixture tests remain green.
- Unit and protocol tests relevant to changed code pass.
- Manifest and package positive, negative and boundary tests pass.
- Starter create/validate/package/inspect smoke test passes where those tools exist.
- Regression tests for previously fixed defects pass.
- Diagnostics are checked for actionable messages and secret redaction.
- Reproducibility is checked for package-producing cycles.
- Test output names the exact commit, contract pin and artifact digest.
- Failures, skips and unavailable host tests are reported honestly; no simulated test is described as a real host install.

## First installable test requirement and Device 1 dependency

The target test plugin must be installable for testing, not merely compile or package successfully. The desired host test is:

1. Select/transfer the exact versioned package through the designated SYNTAX test-install path.
2. Host revalidates the package and compatibility.
3. Tester sees plugin identity/version and requested capabilities.
4. Tester explicitly confirms the test installation.
5. Host starts it in the supported host-controlled environment.
6. Tester exercises one simple interaction and inspects status/logs.
7. Tester stops and removes it.
8. Record host version/build, environment, exact package SHA-256 and outcomes.

Device 2 owns the framework, sample, package and plugin-side evidence. Device 1 owns the host test-install path, admission, runtime and lifecycle. If that host path is unavailable, mark the real-install test **BLOCKED — Device 1 dependency** and continue local/simulator tests clearly labelled as such. Do not claim the installable-for-testing acceptance criterion is complete until the real host test passes.

## Branch, contract and approval boundaries

- Work on dedicated Device 2 development branches; do not write directly to `main`.
- Preserve the immutable `contract/0.2.0-draft-snapshot` branch and its copied schemas/fixtures.
- Use the exact accepted contract pin. Contract changes must be proposed to Device 1 and require explicit compatibility review and a new pin.
- Do not merge to `main` or another shared/protected branch without explicit approval.
- Do not perform gated APK builds, Android/emulator/physical installation, production signing, publisher enrolment, public release, deployment or irreversible external actions without explicit approval.
- The user has already created secrets. Do not ask for them to be recreated or exposed; never include secrets in source, logs or diagnostic bundles.

## Completion criteria for Goal 1

Goal 1 is complete only when:

- [ ] A universal framework exists and is usable to create more than one plugin.
- [ ] The framework supports the validated create → package → inspect workflow.
- [ ] A versioned plugin package is installable for testing through the SYNTAX host, with the full lifecycle test evidenced; or the exact Device 1 blocker is explicitly recorded and Goal 1 remains incomplete.
- [ ] Early diagnostics and meaningful positive, negative, boundary and regression tests are in place.
- [ ] All five improve-and-test cycles are complete, each with recommendations written before the next version's implementation.
- [ ] Each cycle has exact commit/version, test results, artifact digest where applicable, comparison and carry-forward recommendations.
- [ ] A compatibility matrix and concise handoff report identify remaining limitations and the next goal.

**Operating rule:** repeat the test → diagnose → recommend → improve → retest → record loop five times. Do not silently skip a cycle, and do not mark Goal 1 complete solely because five version numbers or five CI runs exist.


## Automated operating rules

The user delegates routine technical, product, architecture, sequencing and implementation decisions for Goal 1. The Device 2 workflow should therefore proceed autonomously without asking the user to choose between ordinary engineering alternatives.

1. **Keep versions small and usable.** Deliver the smallest coherent improvement that can be exercised. Avoid accumulating unfinished features or broad rewrites.
2. **Test continuously.** Run the fastest relevant checks during implementation, then the full applicable cycle gate before declaring a version tested. Add regression coverage when fixing a defect.
3. **Prioritise evidence-backed problems.** Fix correctness, reliability, reproducibility, compatibility and developer-blocking issues before optional features. Do not add features just to make a version appear larger.
4. **Keep both devices moving independently.** Device 2 continues plugin-side work against the pinned contract while Device 1 develops the host. Track cross-device dependencies explicitly, prepare compatible handoff artifacts, and never overwrite Device 1-owned work or change the immutable contract snapshot.
5. **Require evidence before progression.** A cycle cannot be closed without its test results, ranked recommendations, implemented changes, next-version test results, comparison and exact provenance. Clearly label blocked, skipped, simulated and real-host tests.

### Decision automation and user interruptions

- Automatically make and record routine technical, design, architecture, prioritisation, sequencing, test-selection and implementation decisions within Goal 1's approved scope.
- When multiple safe approaches are available, choose the simplest reliable and reversible option that best serves the universal framework; record the rationale and alternatives briefly.
- Automatically refine cycle recommendations using test evidence and carry-forward results. Do not ask the user to approve ordinary improvements or repeat known preferences.
- Continue independent work when a dependency owned by Device 1 is unavailable; document the blocker, use clearly labelled local/contract/simulator tests where useful, and revisit the integration test when the host path becomes available.
- Interrupt the user only when essential information is genuinely missing, a real blocker cannot be resolved within the approved scope, or an action reaches an explicit approval boundary.
- **Explicit approval remains required** before merging to `main` or another shared/protected branch, production signing or key creation, publisher enrolment, public release/publishing/deployment, APK builds, Android/emulator/physical-device installation or testing, spending/paid commitments, credential/security-sensitive access, or irreversible/external actions.
- Never expose or recreate existing secrets. Never claim a test, build, installation, release or saved change succeeded without verifiable evidence.
- The user does not need to provide routine direction while this plan is being executed. The assistant is responsible for making ordinary decisions, recording them, and reporting only meaningful progress, evidence, blockers and approval requests.

**Default mode:** autonomous execution within the approved Goal 1 scope; no routine decision prompts; preserve all explicit approval gates.
