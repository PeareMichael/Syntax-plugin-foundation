# V0.7 — SDK Test Coverage Review

**Review date:** 2026-12-25
**Baseline preserved:** V0.6 source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4` on `release/v0.6-candidate`
**Working branch:** `device-2/v0.7-host-integration-prep`
**Test change commit:** `7759230d5a3aa714b3c093136f1e5a8f4398f202`
**Scope:** Device 2 SDK unit tests only. No protocol, runtime implementation, transport contract, host code, signing, trust, install or release changes.

## 1. Existing test coverage reviewed

The existing SDK test suite already covers:

- Session must start before requests; exact protocol-v1 request envelope and response correlation.
- Missing capabilities; capability grant and revocation, including rejection of pending calls.
- Storage key/value validation, depth and serialized-byte limits, response validation.
- Method/result mismatch, malformed response envelope, host error-code mapping.
- Lifecycle stop, disposal, invalid lifecycle messages and no restart after stop.
- Diagnostics response limited to opaque report reference.
- Pending-request cap of 16 and request-ID validation/uniqueness.
- Health-summary schema, timestamp, subsystem state and duplicate identifier validation.
- Safe diagnostic redaction against secret text, stack traces and forged error-shaped objects.
- Lifecycle listener ordering and unsubscribe behaviour.

The suite uses an in-memory fake transport. These tests validate SDK behaviour only; they do not validate Device 1 host enforcement, routing isolation, Android permissions, package trust or real runtime lifecycle.

## 2. Additional safe tests added

Six SDK-only regression tests were appended to `packages/sdk/test/sdk.test.js`:

| Test | Gap addressed | Expected SDK behaviour |
|---|---|---|
| SSDK-01 | Synchronous `transport.send` throw | Reject with `HOST_UNAVAILABLE`, hide transport detail and release pending slot. |
| SSDK-02 | Asynchronous `transport.send` rejection | Reject with `HOST_UNAVAILABLE` and release pending slot. |
| SSDK-03 | Unknown and late response IDs | Report protocol violation without resolving another outstanding request. |
| SSDK-04 | Lifecycle listener throws | Continue notifying later listeners and report bounded listener error. |
| SSDK-05 | `transport.subscribe` setup throws | Fail client construction with bounded `TypeError`. |
| SSDK-06 | Events/start after lifecycle stop | Do not reactivate or mutate ended session; report protocol violations. |

These tests do not introduce new wire messages or alter the transport interface. They test existing implementation branches and preserve the V0.6 behaviour contract.

## 3. Known gaps intentionally not changed

| Gap | Why not addressed in this test-only change |
|---|---|
| Request timeout/deadline | `REQUEST_TIMEOUT` is declared but ownership, cancellation and late-response semantics are not agreed. Requires Device 1/joint contract decision. |
| Host-side capability enforcement | Must be tested against real host request handling; SDK tests cannot prove it. |
| Session isolation and transport routing | Requires a real host with at least two sessions. |
| Host quotas and message limits | No authoritative host limits/API are supplied. |
| Host diagnostics consent/redaction | Requires Device 1 host implementation and privacy policy. |
| Host cancellation/termination on dispose | Local SDK disposal does not prove host work termination. |
| Package trust and install | Requires actual host trust/admission and approved test-install route. |

## 4. Verification status

- [x] Existing SDK test source inspected.
- [x] Six additional focused regression tests added.
- [x] Test change committed to the V0.7 working branch.
- [x] V0.6 release branch and tested source commit left untouched.
- [x] New test suite executed after this change: GitHub Actions run `51794272122`.
- [x] Full repository verification executed after this change: the `verify:goal1` sequence completed successfully.
- [ ] Device 1 host-backed tests executed — still blocked on host implementation and evidence.

**Verification evidence:** GitHub Actions run `51794272122` checked out exact test commit `7759230d5a3aa714b3c093136f1e5a8f4398f202`. The workflow completed successfully. SDK type-check passed; all 65 repository tests passed with 0 failures (including all six new SDK tests); starter smoke, package smoke, and local handoff verification passed. The run log explicitly shows each new SDK case as `ok`. This does not include real Device 1 host integration.

## 5. Next verification

Run the repository's existing commands against this exact branch/commit, without changing workflows or dependencies:

```sh
npm run typecheck:sdk
npm run test:sdk
npm run smoke:starter
npm run smoke:package
npm run verify:handoff
```

Verified run: `51794272122` (successful). Exact test source commit: `7759230d5a3aa714b3c093136f1e5a8f4398f202`. Run details: [GitHub Actions run 51794272122](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51794272122). No workflow/dependency changes were made.

**Conclusion:** Six additional SDK-only edge cases have been added safely. V0.6 remains immutable. V0.7 remains host-integration blocked, and this review does not claim test execution or host acceptance.


## 6. Follow-up SDK boundary hardening — 25 December 2026

A further host-independent review identified two concrete transport-boundary gaps. Both were fixed without changing the protocol, transport method signatures, production host assumptions or V0.6 baseline.

| Test | Gap addressed | Change |
|---|---|---|
| SSDK-07 | A throwing custom request-ID factory escaped synchronously from an API expected to return a Promise. | Catch factory exceptions and return a bounded INVALID_MESSAGE rejection; no request is sent and no pending slot is allocated. |
| SSDK-08 | A transport subscription could return a non-function cleanup handle and still be accepted. | Reject construction with a bounded TypeError unless subscribe returns an unsubscribe function. |

**Exact commits:**
- Request-ID failure containment: f05b7eb64741a2e776897c9364817cb5f69e0385
- Subscription cleanup-handle validation: e3d33178970de2027b41e61a027bcb952e12ba71
- Two regression tests: 1a73077113f2493fc433618d927bceb0e0dc3bab

**Verification:** GitHub Actions run [51837063820](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51837063820) completed successfully against test commit 1a73077113f2493fc433618d927bceb0e0dc3bab. The full npm run verify:goal1 sequence passed: SDK type-check passed; 67 tests passed, 0 failed, 0 skipped; starter smoke passed; package smoke passed; contract conformance and strict ZIP structural checks passed. The two new tests are explicitly reported as ok 31 and ok 32.

The package smoke output still explicitly reports V0.4_HOST_TEST_STATUS=BLOCKED and V0.4_HOST_INSTALLABLE=false. This is SDK/package verification only, not Android host integration, physical-device validation or installation evidence.

**Baseline check (corrected by direct read-back):** V0.7 `packages/sdk/src/index.js` is blob `14fc14e46cfcd512b2909f70c9756b6b2b0c8996` before the latest disposal hardening, and V0.6 `packages/sdk/src/index.js` is blob `c6e4c65636a51276ec390b9cc3fa15798a0218ac`. These blobs are different, as expected because V0.7 contains the two documented SDK fixes. V0.6 remains untouched at `release/v0.6-candidate`, source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`.

