# Device 2 Plugin Management — live status and execution checkpoint

**Date:** 26 December 2026  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Audited branch:** `work/device-2-plugin-management-completion`  
**Audited head before this record:** `0423a7e1926b8a11539893d7bbf208c8f90855cb`  
**Status:** HANDOFF / CONTRACT BASELINE ONLY ON THIS BRANCH; IMPLEMENTATION AND TEST EVIDENCE EXISTS ON SEPARATE DEVICE 2 BRANCHES

## 1. Branch audit

The audited branch contains the README, draft contract snapshots, fixtures, schemas, validation tools, ZIP structural probe, contract documents and this workstream's implementation handoff. It does **not** contain `package.json`, `packages/sdk/`, plugin examples, a package authoring CLI, or a repository test suite. Its latest commit before this report only amended the historical progress paragraph in the handoff document.

Consequently, this branch cannot honestly be reported as a runnable plugin-management implementation or as having a branch-local test suite. No source was copied from another branch and no unreviewed branch integration was attempted.

## 2. Verified implementation elsewhere in Device 2

The current implementation evidence is split across two focused branches and must remain attributed to its exact source commits:

### Universal Diagnostics candidate
- Branch: `device-2/diagnostics-test-prep`.
- Candidate implementation/test/tooling commit: `fd6046f8bc61c5bd690c96117f9f627fb7547edb`.
- CI: [52001716871](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52001716871), completed SUCCESS on that exact commit.
- Full SDK/CLI/package/example/handoff suite: **68 passed, 0 failed, 0 skipped**.
- Candidate tests: **9 passed**, explicitly SIMULATED / LOCAL ONLY.
- Deterministic test-only package SHA-256: `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e`.
- CI recorded `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`. The archive was transient CI output, not an installable deliverable.
- The progress and closeout records are in `docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_PROGRESS.md` and `docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_CLOSEOUT_2026-12-26.md` on that branch.

### SDK regression coverage
- Branch: `device-2/v0.7-host-integration-prep`.
- Latest documented closeout head: `e068d8447b10381523377b3fc97b308d4e544d27`.
- Regression source/test commit: `c67f9d0b31c0564e08340d04888c11d0491cd5e5`.
- CI: [52002113681](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52002113681), completed SUCCESS on that exact test commit.
- Full suite: **71 passed, 0 failed, 0 skipped**. The additional test covers a host-delivered `REQUEST_TIMEOUT` response, correlated rejection, pending-request cleanup and bounded diagnostics. It does not decide timer ownership, cancellation or late-response semantics.

These are separate CI runs on separate source branches. Their test totals must not be added together or described as one combined run.

## 3. PR #1 description reconciliation

PR [#1](https://github.com/PeareMichael/Syntax-plugin-foundation/pull/1) was rechecked and its stale description replaced with the exact diagnostics verification, package/trust state, distinct SDK regression evidence and remaining host acceptance gates.

Read-back confirmed PR #1 remains **open, draft and unmerged**, with head `device-2/diagnostics-test-prep` at `aa04e6d382295496e6a64bcbc3bda0a4f0c8d8e5`. The PR description does not claim that the 71-test SDK run occurred on the diagnostics PR head.

## 4. Device 1 handoff gate

Device 1 Issue [#11](https://github.com/PeareMichael/Syntax/issues/11) remains open. The latest handoff comments are Device 2 status/evidence updates; no accepted Device 1 production-host handback is recorded.

The latest Device 2 recheck still identifies:
- Experimental Device 1 runtime primitives, not a production-wired and accepted host API.
- No approved production package admission / explicit-consent route or controlled host test-install path.
- Device 1's current draft host baseline remains contract `0.1.0-draft` / API `1.0.0`.
- Device 2's pinned draft snapshot is contract `0.2.0-draft` / API `1.1.0`; migration has not been accepted.
- No evidence for real host-backed install → start → interact → diagnose → stop → remove acceptance.

**Decision:** no adapter, bridge contract, host-backed fake integration suite, contract migration or Device 1 source change is authorised by the available evidence. Continue only demonstrably host-independent Device 2 work.

## 5. Safe execution decision and next action

- [x] Recover and inspect the live completion-branch tree and handoff.
- [x] Reconcile the stale PR #1 description against the exact diagnostics and SDK CI evidence; read back the result.
- [x] Inspect the separate SDK and diagnostics source branches and their exact CI run heads.
- [x] Preserve the distinction between branch-local implementation, cross-branch evidence and blocked host acceptance.
- [ ] Establish a reviewed, non-destructive plan for bringing the completed SDK/package tooling into this workstream without changing the immutable contract snapshot or overwriting either focused branch.
- [ ] After that plan is agreed by repository evidence, establish a branch-local runnable test baseline and run it before further feature work.
- [ ] Continue bounded host-independent package/SDK improvements only when a concrete defect or acceptance gap is demonstrated.

No new production SDK behaviour, protocol/schema, package trust rule, signing, publisher enrolment, APK, installation, merge, publication, deployment or release was changed or performed by this checkpoint. No test was claimed as run on this documentation-only branch.


## 6. Latest SDK boundary hardening — 26 December 2026

A further host-independent SDK review found that the constructor exposed the original exception text from `transport.subscribe()` through its public `TypeError`. This was fixed on `device-2/v0.7-host-integration-prep` without changing the transport signature or protocol:

- Implementation commit: `00e3059e2eddce4efc1ec3357e2f930478cb595e`.
- Regression assertion commit: `7b9d2963d89c5ef4e8072aede98cdf4eeeb26c3b`.
- Exact CI run [52005013048](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52005013048): SUCCESS on the exact test commit.
- Full verification: **71 passed, 0 failed, 0 skipped**; SDK type-check, contract/schema validation, hostile ZIP checks, package/starter smoke and local handoff verification passed.
- The regression now proves long/private transport exception details are replaced with the fixed `transport subscription failed.` message.
- The implementation-only commit briefly failed against the old expected message; the follow-up test commit updated the assertion and passed the full workflow.

The latest security and coverage evidence is recorded in `docs/V0_7_SDK_BOUNDARY_SECURITY_REVIEW.md` and `docs/V0_7_SDK_TEST_COVERAGE_REVIEW.md` on the SDK branch. Host integration remains blocked; this SDK-side correction is not host-side logging/redaction proof.


## 7. Latest host-independent SDK validation fix — 26 December 2026

A further SDK response-validation review found that JavaScript `Date.parse()` normalizes certain impossible calendar dates. A health summary containing `2026-02-30T03:00:00Z` could therefore pass the prior ISO-shape + finite-date check. The SDK now verifies the parsed UTC date/time prefix against the original timestamp, and the existing malformed-health-summary regression set includes that impossible date.

- Implementation commit: `ce1265e627b0af24acd883ba378bdb5182a5ab19`.
- Regression-test commit: `731198b79b7640efdd1a680100ef810c5ed5abed`.
- Exact CI [52006922341](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52006922341): SUCCESS on the exact regression-test commit.
- Full suite: **71 passed, 0 failed, 0 skipped**; health-summary regression `ok 15`.
- SDK type-check, Python/Ajv contract checks, hostile ZIP generation, strict ZIP structural probe, deferred package checks, starter/package smoke and local handoff verification passed.
- CI explicitly retained `V0.4_HOST_TEST_STATUS=BLOCKED` and `V0.4_HOST_INSTALLABLE=false`.

The SDK source and test change are recorded on `device-2/v0.7-host-integration-prep`; the security and coverage reviews there have been updated. This is local SDK response validation only. No host contract, schema, transport interface, Device 1 source or V0.6 baseline changed.
