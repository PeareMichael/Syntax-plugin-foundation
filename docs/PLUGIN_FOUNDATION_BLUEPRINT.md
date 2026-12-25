# SYNTAX Plugin Foundation — Rapid MVP & Universal Framework Blueprint

**Status:** Revised priority blueprint for Device 2  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Planning baseline:** 25 December 2026  
**Accepted contract:** `syntax.plugin-host 0.2.0-draft`  
**Primary objective:** Deliver the smallest useful, installable-for-testing universal plugin framework quickly, then improve it through frequent measured versions.

> This is a staged delivery plan, not a statement that these features already exist. The pinned host contract remains authoritative. Record contract gaps for Device 1; do not invent host behaviour or alter the immutable snapshot.

## 1. Priority decision

**The first priority is a reusable framework for creating other SYNTAX plugins.** It is not a large collection of built-in plugins, a polished marketplace, or a complete production platform before the first test.

The first working version must demonstrate one complete vertical slice:

1. A developer creates a plugin from the universal starter template.
2. The developer implements a tiny plugin using the framework's stable starter API.
3. The framework validates the manifest and plugin structure.
4. The tool packages it into the accepted `syntax-plugin-zip/1` format.
5. The package is transferred to a SYNTAX host test-install path.
6. The host installs it as a test plugin, starts it in the host-controlled environment, and exposes basic status/diagnostics.
7. The tester can exercise it, inspect useful logs/errors, stop it and remove it.
8. The same workflow can be repeated after a change, producing a versioned test artifact and compatibility report.

This vertical slice should be delivered before broad feature work. Add capabilities when a real example, test, host requirement or developer need justifies them.

### What “universal framework” means

The framework should provide reusable common foundations so future plugins do not each have to reinvent:
- Project structure, manifest conventions and version metadata.
- Contract-aligned SDK interfaces and typed protocol models.
- Input/output validation and consistent error handling.
- Capability request declarations (requests are not grants).
- Logging, diagnostics and test helpers.
- Build, validate, package, inspect and local test workflows.
- Example templates, documentation and compatibility checks.

Keep the contract-facing core small and stable. Allow plugin-specific features to live in separate modules/adapters so adding one plugin type does not force every plugin to depend on it. Keep the protocol and package format language-neutral; provide SDK bindings/adapters only for runtimes explicitly supported by the host. Do not assume a runtime language or host API that the accepted contract does not define.

## 2. Ownership and installability boundary

- **Device 1 — `PeareMichael/Syntax`:** Android app/browser, host plugin subsystem, test-install/import path, plugin discovery/admission, user-facing install confirmation, trust and permissions, runtime/sandbox, execution lifecycle, host diagnostics surface, stop/remove authority and production update behaviour.
- **Device 2 — this repository:** universal plugin framework, SDK models/helpers, starter template, example plugin source, manifest/package tooling, test and diagnostic libraries, developer workflow, package artifacts and compatibility evidence.

Device 2 must make the plugin package and developer toolchain installable/usable for testing. **Actual installation and execution inside SYNTAX requires Device 1 to provide a compatible host test-install path.** Do not claim that a package is host-installable until that exact host path has been exercised and recorded.

If the host test-install path is not ready, Device 2 should still deliver a repeatable local package/inspection workflow and a clearly labelled simulator/contract test. That is useful progress, but it is not equivalent to installation on SYNTAX.

## 3. Intended startup and use flow

### A. Host startup — Device 1

1. SYNTAX starts its browser and host services.
2. The plugin subsystem initialises under host control and reports readiness/diagnostic state.
3. The host checks its configured test/installed plugin locations and discovers candidate packages without executing them.
4. The host validates candidates and presents their state to the user/tester.
5. Nothing is trusted or run solely because a file exists.

### B. Create and prepare — Device 2

1. Developer runs the framework's create command or copies the starter template.
2. Developer fills in contract-supported identity, version, entry point, compatibility and capability-request fields.
3. Developer implements plugin-specific behaviour using the common SDK surface.
4. Local checks validate manifest, project structure, protocol types and required files.
5. The packager creates a deterministic `syntax-plugin-zip/1` artifact and digest.
6. The inspector prints package contents, metadata, compatibility and validation results.

