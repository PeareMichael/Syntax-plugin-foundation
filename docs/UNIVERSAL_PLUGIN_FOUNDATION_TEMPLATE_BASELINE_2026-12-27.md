# SYNTAX Universal Plugin Foundation Template — Baseline
**Baseline date:** 27 December 2026  
**Owning device:** Device 2  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Working branch:** `device-2/diagnostics-test-prep`  
**Status:** COMPLETE LOCALLY — HOST QUALIFICATION PENDING

## 1. Baseline decision

The Universal Plugin Foundation Template is the completed, reusable standard foundation for all future SYNTAX plugins. It is not a Diagnostics-only template and must remain generic, reusable and independent of any one plugin.

Universal Diagnostics is the first reference plugin built on this foundation. It demonstrates the template's use; it does not define or restrict the template's scope.

Device 2's independent foundation deliverable is considered complete locally. Device 2 should move into maintenance and integration-support mode rather than expanding the foundation scope unnecessarily.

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

The following are considered complete for Device 2's independent local foundation scope:

- Reusable universal template and conventions.
- SDK and plugin-side framework.
- Foundation tooling, fixtures and local conformance/regression coverage.
- Universal Diagnostics reference implementation at the plugin-side level.

Recorded exact SDK test checkpoint: commit `b8f53aa953c26c10e36617028c460097fee76862`, GitHub Actions run [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841), with **99 tests passed, 0 failed**. This evidence applies to that exact tested commit; it must not be represented as a test result for a later commit unless rerun.

## 5. Explicitly not included in local completion

This baseline does not claim that Device 2 has completed cross-device production qualification. The following remain pending and are owned by or dependent on Device 1:

- Production contract acceptance and immutable compatible host handoff.
- Real publisher trust evaluation and approved package signing.
- Host-side package admission and installation.
- Actual Android host lifecycle and runtime compatibility.
- Host-enforced capability decisions and permissions.
- Real Diagnostics invocation, report validation and host storage.
- Integrated APK and owner-device acceptance.

The current test-package placeholder signature is not a real signature; publisher trust is not evaluated and `hostInstallable=false`. No real package installation or plugin execution is claimed.

## 6. Ownership boundary

**Device 2 owns:** universal template, SDK, plugin lifecycle/client-side framework, Diagnostics reference plugin, report schemas and fixtures, package tooling and plugin-side conformance tests.

**Device 1 owns:** Android host, built-in Plugin Management System, publisher trust/admission authority, permissions, installation authority, runtime and host-side report handling.

The repositories and their authorities remain separate. Device 2 must not implement or claim Device 1 host authority.

## 7. Future handling

- Treat this document as the baseline for future Device 2 progress reports and scope decisions.
- Do not reopen or redesign the completed foundation without a concrete defect, compatibility requirement or explicit user-approved scope change.
- Continue only maintenance, defect correction, compatibility preparation and integration support within the existing boundaries.
- Keep all host-dependent acceptance items marked pending until evidenced by Device 1.
- Preserve PR #4 as draft, open and unmerged; this baseline does not authorise merging, production contract migration, signing, enrolment, installation, APK build, deployment or release.

## 8. Completion statement

**Device 2's Universal Plugin Foundation Template is complete as a local reusable foundation. Universal Diagnostics is its first reference plugin. Device 1 host installation, runtime and end-to-end qualification remain separate, outstanding acceptance gates.**
