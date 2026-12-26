# SYNTAX Plugin Foundation + Universal Diagnostics — Master Action Plan

**Prepared:** 26 December 2026  
**Device 2 repository:** `PeareMichael/Syntax-plugin-foundation`  
**Device 2 planning branch:** `planning/universal-diagnostics-device2-continuation-2026-12-26`  
**Device 1 repository:** `PeareMichael/Syntax`  
**Device 1 PMS integration branch:** `integration/pms-diagnostics-e2e-2026-12-26`

## Mission

Create one reusable, secure foundation for **all future SYNTAX plugins**, with Universal Diagnostics as its first reference implementation and the built-in tool used to test SYNTAX/PMS itself. Diagnostics must run approved tests, produce a truthful structured report, and optionally publish a sanitised report to GitHub through a separate host-owned connector.

This is two coordinated workstreams: Device 2 builds the plugin authoring foundation and Diagnostics plugin; Device 1 builds the Android PMS host, test provider, runtime and reporting services. Neither device may claim the other's work is complete.

## Target architecture

1. **Universal Plugin Foundation (Device 2):** versioned manifest, SDK, lifecycle, capability declarations, bounded messaging, safe diagnostics interface, standard test harness, package structure and conformance suite. Every future plugin starts here.
2. **PMS and Host Runtime (Device 1):** validates and admits packages, authenticates publishers, obtains explicit permission consent, runs plugins in isolation, enforces capabilities per operation, handles lifecycle and exposes narrow host services.
3. **Universal Diagnostics (Device 2 plugin):** reference plugin built using the foundation; runs its own safe checks and orchestrates approved host diagnostic suites.
4. **Diagnostics Test Provider (Device 1 host service):** runs allowlisted system probes through host-owned adapters. No arbitrary host internals are exposed to plugin code.
5. **Canonical Report Service (Device 1 host service):** validates outcomes, adds verified host metadata, sanitises, stores and presents the report. Plugin receives only opaque report ID/acknowledgement.
6. **Optional GitHub Reporting Connector (Device 1 host service):** separately connected and explicitly authorised; publishes a sanitised Check Run summary first. Full report-file upload is a later, separately gated capability.

## Phase A — Freeze and map existing work

- [ ] Read back Device 1 and Device 2 branches, PRs, contract pins and current CI evidence.
- [ ] Preserve the current Device 1 PMS metadata/UI implementation and Device 2 SDK/contract/package tooling.
- [ ] Mark simulated/local tests, host tests, CI tests and physical-device acceptance as separate evidence classes.
- [ ] Resolve the production contract version through explicit owner acceptance before changing production host API pins.

**Exit:** verified baseline and dependency map; no duplicated implementation or branch overwrite.

## Phase B — Build the reusable plugin foundation (Device 2)

- [ ] Specify versioned manifest and package conventions.
- [ ] Freeze common SDK lifecycle and host-client interfaces.
- [ ] Specify deny-by-default capability declarations and permission response semantics.
- [ ] Specify request IDs, bounded execution, timeout, cancellation, session closure and safe error mapping.
- [ ] Define common diagnostic descriptor, self-check and case-result schemas.
- [ ] Build shared local/mock host test harness, contract fixtures and adversarial conformance suite.
- [ ] Build a minimal reference plugin from the template.
- [ ] Prove the reference plugin passes foundation conformance tests.
- [ ] Version and document the foundation so every subsequent plugin can use it.

**Exit:** a new plugin can be scaffolded from the template and pass the same manifest, SDK, lifecycle, permission, privacy, diagnostics and package checks.

## Phase C — Build Universal Diagnostics on the foundation (Device 2)

- [ ] Refactor/complete the current candidate to conform to the shared template.
- [ ] Implement plugin-local self-checks.
- [ ] Define selectable test profiles and suites covering PMS, package admission, trust, permissions, lifecycle/runtime, report privacy and browser/updater regression.
- [ ] Define the proposed host test-provider request/response contract. Keep it a proposal until Device 1 reviews and owner accepts it.
- [ ] Add explicit PASS / FAIL / BLOCKED / NOT RUN case outcomes, bounded duration/resource limits and opaque evidence references.
- [ ] Add tests for permission denial/revocation, malformed results, oversized responses, duplicate/late responses, timeout, cancellation and closed sessions.
- [ ] Keep fake-host tests visibly labelled local/simulated.
- [ ] Produce deterministic unsigned test-only packages and compatibility evidence; do not sign or enrol publisher identities without approval.

**Exit:** Device 2 candidate is template-conformant, locally tested and ready for a compatible real host—not yet host-installed or host-executed.

## Phase D — Complete PMS host foundation (Device 1)

