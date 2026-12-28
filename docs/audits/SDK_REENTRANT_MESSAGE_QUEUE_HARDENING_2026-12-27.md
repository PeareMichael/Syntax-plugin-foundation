# SDK re-entrant host-message queue hardening — 27 December 2026

## Finding

The SDK serializes re-entrant transport callbacks so lifecycle listeners observe event order consistently. Before this change, callbacks received while another message was being processed were appended to an unbounded in-memory array. A hostile or malfunctioning transport could repeatedly re-enter the receiver from a lifecycle callback and grow that queue without limit, creating an avoidable memory-exhaustion path.

## Fix

Source file: `packages/sdk/src/index.js`.

- Added a fixed `MAX_QUEUED_MESSAGES = 64` bound for messages waiting behind the currently processed message.
- On the 65th queued message, fail closed: clear queued messages, mark the client inactive/ended, clear all capability grants and lifecycle listeners, reject every pending request with the fixed `RESOURCE_LIMIT` diagnostic, report `inbound-message-queue-overflow`, and detach the transport subscription.
- If overflow happens synchronously while the transport is still subscribing, detach immediately after the subscription call returns.
- After overflow, later callbacks are ignored and cannot reactivate the client.
- Normal disposal and stopped-session late-message diagnostics are preserved; the receiver does not suppress ordinary post-disposal/post-stop protocol diagnostics.

## Regression coverage

Source test: `packages/sdk/test/sdk.test.js`.

The test creates an active client with a pending host request, then causes a lifecycle callback to synchronously re-enter the receiver with 80 messages. It verifies:
- overflow is detected at the fixed queue bound;
- the outstanding request is rejected with the fixed `RESOURCE_LIMIT` code/message;
- the client becomes inactive and no new request can be sent;
- the transport subscription is removed;
- capability/lifecycle callbacks are cleared, so later listeners in the current event snapshot do not run;
- exactly one queue-overflow violation is recorded;
- late callbacks cannot restart the client.

## Exact validation