**Remaining gates:** real host adapter and host-backed tests remain blocked on Device 1's concrete host implementation and approved test route. REQUEST_TIMEOUT ownership remains unresolved. No V0.8 scope or branch has been created.


## 7. Disposal cleanup failure containment — 25 December 2026

A further SDK-only review found that a transport-provided unsubscribe callback could throw during `dispose()`. That exception escaped a public `void` cleanup method and prevented the SDK from clearing its lifecycle-listener set. The SDK now contains that cleanup exception, reports only the bounded protocol-violation label `transport-unsubscribe-error`, and clears lifecycle listeners regardless. The regression test also confirms disposal remains idempotent and no lifecycle callback is delivered after disposal.

- Implementation commit: `a638420dbb6deaf7d7887fb3061ef1566694e0c2`
- Regression-test commit: `d343efaea3d01b48c72cc5089ebec8c06b88eab2`
- Current source blob: `d5f4673ecef7c608517f0b9832480edc665e7ba4`
- Current test blob: `2f7f663e2df65dcedcda1bffa56272bfa52296ef`

This is a local SDK cleanup guarantee only. It does not prove the underlying host transport actually detached its callback when its unsubscribe implementation throws. The exact test commit was verified by GitHub Actions run [51837424724](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51837424724), completed successfully. `npm run verify:goal1` passed; SDK type-check passed; all 68 repository tests passed, 0 failed, 0 skipped; the new disposal-cleanup regression is explicitly `ok 33`; starter and package smoke tests passed. The run still explicitly reports `V0.4_HOST_TEST_STATUS=BLOCKED` and `V0.4_HOST_INSTALLABLE=false`. This is not Android host integration.


## 8. Panel input Promise-contract hardening — 25 December 2026

A further public-API edge case was confirmed: destructuring a missing or `null` argument in `presentPanel()` threw synchronously, even though the SDK method returns a Promise for validation failures. The method now validates that its input is a record before reading fields and returns a rejected Promise with `INVALID_PARAMS` for missing or `null` input. No transport message or pending request is created.

- Implementation commit: `0fe56c98dd382d0ac6074d6e9f48887ca2bf7696`
- Regression-test commit: `4eec08c6dbd7d3bfd94198aa1ed6e914071ecbd4`
- GitHub Actions run [51837574146](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51837574146) completed successfully against the exact regression-test commit.
- Full `npm run verify:goal1` passed; SDK type-check passed; 69 tests passed, 0 failed, 0 skipped. The new test is explicitly `ok 34`; starter and package smoke tests passed.
- The same workflow still reports `V0.4_HOST_TEST_STATUS=BLOCKED` and `V0.4_HOST_INSTALLABLE=false`. This is SDK/package-side CI only.


## 9. TypeScript response-envelope precision — 25 December 2026

The public `PluginResponse` declaration previously used `ok: boolean` plus optional `result` and `error`, which allowed TypeScript consumers to construct contradictory response envelopes that the runtime validator rejects. It is now a discriminated union: `ok: true` requires `result`; `ok: false` requires `error`. The `type-consumer.ts` fixture includes valid examples and `@ts-expect-error` cases for both contradictory forms.

