# V0.7 Device 2 Independent Preparation — Closeout and Handoff

**Status:** DEVICE 2 INDEPENDENT PREPARATION COMPLETE; REAL HOST INTEGRATION BLOCKED ON DEVICE 1.
**Date:** 2026-12-25
**Repository:** `PeareMichael/Syntax-plugin-foundation`
**Working branch:** `device-2/v0.7-host-integration-prep`
**V0.6 immutable baseline:** `release/v0.6-candidate` at tested source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`.

## 1. V0.7 Device 2 work completed

- Reviewed the existing SDK runtime implementation, TypeScript declarations and SDK tests.
- Completed the SDK boundary/security review and recorded ten findings, including host-side capability enforcement, session isolation, host quotas, diagnostics privacy, disposal semantics and the unresolved request-timeout ownership question.
- Prepared 14 host compatibility test vectors. These are plans only and have not been executed against a real host.
- Added six SDK-only regression tests covering synchronous/asynchronous transport send failures, unknown/late responses, lifecycle listener exceptions, subscription setup failure and events after stop.
- Updated the test coverage record with actual CI evidence.
- Rechecked Device 1 handoff issue #11; it remains open with no comments or response as of this closeout.

## 2. Verified test evidence

GitHub Actions run: [51794272122](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51794272122)

- Workflow conclusion: success.
- Exact checked-out test source commit: `7759230d5a3aa714b3c093136f1e5a8f4398f202`.
- Strict SDK TypeScript type-check: passed.
- Repository tests: 65 passed, 0 failed, 0 skipped.
- All six added SDK regression cases explicitly reported `ok`.
- Starter smoke test: passed.
- Package smoke test: passed.
- Local handoff verification: passed.

This run validates the Device 2 contract/reference and SDK foundation checks. It is not evidence of a production Android host, physical-device integration, package trust or installation.

## 3. V0.7 records

- [SDK boundary security review](V0_7_SDK_BOUNDARY_SECURITY_REVIEW.md)
- [Host compatibility test vectors](V0_7_HOST_COMPATIBILITY_TEST_VECTORS.md)
- [SDK test coverage review and CI evidence](V0_7_SDK_TEST_COVERAGE_REVIEW.md)
- [Host integration readiness plan](V0_7_HOST_INTEGRATION_READINESS.md)
- [Conditional host adapter mapping](V0_7_CONDITIONAL_HOST_ADAPTER_MAPPING.md)

## 4. Immutable baseline and safety

- V0.6 tested source remains `4918b54dc024c48250e81c5383cb6094b2c3faa4` on `release/v0.6-candidate`.
- No V0.6 source or release branch changes were made.
- No protocol envelope, capability ID, lifecycle name or transport contract was changed.
- No production signing key, publisher trust configuration or installation route was created or changed.
- The all-zero placeholder signature demo package remains non-installable and must not be installed.
- No package was published, installed or executed in the real SYNTAX host.

## 5. Remaining blockers — require Device 1

V0.7 cannot be declared host-integrated or production-ready until Device 1 supplies exact immutable references and evidence for:

1. Android host plugin entrypoint and runtime bootstrap.
2. Concrete host bridge/transport API and protocol mapping.
3. Host-side capability authorization, denial and revocation.
4. Session binding/isolation and host-owned lifecycle semantics.
5. Host quotas, timeout/cancellation and delivery/duplicate-response semantics.
6. Diagnostics consent, redaction and data-minimization behaviour.
7. Package admission/trust and approved test-install/removal route.
8. Host-backed executable tests and actual install/start/interact/diagnose/stop/remove evidence.

The `REQUEST_TIMEOUT` code exists in the SDK, but deadline ownership and cancellation semantics remain unresolved. Do not implement a speculative timeout wire protocol.

## 6. Version status and restart rule

**Device 2 V0.7 independent preparation is complete. Overall V0.7 host integration remains BLOCKED.**

The next implementation step is not to invent a host adapter. When Device 1 supplies the required evidence, reconcile the actual API against the SDK boundary, resolve the open security/semantics questions, implement the smallest adapter and execute the prepared host test vectors.

Until then, the next version may proceed only with non-breaking, host-independent documentation or test preparation. Do not change production SDK behaviour, protocol or package trust rules merely to create apparent progress.

**Acceptance rule:** Do not label V0.7 fully integrated, installable or released until real host-backed lifecycle evidence passes.

## 7. Follow-up Device 1 recheck — 25 December 2026

This section supersedes the stale statement in §1 that Issue #11 had no comments.

- Device 1 handoff: [Issue #11](https://github.com/PeareMichael/Syntax/issues/11) remains **open**. Its current body still requests the concrete host/runtime evidence listed above.
- The issue currently has one comment: Device 2's V0.7 independent-preparation closeout (comment ID 8067827714). No Device 1 host implementation response or handback is present.
- Rechecked the `goal-minus-1` branch search in `PeareMichael/Syntax`: the matching branch remains `goal-minus-1/project-consolidation`. Searches for `plugin host runtime Android bridge entrypoint transport`, `PluginTransport`, `plugin contract audit` and `Android plugin runtime host` returned no matching code-search results.
- Read the Device 1 audit at `docs/GOAL_MINUS_1_PLUGIN_CONTRACT_AUDIT_2026-12-25.md` from `goal-minus-1/project-consolidation`. It identifies the contract/validation source snapshot as `876ddd560b8ce5bd9b0139c8e763a3b8047b7c68` on `fix/zip-probe-maven-invocation` and explicitly classifies it as draft contract/reference harness material, with no production Android plugin host or runtime.
- The Device 1 consolidation record still describes Goal -1 as awaiting final owner acceptance and says the separate plugin repository remains untouched in that phase. This is not a Device 1→Device 2 host handoff.
- The Device 2 recheck report remains at [V0.7 Device 1 Host Evidence Recheck](V0_7_DEVICE_1_RECHECK_2026-12-25.md), blob SHA `6899add099572241bc01bcd0958a11e7d7f80805`.

**Decision unchanged:** no accepted Android plugin entrypoint/bootstrap, concrete host bridge/transport, host-owned capability/session/lifecycle implementation, trust/admission and test-install route, host-backed harness, or real device lifecycle evidence has been supplied. V0.7 host-specific adapter implementation and host tests therefore remain blocked. The existing SDK fake-transport tests are not host integration evidence.

No Device 1 files were changed. V0.6 remains immutable at `4918b54dc024c48250e81c5383cb6094b2c3faa4`. No speculative V0.8 scope or branch was created, and no protocol, production SDK behaviour, signing, trust, install, merge, publication or release action was taken.

## 8. Follow-up SDK-only hardening — 25 December 2026

After the Device 1 handoff was received and acknowledged, Device 2 continued only host-independent SDK/package work. Two demonstrated boundary gaps were fixed:

- A throwing request-ID factory now produces a bounded Promise rejection with INVALID_MESSAGE instead of escaping synchronously.
- Transport construction now rejects a subscribe implementation that does not return an unsubscribe function.

The implementation commits are f05b7eb64741a2e776897c9364817cb5f69e0385 and e3d33178970de2027b41e61a027bcb952e12ba71. Regression tests are committed at 1a73077113f2493fc433618d927bceb0e0dc3bab.

GitHub Actions run 51837063820 completed successfully: full verify:goal1 passed, including SDK type-check, 67 tests (0 failures, 0 skipped), starter smoke, package smoke, contract conformance and strict ZIP checks. This evidence remains SDK/package-side only. The workflow output explicitly retains HOST_TEST_STATUS=BLOCKED and HOST_INSTALLABLE=false.

The V0.6 and V0.7 SDK source blobs were directly compared and are different, as expected: V0.6 is `c6e4c65636a51276ec390b9cc3fa15798a0218ac`; V0.7 was `14fc14e46cfcd512b2909f70c9756b6b2b0c8996` before the latest disposal hardening. V0.6 remains preserved at `release/v0.6-candidate`, source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`. The V0.7 host adapter, host-backed tests, real install/lifecycle acceptance and REQUEST_TIMEOUT ownership remain blocked/unresolved pending Device 1's real host implementation and approved test route. No V0.8 scope or branch has been created.


