# SYNTAX Universal Plugin Foundation Template — Baseline
**Baseline date:** 27 December 2026  
**Owning device:** Device 2  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Working branch:** `device-2/diagnostics-test-prep`  
**Status:** TEMPLATE COMPLETE — DEVICE 2 WORKSTREAM STILL ACTIVE

## 1. Baseline decision

The Universal Plugin Foundation Template is the completed, reusable standard foundation for all future SYNTAX plugins. It is not a Diagnostics-only template and must remain generic, reusable and independent of any one plugin.

Universal Diagnostics is the first reference plugin built on this foundation. It demonstrates the template's use; it does not define or restrict the template's scope.

**Important correction:** completion of the template does not mean Device 2's overall workstream is finished. Device 2 remains an active development workstream. The previous maintenance-only direction is superseded by the parallel completion plan:
[SYNTAX Parallel Device Completion & Joint Integration Plan](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/SYNTAX_PARALLEL_DEVICE_COMPLETION_AND_INTEGRATION_PLAN_2026-12-27.md).

## 2. Included foundation capabilities

The reusable template establishes the shared conventions and mechanisms for:

- Manifest and package conventions.
- Plugin SDK and public interfaces.
- Plugin lifecycle semantics.
- Deny-by-default capability declaration model.
- Bounded host/plugin messaging, sessions and error semantics.
- Safe diagnostics hooks and structured result conventions.
- Test harness, fixtures and reusable validation tooling.
- Plugin conformance and regression tests.

## 3. Reference implementation

Universal Diagnostics is the first reference plugin built using the Universal Plugin Foundation Template. It serves as a concrete example and system-test candidate. Future plugins should build from the same generic template rather than introducing separate, incompatible foundations.

## 4. Completion boundary

The following are considered complete for the template's local foundation baseline:

- Reusable universal template and conventions.
- Core SDK and plugin-side framework foundation.
- Foundation tooling, fixtures and local conformance/regression baseline.
- Universal Diagnostics reference implementation exists at the plugin-side level.

Recorded exact SDK test checkpoint: commit `b8f53aa953c26c10e36617028c460097fee76862`, GitHub Actions run [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841), with **99 tests passed, 0 failed**. This evidence applies to that exact tested commit; it must not be represented as a test result for a later commit unless rerun.

This baseline does not pre-judge whether every Device 2 Goal 1 cycle, host handoff, compatibility or integration criterion is complete. Those remaining deliverables are tracked in the parallel completion plan.

## 5. Explicitly not included in template completion

The template baseline does not claim that cross-device production qualification is complete. The following remain pending and are owned by or dependent on Device 1 and the joint workstream:

- Production contract acceptance and immutable compatible host handoff.
- Real publisher trust evaluation and approved package signing.
- Host-side package admission and installation.
- Actual Android host lifecycle and runtime compatibility.
- Host-enforced capability decisions and permissions.
- Real Diagnostics invocation, report validation and host storage.
- Integrated APK and owner-device acceptance.

The current test-package placeholder signature is not a real signature; publisher trust is not evaluated and `hostInstallable=false`. No real package installation or plugin execution is claimed.

## 6. Ownership boundary

**Device 2 owns:** universal template, SDK, plugin lifecycle/client-side framework, Diagnostics reference plugin, report schemas and fixtures, package tooling, examples, plugin-side conformance tests and reproducible handoff.

**Device 1 owns:** Android host, built-in Plugin Management System, publisher trust/admission authority, permissions, installation authority, runtime and host-side report handling.

The repositories and their authorities remain separate. Device 2 must not implement or claim Device 1 host authority.

## 7. Device 2 work continues

Device 2 remains active and must work toward matched readiness with Device 1. Its remaining work includes:
- Close Cycle 3 host-handoff preparation and Cycle 5 compatibility/hardening evidence; audit and complete all five cycle records without misrepresenting host-blocked tests.
- Harden SDK protocol/lifecycle behaviour and plugin-side conformance coverage.
- Align package creation/inspection and fixtures with the ultimately accepted host package profile.
- Complete the minimal non-Diagnostics test plugin and Universal Diagnostics as ordinary plugins using the same template.
- Finalise report schema/privacy fixtures and host-mediated publisher interface conformance.
- Produce deterministic packages, digests, provenance and a reproducible integration handoff.
- Support joint compatibility review, host integration diagnosis and test repair.

Device 2 does not take over host trust, admission, consent, Android installation authority, runtime enforcement, host report storage or physical-device acceptance.

## 8. Future handling and approval boundaries

- Treat this document as the fixed template baseline; use the parallel completion plan for the active two-device task allocation.
- Do not redesign the completed template without a concrete defect, compatibility requirement or explicit user-approved scope change.
- Continue active SDK, plugin, package, compatibility, test and integration-preparation work.
- Keep host-dependent acceptance items pending until evidenced by the real Device 1 host.
- Preserve PR #4 as draft, open and unmerged; this baseline does not authorise merging, production contract migration, signing, enrolment, installation, APK build, deployment or release.

## 9. Completion statement

**The Universal Plugin Foundation Template is complete as the reusable local foundation. Device 2 is not finished: it continues the remaining plugin-side, SDK, packaging, compatibility, Diagnostics, test and handoff work in parallel with Device 1. Both devices must reach their readiness gates before the dedicated joint integration/review stage.**