- Declaration commit: `5286d032d5125b267328310e9f75cdae20c83b35`
- Type-consumer fixture commits: `bbb20cf25f982e5bbf49f063f254d1bb5c129a0d` and `8e7cfed51023790eb8f497158cf6458e5ef70bc2`
- Current branch head when recorded: `20847c1113bf66e6d18132fc0266df9fffea4075`
- CI against the latest branch head: pending. The type-level regression cases are not yet counted as passed.

This is a TypeScript declaration/test-fixture correction only. No runtime wire-format, schema, SDK JavaScript, Device 1 API, or V0.6 change was made.


## 10. Host-delivered REQUEST_TIMEOUT response mapping — 26 December 2026

A focused SDK-only regression test now verifies the already-declared protocol error path when the transport delivers a correlated host error response with code `REQUEST_TIMEOUT`. It asserts that only the matching pending request is rejected, the request slot is released, and `toSafeDiagnostic()` emits the fixed redacted timeout message rather than host-supplied detail.

- Test commit: `c67f9d0b31c0564e08340d04888c11d0491cd5e5`
- Test blob: `ee07d6d95370441e584842437f8f96dfcf9cd536`
- Exact CI: [GitHub Actions run 52002113681](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52002113681) — SUCCESS on the exact commit.
- SDK type-check and contract/schema conformance passed.
- Full repository test suite: **71 passed, 0 failed, 0 skipped**; new case explicitly `ok 8`.
- Starter smoke, package smoke and local handoff verification passed.
- Workflow retained `V0.4_HOST_TEST_STATUS=BLOCKED` and `V0.4_HOST_INSTALLABLE=false`.

This test covers only the SDK's handling of a host-delivered timeout response. It does **not** choose who owns the deadline, add an SDK timer, define cancellation/late-response semantics, or prove a real host transport. Those questions remain for joint resolution against an accepted Device 1 host contract. No protocol, schema, transport interface, production runtime or V0.6 source was changed.


## 11. Subscription setup exception redaction — 26 December 2026

A review of the constructor failure path found that `createPluginClient()` included the original `transport.subscribe()` exception message in its public `TypeError`. This contradicted the SDK's bounded-diagnostic boundary: a transport implementation could supply private or arbitrarily long exception text.

The SDK now replaces all subscription setup failures with the fixed message `transport subscription failed.` The regression assertion supplies a long private-detail string and verifies that neither that detail nor its repeated secret marker is present in the surfaced error. The invalid unsubscribe-handle path is checked against the same fixed message. No protocol, transport signature or host behaviour was changed.

- Implementation commit: `00e3059e2eddce4efc1ec3357e2f930478cb595e`.
- Regression assertion commit: `7b9d2963d89c5ef4e8072aede98cdf4eeeb26c3b`.
- Exact full verification: [GitHub Actions run 52005013048](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52005013048) — SUCCESS on the exact regression-test commit.
- SDK type-check passed; full repository suite **71 passed, 0 failed, 0 skipped**; the updated case is explicitly `ok 30`.
- Python contract/semantic validation, independent Ajv validation, hostile ZIP generation and structural probe, deferred package checks, local handoff verifier, starter smoke and package smoke all passed.
- CI continues to report host test **BLOCKED** and `hostInstallable=false`.

The implementation-only commit briefly ran against the previous assertion before the follow-up test commit was pushed; that intermediate run failed on the now-obsolete expected error text. The final exact test commit above passes the complete verification workflow.


## 12. Calendar-valid health-summary timestamps — 26 December 2026

The existing health-summary timestamp check required a UTC ISO-shaped string and a finite `Date.parse()` result. JavaScript normalizes some impossible calendar dates rather than rejecting them (for example, `2026-02-30T03:00:00Z`), so a malformed host response could pass the SDK's timestamp validation.

The SDK now round-trips the parsed timestamp's year/month/day/hour/minute/second fields against the original timestamp prefix. This retains UTC-only and fractional-second support while rejecting impossible calendar dates. A regression case for 30 February 2026 was added to the existing malformed health-summary test set.

- Implementation commit: `ce1265e627b0af24acd883ba378bdb5182a5ab19`.
- Regression-test commit: `731198b79b7640efdd1a680100ef810c5ed5abed`.
- Exact full verification: [GitHub Actions run 52006922341](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52006922341) — SUCCESS on the exact regression-test commit.
- Full repository suite: **71 passed, 0 failed, 0 skipped**; health-summary validation test `ok 15` passed.
- SDK type-check, Python and Ajv contract validation, deterministic hostile ZIP corpus generation, Commons Compress structural probe, deferred package checks, starter smoke, package smoke and local handoff verification passed.
- CI still reports `V0.4_HOST_TEST_STATUS=BLOCKED` and `V0.4_HOST_INSTALLABLE=false`.

No protocol, schema, transport contract, Device 1 code or V0.6 baseline was changed. This is SDK response validation only, not proof of a real host response or host integration.