- [ ] Finalise accepted production contract and host API mapping.
- [ ] Complete secure package admission: archive bounds/path checks, manifest validation, actual digest verification and hostile package rejection.
- [ ] Implement publisher signature verification and host-owned trust/revocation, with explicit user consent.
- [ ] Implement atomic staging, activation, update/rollback and removal.
- [ ] Wire the reviewed isolated runtime and host broker; enforce capability checks on every operation.
- [ ] Connect PMS UI actions to actual package/runtime state.
- [ ] Implement host-owned Diagnostics Test Provider using allowlisted read-only probes first.
- [ ] Implement canonical report validation, sanitisation, storage and presentation.
- [ ] Keep browser app updater independent and regression-tested.

**Exit:** host can securely install and run a conformant test plugin, execute approved probes and produce a host-owned report.

## Phase E — GitHub reporting (Device 1)

- [ ] Default reports remain local and visible in SYNTAX; no automatic upload.
- [ ] Define explicit GitHub connection, repository selection and commit/PR context validation.
- [ ] Implement a separate host-side connector; never give plugin code GitHub tokens or direct repository access.
- [ ] First increment: opt-in sanitised GitHub Check Run summary with PASS / FAIL / BLOCKED counts, tested commit and safe report reference.
- [ ] Later optional increment: full sanitised JSON report in a dedicated diagnostics report path/branch, only after separate approval of least-privilege permissions, allowlisting, redaction, retention, audit and per-export confirmation.
- [ ] Ensure export failure never changes test outcomes or automatically reruns tests.

## Phase F — First real end-to-end validation

- [ ] Pin exact accepted foundation and host contract versions.
- [ ] Build a correctly trusted development test package only through the approved signing/trust process.
- [ ] Install Universal Diagnostics through PMS.
- [ ] Run the selected approved test profile through the real host provider.
- [ ] Verify real host results and PASS / FAIL / BLOCKED / NOT RUN semantics.
- [ ] Verify canonical report privacy, local storage and presentation.
- [ ] Verify optional GitHub Check Run export only after the user connects and explicitly authorises it.
- [ ] Exercise denial, revocation, timeout, cancellation, failed install/update, rollback and uninstall.
- [ ] Record exact commits, package digests, CI runs, test evidence and limitations.

## Phase G — Future plugin adoption

- [ ] Make the versioned foundation template the required starting point for every new SYNTAX plugin.
- [ ] Require foundation conformance tests in each plugin's CI.
- [ ] Allow plugins to contribute optional safe self-check descriptors through the shared diagnostics schema.
- [ ] Keep plugin-specific permissions and capabilities explicit and minimal.
- [ ] Add compatibility/migration policy for foundation and host API versions.
- [ ] Validate at least one additional sample plugin from the template before declaring the foundation stable.

## GitHub report design decision

**The plugin must not upload directly to GitHub.** Universal Diagnostics sends structured outcomes to the SYNTAX host. The host validates and creates the canonical report. GitHub export, if enabled, is performed by the separate host-side connector using a user-authorised, least-privilege connection. Default is local-only. The initial GitHub integration should be a Check Run summary, not an automatic commit of raw report files into source branches.

## Security and approval boundaries

- No direct GitHub credentials, unrestricted network, shell, arbitrary filesystem or browser-private-data access in plugins.
- No silent publisher trust, signing-key generation/enrolment, or unsigned-package installation.
- No merge, APK build/signing, publication, release, deployment or physical-device operation without applicable explicit approval.
- No emulator testing. User performs their own physical-device acceptance after an approved APK build.
- Do not count fake-host tests, source compilation or package smoke tests as real host/device acceptance.
- Keep Device 1 and Device 2 repositories, branches, ownership and evidence separate.

## Current starting point and honest status

- Device 1 has a PMS metadata/UI foundation and successful no-emulator CI evidence, but not a production installer/runtime or host diagnostics provider.
- Device 2 has a plugin SDK/contract and Universal Diagnostics request-client candidate with local/simulated tests, but not a real host integration or finished universal plugin template.
- The production contract migration and proposed diagnostics test-provider operation require review and owner acceptance.
- GitHub reporting connector does not yet exist.
- No real Universal Diagnostics installation, system test run or canonical host report has been demonstrated.

## Definition of overall completion

The reusable plugin foundation is complete when a new sample plugin can be created from it and passes the shared conformance suite. The first complete SYNTAX diagnostics milestone is complete only when that template-based Universal Diagnostics plugin is installed by PMS, executes real approved host tests, produces a sanitised host-owned report, and—only if explicitly connected and authorised—publishes the approved summary to GitHub. Future plugins then inherit the same foundation and diagnostic conventions.