## 9. Final SDK-only review and evidence correction — 25 December 2026

A direct comparison of the live GitHub file blobs found and corrected an inaccurate sentence in §8 and in the earlier Device 1 Issue #11 progress comment: the V0.7 SDK source is **not** identical to the V0.6 source. V0.6 remains untouched at `release/v0.6-candidate` (`4918b54dc024c48250e81c5383cb6094b2c3faa4`); V0.7 contains its documented implementation changes on `device-2/v0.7-host-integration-prep`.

A further host-independent SDK gap was fixed: `dispose()` now contains exceptions thrown by a transport unsubscribe callback, emits only the bounded violation label `transport-unsubscribe-error`, and clears lifecycle listeners. The SDK does not claim that the transport detached successfully if its own cleanup callback throws.

- Implementation commit: `a638420dbb6deaf7d7887fb3061ef1566694e0c2`
- Regression-test commit / branch head before documentation updates: `d343efaea3d01b48c72cc5089ebec8c06b88eab2`
- Source blob: `d5f4673ecef7c608517f0b9832480edc665e7ba4`
- Test blob: `2f7f663e2df65dcedcda1bffa56272bfa52296ef`
- CI for exact test commit `d343efaea3d01b48c72cc5089ebec8c06b88eab2`: [run 51837424724](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51837424724), completed successfully. `verify:goal1` passed; 68 tests passed, 0 failed, 0 skipped; the new cleanup test is explicitly `ok 33`; starter/package smoke passed. Host test status remains BLOCKED and host installable remains false.