### C. Test installation and execution — shared

1. Tester transfers/selects the exact versioned artifact in SYNTAX's test-install path.
2. Device 1 host validates the package and compatibility again; Device 2 validation is not a substitute for host validation.
3. Host shows the plugin identity/version and requested capabilities; grants remain explicit and default-deny.
4. Tester confirms installation in the host UI/test flow.
5. Host starts the plugin only inside the host-controlled supported runtime and grants only approved capabilities.
6. Tester runs the sample interaction and observes plugin status, structured logs and errors.
7. Tester stops and removes the plugin using host controls.
8. Both devices record exact commits, artifact digest, test run, host version and outcome.

### D. Iterate

Each short cycle should be: change one small slice → run fast checks → package → install/test when host path is available → inspect diagnostics → fix → record evidence → produce the next version. Keep artifacts immutable and versioned; never overwrite a previously tested package.

### E. Trust and production

Test installation is not publisher trust or production distribution. Signing, publisher enrolment, public release, production update policy and broad security certification are separate later decisions and approval gates. A requested capability is never an automatic grant.

## 4. Early diagnostics and tests — build these in from the start

Diagnostics are part of the first usable framework, not a late polish phase. Keep them small, consistent and actionable.

### 4.1 Minimum diagnostics in the first vertical slice

- **One structured log format:** timestamp, severity, plugin ID/version, lifecycle phase, event/error code, correlation/request ID and concise message.
- **Lifecycle events:** discovered, validated, install requested, installed, start requested, started, stop requested, stopped, failed and removed—only where the host actually supports them.
- **Actionable validation output:** file/field location, stable error code, what failed and a practical correction hint.
- **Health/status summary:** package identity, compatibility result, current host-reported state and last failure. Clearly distinguish host-reported facts from local tool results.
- **Timing:** duration for validation, package creation, host admission and startup where measurable.
- **Diagnostic bundle:** relevant manifest summary, tool/SDK/host versions, contract pin, test results and redacted logs. Never include secrets, credentials or private user data.
- **Reproducibility:** exact source commit, package version, SHA-256 digest and commands used.

### 4.2 Test layers and when to add them

| Test layer | Start | Minimum checks |
|---|---|---|
| Fast unit tests | PF-0 / first code | Manifest parsing, model validation, error mapping, protocol encode/decode and utility functions. |
| Contract tests | Already present; preserve | Existing schema, semantic, Ajv, JCS, ZIP/reference and fixture checks remain green against the exact pinned snapshot. |
| Package tests | First packager slice | Deterministic output, required files, metadata, safe paths, duplicate entries, invalid archive, corrupt/truncated archive and size/boundary handling. |
| Starter smoke test | First template | Create sample → validate → package → inspect → verify expected metadata and digest. |
| Protocol tests | First SDK slice | Valid round trips, missing/unknown fields, malformed messages, invalid types, boundary values and unsupported versions. |
| Diagnostic tests | First diagnostics slice | Stable error codes, useful location/hints, correlation IDs, lifecycle ordering and secret redaction. |
| Host simulator tests | When minimal harness exists | Admission outcomes, start/stop/error transitions and message exchange. Label these simulated; they do not prove Android isolation. |
| Real host install test | As soon as Device 1 path exists | Install exact artifact, launch sample, interact, collect logs, stop and uninstall on the actual supported SYNTAX test environment. |
| Regression suite | Every version | Re-run all prior passing checks and retain results by commit/artifact digest. |

### 4.3 Essential negative and failure scenarios

Test these early, with safe expected outcomes:
- Missing, malformed or unsupported manifest fields.
- Invalid plugin identity/version/entry point.
- Unsupported host API or protocol version.
- Requested but unrecognised capabilities; no implicit grant.
- Missing entry point or required package file.
- Corrupt, truncated, duplicate-entry or path-traversal archive.
- Oversized input and boundary-length values.
- Invalid message, unexpected message type, malformed payload and unknown protocol version.
- Plugin startup exception, timeout or early exit where the harness can simulate it.
- Stop during startup, repeated start/stop, and cleanup after failure.
- Host unavailable, incompatible host, denied install and interrupted transfer.
- Diagnostic output containing seeded fake secrets; verify they are redacted.