- Source/test head: `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`.
- GitHub Actions CI #328 / run `52190239832`: **SUCCESS** — [exact run](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52190239832).
- SDK/CLI suite: **159 passed, 0 failed, 0 skipped**.
- Full Goal 1 checks passed: Python Draft 2020-12 and semantic fixtures; Diagnostics schema/privacy fixtures; independent Ajv; deterministic hostile ZIP corpus; Commons Compress structural probe; deferred package/streaming checks; package/template/example smoke; deterministic package reproduction.
- Universal Diagnostics package SHA-256: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.
- Package signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`; publisher trust `NOT_EVALUATED`; `hostInstallable=false`; real host test remains blocked.

## Scope and acceptance boundary

This is Device 2 SDK/plugin-side hardening and local CI proof. It does not prove Device 1 host lifecycle enforcement, real Android transport behaviour, actual plugin install/run/stop/remove, publisher trust, or cross-device compatibility. Device 1 PR #27 still exposes Host API 1.0.0 and does not implement `diagnostics.report.present@1`; Device 2 remains pinned to API 1.1.0. Device 2 Gate B is prepared locally but not accepted for matched host integration. SM-02 remains HOLD. PR #4 remains open, draft and unmerged.


## Follow-up regression — synchronous subscription-time overflow (28 December 2026)

A second edge case was identified in the teardown path: overflow can occur before `transport.subscribe()` has returned its unsubscribe function. Added a regression in `packages/sdk/test/sdk.test.js` that causes re-entry from the protocol-violation callback during subscription, floods 80 nested callbacks, and verifies the returned unsubscribe function is called exactly once after subscription returns.

- Source/test commit: `70c4064a2ad36a1df673a92a314aa363391e504a`.
- Exact-head CI #329 / run `52193021102`: **SUCCESS — 160 passed, 0 failed, 0 skipped**.
- All workflow steps succeeded: Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, complete Goal 1 npm suite and package smoke/reproduction.
- Diagnostics package digest unchanged: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.
- The test-only change does not alter the contract, package, host integration, trust state or installability. Signature remains placeholder; publisher trust remains not evaluated; host test remains blocked.


## Expanded inbound message boundary — exact-head qualification (28 December 2026)

Three SDK changes extended the boundary beyond the queue-count limit:

- `snapshotInboundMessage` now snapshots each inbound transport value before it is queued or processed, preventing mutation-after-delivery races.
- The snapshot rejects accessors, hostile Proxy structural traps, cycles, non-finite numbers, unsupported prototypes/properties, and excessive nesting/member/node/byte counts. Limits are 64 KiB, 2,048 nodes and depth 20; individual arrays and objects are bounded to 256 entries.
- Oversized strings and keys are rejected before further traversal. Invalid structural messages terminate the client fail-closed with fixed diagnostics; resource-limit failures use `RESOURCE_LIMIT`.

Regression tests cover mutation after enqueue, oversized messages, hostile Proxy accessors/structural traps, malformed primitive envelope ordering, and the existing queue-flood/subscribe-time teardown paths.

### Iterative CI history and final result

- CI #330 / `52193080761`, #331 / `52193084427`, and #332 / `52193139912` exposed 11 test failures while the first snapshot implementation was being refined (plain-object response compatibility, primitive malformed-envelope ordering and the hostile Proxy fixture).
- CI #333 / `52193214226` and #334 / `52193275824` exposed remaining follow-up issues; #334 had 162 passed and one failed hostile-Proxy regression.
- Corrective commits preserved malformed primitives for ordered protocol validation, preserved standard object semantics with safe own-property definition, and changed the hostile Proxy fixture to exercise the structural `ownKeys` trap actually used by the snapshotter.
- Final exact-head CI #335 / `52193280360`: **SUCCESS — 163 passed, 0 failed, 0 skipped**. All workflow steps passed, including the full Goal 1 verification suite.
- Exact final source/test head: `6d7e2d6fa4e38102c44038a261e0b815b92b2fac`.
- Package digest unchanged: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.

The failed intermediate runs are intentionally recorded rather than hidden. CI #335 supersedes them for the current exact source/test head. This is still SDK/plugin-side local evidence only; it does not prove Android host lifecycle, publisher trust, installation or device acceptance.

## Latest recheck — 28 December 2026, 00:14 UTC

- Live Device 1 PR metadata: PR #27 remains open/draft/unmerged at head 1e3e5adffa6072162772dd98fc839c2554fc492c; PR #20 remains open/draft/unmerged at head 7edd3331473f76f55c4aa02b848b81b4951a19e8.
- Exact PR #27 branch read-back still reports contracts/host-contract.json descriptor 0.1.0-draft, hostApi.version=1.0.0; capability catalogue 1.0.0-draft; neither catalogue nor PluginHostHandlerRegistry contains diagnostics.report.present@1.
- The PR #27 description has a stale head reference (381df6c7...); live PR metadata is authoritative and resolves to 1e3e5ad.... The stale referenced commit is documentation-only and not the current PR head.
- Latest PR #27 discussion still records the actual device inventory/sandbox probe and device-executed lifecycle acceptance as unchecked/blocked. The signed validation APK CI run proves build/signature checks only, not install/run/revoke/remove execution.
- No explicit owner acceptance of the API 1.1.0 contract or package profile was found. No accepted Diagnostics broker/provider/native report UI was found.
- Device 2 source/test exact head: 6d7e2d6fa4e38102c44038a261e0b815b92b2fac; CI #335 / run 52193280360: SUCCESS — 163 passed, 0 failed, 0 skipped. SDK inbound messages are now bounded and snapshotted (64 KiB, 2,048 nodes, depth 20, 256 members/items per container) before queueing/processing; hostile structures fail closed and mutation-after-enqueue is prevented. Detailed audit: docs/audits/SDK_REENTRANT_MESSAGE_QUEUE_HARDENING_2026-12-27.md.
- Diagnostics package digest remains 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c; placeholder signature, trust not evaluated, host test blocked, hostInstallable=false.

**Disposition:** matched Gate B remains NOT READY; SM-02 remains HOLD. No integration, API downgrade, capability substitution or package-profile relaxation.


## Prototype-safe inbound snapshot regression — 28 December 2026

Added a regression for a hostile inbound result containing an enumerable own `__proto__` property. The snapshotter uses safe own-property definition rather than assignment, preserving the property as inert data. Exact method-result validation then rejects the unexpected field; the test verifies no prototype mutation and confirms the client remains active after this method-scoped invalid response.

- Exact source/test head: `59eb7e139423a59e6227df21a5bf116bbe206313`.
- Exact-head CI #336 / run `52193478068`: **SUCCESS — 164 passed, 0 failed, 0 skipped**.
- Full Goal 1 checks passed, including Python Draft 2020-12/semantic validation, Diagnostics schema/privacy, independent Ajv, hostile ZIP/Commons Compress/deferred package checks, complete npm suite and deterministic package smoke/reproduction.
- Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; placeholder signature, unevaluated publisher trust and blocked host installability are unchanged.