The latest Device 1 recheck still finds no real Android plugin host/bridge or approved host test route. Issue #11 remains open. The latest inspected Device 1 consolidation branch head is `bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`, and it does not constitute a host implementation handoff. Device 1's `implementation/android-browser-foundation` branch has since advanced to `e7834a04a0488cca7c2dda4d5d564871684e3a20`; its diff is limited to updater documentation describing a version-2 update candidate, not plugin-host code. Device 1's Issue #11 update explicitly confirms the actual plugin host/runtime, bridge, broker, capability enforcement, package admission and host test harness are still absent. V0.7 adapter and host integration remain blocked; `REQUEST_TIMEOUT` ownership remains unresolved. No V0.8 scope, branch, protocol changes, host assumptions, signing, install, merge or release action was created.


A final SDK API review found that `presentPanel()` synchronously threw when called with missing or `null` input because its parameter was destructured before validation. It now returns a bounded `INVALID_PARAMS` Promise rejection for either case, without sending a request or allocating a pending slot.

- Implementation commit: `0fe56c98dd382d0ac6074d6e9f48887ca2bf7696`
- Regression-test commit: `4eec08c6dbd7d3bfd94198aa1ed6e914071ecbd4`
- CI run: [51837574146](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51837574146), successful against the exact regression-test commit.
- Full `verify:goal1` passed; 69 tests passed, 0 failed, 0 skipped; test `ok 34`; SDK type-check, starter and package smoke passed.
- Host test remains BLOCKED and host installable remains false. No host integration claim is made.


## 10. Latest Device 1 host and contract recheck — 25 December 2026

Rechecked Device 1 Issue #11, all seven current comments, the latest implementation branch head and source tree, recent commits, and the Device 2 contract/SDK snapshot.

### Device 1 evidence