Do not build a heavyweight fuzzing/security programme before the first working version. Start with deterministic negative/boundary cases and small property/fuzz tests for parsers and archive handling as soon as those components exist.

## 5. Rapid, testable release roadmap

Use short milestones and release a testable artifact at the end of each useful slice. Estimates are focused working-time ranges, not calendar promises. Re-estimate after inspecting the actual repository and host readiness.

| Milestone | Deliverable and test point | Exit evidence | Estimate |
|---|---|---|---:|
| **PF-0 — Baseline & fast feedback** | Inventory repo/toolchain/CI; preserve contract snapshot; establish SDK branch; identify quickest build/test loop and host test-install dependency. | Baseline report, exact pins, baseline tests and repeatable commands. | 0.5–1 day |
| **PF-1 — Universal skeleton (V0.1)** | Minimal framework core, project template, manifest model/validator, one tiny example, basic CLI/tasks to create/validate. | Starter smoke test passes; developer can create and validate an empty/minimal plugin. Tag/version a development snapshot. | 1–2 days |
| **PF-2 — First package (V0.2)** | Deterministic ZIP packager, inspector, SHA-256 output, clear validation errors and package diagnostics. | Create → validate → package → inspect workflow passes; repeat build is byte-identical; negative archive tests pass. | 1–3 days |
| **PF-3 — First installable test plugin (V0.3)** | Minimal runnable example and host handoff; Device 1 supplies/implements the test-install path; add install/start/stop/remove smoke procedure. | Exact package installs, starts, performs one simple interaction, reports status/logs, stops and uninstalls on SYNTAX test host. If host path is not ready, report blocked dependency and retain simulator-only evidence—do not call it host-installable. | 2–4 days plus Device 1 dependency |
| **PF-4 — Diagnostics & developer loop (V0.4)** | Structured logs, stable error codes, lifecycle events, health/status summary, redacted diagnostic bundle and quick regression command. | Inject known failures and verify actionable diagnostics, event ordering and redaction; repeat a full test cycle. | 1–3 days |
| **PF-5 — Reusable framework expansion (V0.5)** | Stabilise shared SDK APIs, add a second materially different example, modular extension points and compatibility guidance. | Both examples use the same framework; plugin-specific code remains separate; API/contract compatibility tests pass. | 2–4 days |
| **PF-6 — Compatibility automation (V0.6)** | Device 1 JVM host consumer/simulator and cross-repository artifact/metadata gate. | Paired test against exact host and Device 2 commits, fixture digest and artifact SHA; reports reproducible pass/fail. | 2–5 days, dependent on Device 1 |
| **PF-7 — Foundation candidate (V0.7)** | Documentation, version policy, known limitations, reproducible release candidate and handoff. | New developer can create, validate, package and test a plugin; CI and host evidence are linked to exact versions. Not public release approval. | 1–2 days |

**First target:** V0.1–V0.2 should be pursued as quickly as practical, ideally within the first 2–6 focused working days. **The key early proof is V0.3**, a real installable test plugin, whose timing depends on Device 1's host test-install capability. Do not wait for V0.7 to start testing; every milestone should produce something usable.

## 6. First framework architecture

Keep the initial architecture deliberately small and separable:

1. **Contract core:** pinned manifest/protocol/package definitions and typed models. No local fork of the contract.
2. **Framework SDK:** minimal stable interfaces and helpers shared by plugins.
3. **Developer tooling:** create, validate, package, inspect and diagnostics commands/tasks.
4. **Plugin template/examples:** a minimal no-frills sample and one test plugin that exercises the host bridge.
5. **Test kit:** fixtures, test helpers, fake host/contract harness where useful, and repeatable smoke/regression checks.
6. **Host adapter boundary:** a narrow integration layer for the actual host-supported runtime/API. Do not bind the whole framework to unconfirmed runtime assumptions.
7. **Diagnostics:** common event/error model and redacted report format.