- Issue: https://github.com/PeareMichael/Syntax/issues/11 — still open; the latest comment is Device 2's previous status update. No new Device 1 host-evidence handoff has been posted.
- Device 1 implementation branch: `implementation/android-browser-foundation`.
- Latest branch head: `e7834a04a0488cca7c2dda4d5d564871684e3a20`, commit `docs(updater): record version 2 update candidate`.
- Compared with the last pinned release source `6f553b846e3c58d745350cc3b5b932d7b792d4a6`, the branch's changed source files are browser/updater/release configuration and browser tests. The plugin-related change is a status document, not runtime code.
- Read-back of current `MainActivity.java` (blob `748f84ee730f30c8648a02591f20b4e079acf461`) finds no `PluginHost`, `PluginTransport`, `PluginRuntime`, `PluginManager`, `PluginBroker`, JavaScript plugin bridge or plugin entrypoint.
- Current `AndroidManifest.xml` (blob `0d5ce89b70e177175dd8defd547e66732b8553e9`) declares the browser activity and updater FileProvider only; no plugin runtime component/service/provider is registered.
- Current `app/build.gradle` (blob `59e798bd518949305d6c1fa226b60406bf25f9d0`) has AndroidX Core and test dependencies but no AndroidX JavaScriptSandbox/runtime dependency.
- The current Device 1 status document (blob `de26a70983f83e8fb2451a143a859f0496fcb5c7`) explicitly says DESIGN / CONTRACT RECONCILIATION and no production plugin manager/runtime. Its reviewed-head field is stale (`9992ce08b83fcef5e25634d68d5fbcdb9018c65b)); this recheck therefore used the newer live branch head and current source files above.

### Contract mismatch to resolve before adapter work

- Device 2 V0.7 `contracts/host-contract.json` is contract `0.2.0-draft`, host API `1.1.0`, capability catalogue `1.1.0-draft`, fixture set `0.2.0-draft` (blob `c51570073d5c203ca487093b20516d99e6742e97`).
- Device 1 current implementation branch `contracts/host-contract.json` is contract `0.1.0-draft`, host API `1.0.0`, capability catalogue `1.0.0-draft`, fixture set `0.1.0-draft` (blob `7bd84c02b187a9d630e8c868b68c4be8d67f4e85`).
- Device 2's 0.2.0 snapshot includes the additive default-deny `diagnostics.report.present` capability and protocol request/result shapes. Device 1's current 0.1.0 catalogue/protocol does not include it.
- This is a concrete contract-version mismatch, not a runtime API. Do not silently copy either contract, downgrade Device 2, or build an adapter until Device 1 explicitly reconciles and publishes an immutable compatible contract pin.

### Decision

No real Android plugin host API or approved host test route is available. V0.7 adapter and host-backed tests remain BLOCKED. `REQUEST_TIMEOUT` ownership, deadline/cancellation and late-response semantics remain unresolved. Continue only host-independent SDK/package analysis and clearly labelled fake-transport tests for demonstrated defects. Preserve V0.6 and V0.7 baselines. No speculative host API, V0.8 scope/branch, protocol change, signing, installation, merge or release action was created.


## 10. Latest Device 1 recheck and TypeScript SDK contract follow-up — 25 December 2026

Rechecked `PeareMichael/Syntax` Issue #11, all seven comments, the current `implementation/android-browser-foundation` head, `main`, and recent commits/search results. Issue #11 remains open; its comments contain no new Device 1 host-evidence handoff. `implementation/android-browser-foundation` remains at `e7834a04a0488cca7c2dda4d5d564871684e3a20`, whose diff only updates updater candidate documentation. `main` is at `b85c4d3f9d094dcaca615492ec47da5c2bbb0a7f`, whose diff pins the existing Goal 0 build to a reviewed source commit. Neither adds plugin host/runtime/bridge code. Commit search found the existing draft plugin contract audit commit `65264e71f3957efe37b123cdf929ab14e2119d99`, but no Android plugin runtime/bridge implementation. Therefore no real host API or approved host-backed test route is available; adapter and host integration remain blocked.

A further SDK-only TypeScript contract gap was fixed: `PluginResponse` previously allowed `ok: boolean` with optional `result` and `error`, permitting contradictory compile-time shapes that the runtime rejects. It is now a discriminated union (`ok: true` with result; `ok: false` with error), with positive and negative type-consumer fixture cases.

- Declaration commit: `5286d032d5125b267328310e9f75cdae20c83b35`
- Type-consumer fixture commits: `bbb20cf25f982e5bbf49f063f254d1bb5c129a0d`, `8e7cfed51023790eb8f497158cf6458e5ef70bc2`
- CI for latest branch head is pending at the time of this record; do not count these type checks as passed yet.
- Corrected conditional adapter worksheet now identifies the actual current V0.7 SDK JavaScript blob `e3ad4c9601635bb26dc4ff28ec725cf1903018f6`, not the V0.6 blob.

No runtime protocol/schema, SDK JavaScript, V0.6 baseline, V0.8 scope, signing, install, merge or release action was changed or created.


## 11. Latest Device 1 recheck and SDK timeout-response regression — 26 December 2026

### Device 1 state
- Device 1 runtime-isolation branch remains `work/syntax-android-plugin-runtime-isolation-v0.1` at `719b7a63dee753a28fc62eedc24fbc1372286c9a`; its documented production wiring, trusted admission/consent and real host/device validation gaps remain open.
- A separate older experimental branch, `work/diagnostics-host-runtime-v0.1`, is at `4bd2414f9b4e90d4ccfb4d9887c8e91ce3c19edf`. It contains JVM-testable runtime/broker primitives but its `PluginManagementActivity` still explicitly identifies itself as a metadata manager that does not load, execute or install plugin code. This branch is not an accepted production host handoff.
- Contract reconciliation remains `device-1/plugin-contract-reconciliation-2026-12-26` at `7edd3331473f76f55c4aa02b848b81b4951a19e8`; draft PR [#20](https://github.com/PeareMichael/Syntax/pull/20) remains open, unmerged and draft.
- PR #20 provides valuable test-only evidence: pinned contract consumer/simulator, parity gate and 19 JVM tests passed. Its own scope explicitly says these are reference/contract results, not production Android broker/runtime, physical-device security or plugin execution. The production host baseline remains contract 0.1.0-draft / API 1.0.0 pending explicit migration approval; it does not accept Device 2's 0.2.0-draft / API 1.1.0 snapshot.
- No accepted concrete Device 1 host transport, executable admission/consent path or host-backed test-install route has been supplied. V0.7 adapter and host integration remain BLOCKED.

### Device 2 independent SDK test
A new regression test covers the SDK's handling of an already-declared host-delivered `REQUEST_TIMEOUT` response:
- Commit: `c67f9d0b31c0564e08340d04888c11d0491cd5e5`.
- Test blob: `ee07d6d95370441e584842437f8f96dfcf9cd536`.
- CI [52002113681](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52002113681): SUCCESS on the exact commit.
- Full suite: **71 passed, 0 failed, 0 skipped**; SDK type-check, contract/schema conformance, starter smoke, package smoke and local handoff verifier passed.
- The new test proves correlated rejection, pending-slot cleanup and safe diagnostic redaction for a host-delivered timeout error.

This deliberately does not add a local timeout timer or decide deadline ownership, cancellation, or late-response semantics. Those remain unresolved joint host-contract decisions.

The coverage review was updated at commit `9afa890f9dd33b7a50b1e6d96a2d10e2cee0f5d9`.

**Current branch state after this handoff update:** `device-2/v0.7-host-integration-prep` must be read back from GitHub before reporting its final HEAD. V0.6 remains preserved. No host adapter, production protocol change, signing, installation, merge, publication or release was performed.