Avoid implementing plugin marketplace, remote catalogue, automatic updates, complex permissions UI, multiple language runtimes, extensive built-in plugin features or production publisher infrastructure before the first installable test plugin works. Record these as later candidates and add them only when justified.

## 7. Exact baseline and compatibility rules

The current accepted baseline remains:

- Host repository: `PeareMichael/Syntax`
- Accepted source commit: `293baa3555d3292b93427fbc203b01d3415c805f`
- Contract: `syntax.plugin-host 0.2.0-draft`
- Protocol: `syntax.plugin/1`
- Manifest schema: v1 (JSON Schema Draft 2020-12)
- Package format: `syntax-plugin-zip/1`
- Host API: `1.1.0`
- Capability catalogue: `1.1.0-draft`
- Fixture set: `syntax.plugin-contract 0.2.0-draft`

The snapshot branch `contract/0.2.0-draft-snapshot` is immutable. Work on a separate development branch. Contract changes must be proposed to Device 1 and adopted only after explicit compatibility review and a new exact pin.

Every testable version must record:
- Milestone/version and source repository, branch and commit.
- Exact contract source commit/version and fixture-set version/blob SHA.
- Toolchain and SDK version.
- Test commands/workflow run IDs and pass/fail summary.
- Package filename/version, SHA-256 and reproducibility result.
- Host app/build/version and test environment for real install tests.
- Install/start/interaction/stop/uninstall result, where actually tested.
- Diagnostics bundle or relevant redacted logs.
- Known limitations, blockers, owner and next action.

Never use floating `latest` for compatibility claims.

## 8. Working cadence and decision rules

- Work in small vertical slices, not long feature branches that defer integration.
- Run fast unit/contract checks on every change; run the starter smoke test whenever the framework or package path changes.
- Produce a testable development version at each milestone, even if it is rough.
- Keep a simple compatibility matrix: framework version × contract pin × host version × test result.
- Add a feature only when it supports the universal framework, fixes a demonstrated failure, or is needed by a real plugin/host integration.
- Prefer one supported runtime and a clean adapter boundary over premature multi-runtime support.
- Record unknowns as questions for Device 1; do not fill gaps by assumption.
- Update estimates from actual elapsed work and blockers; these are planning ranges, not commitments.

## 9. Boundaries and approvals

This blueprint supports ordinary reversible development on a separate feature branch and development/test artifacts. It does not itself authorise:
- Editing the immutable contract snapshot or silently changing the accepted contract.
- Merging to `main` or another shared/protected branch.
- Creating signing keys, signing production packages or enrolling trusted publishers.
- Public release, external distribution, production deployment or production update activation.
- APK build, Android installation, emulator/device testing or other gated host actions without the required explicit approval.
- Claiming production sandbox isolation, publisher trust or security certification based on SDK/simulator tests.

The user has already created secrets; do not ask them to recreate or expose them. Keep secrets out of source, logs and diagnostic bundles.

For installable testing, Device 2 should prepare the unsigned/untrusted development package and its evidence. Device 1 must provide the approved host test-install route; any gated APK build or physical installation still requires explicit approval. Test installation must be clearly labelled and must not silently grant capabilities.

## 10. Definition of the first successful version

The first meaningful success is not a huge feature set. It is this demonstrated loop:

- A developer can scaffold a plugin from the universal template.
- The developer can add a tiny behaviour using the shared SDK.
- The framework validates it and explains failures.
- The packager produces a deterministic, inspectable, versioned package.
- The package can be installed through SYNTAX's designated test route once Device 1 provides it.
- The plugin can be started, exercised, diagnosed, stopped and removed in that test environment.
- The same tests can be repeated after a change and compared with the previous version.
- Exact commits, contract pins, artifact digest and test evidence are recorded.

That is the foundation to build on. Broader APIs and plugin features should grow from real use of this loop, not delay it.
