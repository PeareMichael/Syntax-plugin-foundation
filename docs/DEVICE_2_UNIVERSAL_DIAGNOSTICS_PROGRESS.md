# SYNTAX Universal Diagnostics — Device 2 progress checkpoint

**Status:** DEVICE 2 PLUGIN-SIDE CANDIDATE VERIFIED; SYNTAX HOST TEST BLOCKED  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Task branch:** `device-2/diagnostics-test-prep`  
**Verified source/test/tooling commit:** `fd6046f8bc61c5bd690c96117f9f627fb7547edb`  
**Documentation refresh:** 26 December 2026; branch head before this refresh `0187d9d6af8af0a13b252d3850e4d2be203ae1b9`  
**Full verification:** [GitHub Actions run 52001716871](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52001716871) — SUCCESS

## Candidate identity and immutable contract

- Plugin: `org.example.syntax.universal-diagnostics` v`0.1.0` (development placeholder).
- Publisher: `org.example.syntax.development` (placeholder; not enrolled or trusted).
- Requested capability: `diagnostics.report.present` v1 only.
- Contract source pin: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`.
- Contract: `syntax.plugin-host 0.2.0-draft`; protocol `syntax.plugin/1`; host API `1.1.0`.
- Fixture blob: `6cd090451842b570551f11acedbfa0e1605712de`.

## Completed and verified

- [x] Plugin candidate is dependency-injected through the existing SDK client; no host bootstrap, transport or runtime was invented.
- [x] Requests only the default-deny diagnostics capability and accepts only an opaque report ID plus accepted acknowledgement.
- [x] Nine candidate tests pass and are explicitly labelled **SIMULATED / LOCAL ONLY**.
- [x] Manifest validates against pinned Draft 2020-12 schema and semantic capability/API/runtime/inventory rules.
- [x] Payload inventory size and SHA-256 match the manifest.
- [x] Full `npm run verify:goal1` completed successfully on exact source/test/tooling commit `fd6046f8bc61c5bd690c96117f9f627fb7547edb`.
- [x] Full SDK/CLI/package/example/handoff suite: **68 passed, 0 failed, 0 skipped**.
- [x] Python Draft 2020-12 and semantic checks, independent Ajv validation/fixtures, hostile ZIP generation and structural probes, starter and Foundation Demo smoke checks passed.
- [x] Diagnostics test-only packaging smoke passed: validate → package with explicit placeholder-signature option → inspect → blocked compatibility report → byte-for-byte deterministic rebuild.
- [x] Test-only package SHA-256: `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e`.
- [x] CI output explicitly recorded `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- [x] Transient test package was removed after CI; no package artifact was installed or published.

## Host integration — still blocked

- [ ] Accepted compatible Device 1 contract pin and reviewed host handoff.
- [ ] Production Android runtime composition root and plugin entrypoint wired into the host.
- [ ] Concrete host bridge, session/correlation and timeout/cancellation semantics.
- [ ] Host-owned capability grant/denial/revocation and lifecycle enforcement.
- [ ] Production package admission, publisher trust and explicit consent path.
- [ ] Host diagnostics UI and privacy-filtered report presentation.
- [ ] Controlled executable test-install route and actual install → start → interact → diagnose → stop → remove evidence.

Device 1's experimental runtime branch `work/syntax-android-plugin-runtime-isolation-v0.1` at `719b7a63dee753a28fc62eedc24fbc1372286c9a` is not an accepted production host API. Its CI run `52000650391` passed JVM tests and compiled instrumentation sources only; no emulator or physical-device execution occurred. Its own review records unwired production composition, missing package-source/consent integration, alpha JavaScriptEngine dependency and outstanding device/resource/hostile-script validation.

Device 1 contract reconciliation branch `device-1/plugin-contract-reconciliation-2026-12-26` at `7edd3331473f76f55c4aa02b848b81b4951a19e8` remains a proposal retaining host contract `0.1.0-draft` / API `1.0.0`; Device 2 remains pinned to `0.2.0-draft` / API `1.1.0`. Draft PR [#20](https://github.com/PeareMichael/Syntax/pull/20) remains open, unmerged and unaccepted.

**Decision:** No adapter or host-backed tests are implemented until Device 1 supplies the accepted compatible API and real executable host-test path. Fake-transport tests remain SDK/plugin-local evidence only. Signing, publisher enrolment, installation, merge, publication, deployment and release were not performed or authorised.

## Next action

Continue bounded, host-independent SDK/plugin quality review only where a concrete defect is evidenced. Otherwise preserve this verified candidate and wait for the Device 1 handoff; do not invent V0.8 scope or a host API.


## Device 2 publisher hardening checkpoint — 26 December 2026

- Current branch: `device-2/universal-plugin-foundation-2026-12-26`; current verified head: `406aa7b3ef9377501ee11cb1b23de7c2b6d28447`.
- Initial run [#52026700465](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026700465) exposed one privacy-test failure (Windows paths in plugin display-name text were not rejected by the simulated publisher matcher). The other 90 tests passed.
- Corrected matcher commit: `406aa7b3ef9377501ee11cb1b23de7c2b6d28447`; UTC timestamp validator correction retained from `b72ebefb14c115bb5ba6372767484f98b8fb4026`.
- Follow-up [CI run #52026724273](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026724273) passed on exact head: **91 passed, 0 failed**. Independent Ajv, Python report/schema/privacy checks, hostile ZIP checks, deferred package/streaming checks, foundation/Diagnostics generation and deterministic package reproduction passed.
- Diagnostics remains a local reference package only: placeholder signature, publisher trust not evaluated, host test blocked, hostInstallable=false. No Device 1 runtime or physical-device acceptance is claimed.
- PR #4 remains open, draft and unmerged. No APK build/sign/install, merge, external publication or release occurred.

**Next:** continue host-independent Universal Plugin Foundation conformance work and retain Device 1's accepted-host-interface gate.


## SDK disposal hardening checkpoint — 26 December 2026

- Hardened SDK `dispose()` against a throwing transport unsubscribe callback: cleanup errors are contained, only a fixed diagnostic category is emitted, and local lifecycle listeners are always cleared.
- Added a regression test covering non-throwing disposal, inactive state, zero outstanding requests, no leaked transport error text and ignored post-disposal lifecycle events.
- Implementation: `1865b37353f075d64b61e1834fa3bf6a70b683aa`; test: `9c7991855465f86c05bed139bd4c7b71390bfaa6`.
- [CI run #52027096926](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52027096926) passed on exact head: **92 tests, 92 passed, 0 failed**; all contract/schema/package checks passed.
- This remains local SDK evidence only; no Device 1 host runtime claim. PR #4 remains open, draft and unmerged.

**Next:** continue bounded SDK/template conformance review without inventing host-side timeout, cancellation or runtime semantics.


## 27 December 2026 — master-plan reconciliation and latest verified head

- Cross-device authority: `PeareMichael/Syntax/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md`, Device 1 branch `milestone/device-1-host-autonomous-remaining-work-2026-12-26`, commit `2201116c7d39984f50c73fb5fcf5e6bb1b815098`. It defines three separate gates: Device 2 foundation, Device 1 host implementation, and owner-run physical-device acceptance after explicit APK-build approval.
- Device 2 branch `device-2/universal-plugin-foundation-2026-12-26`, exact source/test head `1661af0de574235a757463f89d5e76b34f7ff16d`; PR #4 remains open, draft and unmerged.
- SDK request-ID factory exceptions are now contained and returned as a fixed safe rejected promise. Regression test verifies no synchronous throw, no message dispatch, no pending request leak and no secret text in the error stack.
- Implementation `d5dda85661d4bc8faa17e7803b851c812069b891`; test `1661af0de574235a757463f89d5e76b34f7ff16d`.
- Exact-head CI [52031339059](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031339059) **SUCCESS**: **97 tests passed, 0 failed**. Contract/semantic validation, Diagnostics report schema/privacy fixtures, independent Ajv, hostile ZIP, deferred package/streaming checks and starter/Diagnostics generation/package reproducibility passed.
- Test-only Diagnostics package digest: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`; placeholder signature, publisher trust not evaluated, host test blocked, hostInstallable false.
- Contract mismatch remains unresolved: Device 2 candidate `0.2.0-draft` / API `1.1.0` pinned to `293baa3555d3292b93427fbc203b01d3415c805f`; Device 1 current production baseline remains `0.1.0-draft` / API `1.0.0` in its open draft integration/preflight records. Device 1 PR #20 is only a proposal; no accepted migration exists.
- Host runtime, real install, capability enforcement, host Diagnostics execution and physical-device acceptance remain **BLOCKED**. No APK, signing, trust enrolment, merge, external publication, deployment or release.

**Next:** continue bounded host-independent SDK/template review under the master plan. Do not invent Device 1 host semantics or alter the immutable contract snapshot.


## 27 December 2026 — hostile host-object containment

- SDK inbound response processing now contains exceptions thrown by malformed host response objects, including hostile accessor/proxy behaviour. Affected pending requests are rejected with fixed `INVALID_MESSAGE` text; no untrusted exception text is exposed and pending requests are not stranded.
- Regression test verifies callback non-throwing behaviour, safe rejection, zero outstanding requests and no secret leakage.
- Source/test commits: `695e400eed00030f4cd688b0d6a921e1d959b92a`, `d5de6510d46a909e4756c2dcde8a91236ba410cf`, `b6f4fda560176f5ba5dde5f5832de1f89a9f4d3c`.
- Intermediate CI on `695e400...` failed because the try/catch closure was incomplete; corrected in `d5de651...`. The corrected implementation passed 97/97; final exact-head CI [52031711831](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031711831) passed **98/98**.
- Exact current source/test head: `b6f4fda560176f5ba5dde5f5832de1f89a9f4d3c`. Diagnostics package digest remains `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`, but is test-only, placeholder-signed, untrusted and not host-installable.
- Contract review: `docs/DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md` contains the exact cross-device deltas; Phase 1 remains blocked pending owner acceptance of one common contract pin.
- PR #4 remains open, draft and unmerged. No APK, signing, installation, trust enrolment, merge, publication, deployment or release.


## 27 December 2026 — panel input validation

- `presentPanel` now validates its argument before destructuring, so `null` and `undefined` produce a rejected `INVALID_PARAMS` promise instead of a synchronous TypeError.
- Added a regression test confirming both inputs fail safely without dispatch or pending-request creation.
- Implementation: `352835aed676bf763fda164b834018a6f16a947e`; test: `b8f53aa953c26c10e36617028c460097fee76862`.
- Exact-head CI [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841) passed **99/99 tests** and all contract/schema/privacy, independent Ajv, hostile ZIP, deferred package/streaming and generator/package smoke checks.
- Current tested source/test head: `b8f53aa953c26c10e36617028c460097fee76862`. Diagnostics remains a test-only placeholder package and host testing remains blocked.


## 27 December 2026 — SDK panel-input exception containment

- Reviewed exact-head CI run [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841): SUCCESS, **99/99 tests**, 0 failed, 0 skipped. All contract, Diagnostics schema/privacy, independent Ajv, hostile ZIP, deferred package/streaming and package reproduction checks passed.
- Evidence-backed issue: `presentPanel(input)` validated ordinary values but destructured caller-supplied properties without containing exceptions from accessor properties or revoked/hostile Proxy objects. This could produce a synchronous throw rather than the SDK's Promise-based validation error.
- Implementation commit: `5e8d83d3d3f1ab5a91dac8f984599893af820aa6`; public input inspection is now guarded and rejects such failures with fixed `INVALID_PARAMS` text. No untrusted exception text is returned.
- Regression test commit: `28c2731f46e55d34dfb63a201366a037b0a2d756`; covers a throwing getter, a throwing Proxy getter and a revoked Proxy. Each case must reject asynchronously, dispatch no transport request and leave zero outstanding requests.
- Exact-head CI [52032150004](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032150004) **SUCCESS**: **100 tests passed, 0 failed, 0 skipped**. Contract/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP structural probe, deferred package/streaming checks, starter/Diagnostics smoke and deterministic test-package reproduction passed.
- Test-only Diagnostics package remains `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`; placeholder signature only, publisher trust not evaluated, host test blocked, `hostInstallable=false`.
- Branch head at this checkpoint: `28c2731f46e55d34dfb63a201366a037b0a2d756`. PR #4 remains open, draft and unmerged. No host adapter, contract change, signing, installation, merge, publication, deployment or release was performed.

**Next:** continue bounded SDK/API conformance review from the verified head. Preserve the Device 1 accepted-contract and real-host-interface gate.


## 27 December 2026 — safe diagnostic conversion hardening

- Further SDK review found that `toSafeDiagnostic(error)` could itself throw when given a hostile Proxy wrapping a `SyntaxPluginError`: the `instanceof` check or `error.code` access can invoke a throwing proxy trap.
- Implementation commit: `7cd7d2abff0afc3b78d261c3a4f7eade5edcef9d`; conversion now contains inspection exceptions and returns the fixed `INTERNAL_ERROR` diagnostic.
- Regression test commit: `1219d3a568a603b3301bea33be81c767f5f005b6`; covers a proxy that throws when `code` is read and a revoked proxy. Both must return the fixed safe diagnostic without throwing or exposing the seeded secret.
- Implementation exact-head CI [52032277215](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032277215) **SUCCESS**: **100 tests passed, 0 failed, 0 skipped**.
- Regression-test exact-head CI [52032288746](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032288746) **SUCCESS**: **101 tests passed, 0 failed, 0 skipped**. Full contract/semantic validation, Diagnostics schema/privacy, independent Ajv, hostile ZIP, deferred package/streaming and starter/Diagnostics package smoke checks passed.
- Latest verified source/test head: `1219d3a568a603b3301bea33be81c767f5f005b6`. PR #4 remains open, draft and unmerged. No host integration, contract change, signing, installation, merge, publication, deployment or release.

**Next:** continue bounded host-independent SDK review; retain the accepted Device 1 contract and production host-interface gate.


## 27 December 2026 — immutable lifecycle event delivery

- **Finding:** The SDK validated lifecycle events and updated its local lifecycle/grant state before notifying listeners, but passed the same host-supplied mutable event object to every listener. An earlier listener could mutate nested start-event capability entries or session context, causing later listeners to observe altered event data. This was a plugin-side event-delivery integrity issue; it did not grant host authority, but it made listener order observable and unreliable.
- **Implementation:** `packages/sdk/src/index.js` now creates a detached, frozen lifecycle snapshot after validation and state processing. All supported event parameter fields are copied explicitly; start-event capability entries and their array are frozen. Every registered listener receives the same immutable snapshot. Listener mutation attempts are contained as `lifecycle-listener-error`, and later listeners still run.
- **Implementation commit:** `3a8e94e13aa680aad6146830ebd723296910e4f4`.
- **Regression test commit:** `cbff72104334383b9d836100fa7dfaf3ed8482b4`. Test proves the first listener cannot mutate session context or granted-capability entries and the next listener observes the original frozen values.
- **Type declaration commit:** `87085930a024f8750e90099be9fe1df61de8c967`. Lifecycle event fields and parameter record are marked readonly in the public TypeScript declarations.
- **Design documentation commit:** `57889dbf3c822448c1fb4946769b7c105e089673`. SDK API design now specifies immutable lifecycle event delivery and clarifies that it is not host authentication or an authority boundary.
- **Latest code/design commit:** `57889dbf3c822448c1fb4946769b7c105e089673`; source, test, declaration and design documentation were fetched from the branch and read-back verified. Subsequent evidence-documentation commits advance the implementation branch tip without changing SDK code; resolve the live SHA from the GitHub branch ref rather than treating a documentation SHA in this file as the current tip.
- **CI status:** At the time of this record, GitHub Actions returned no workflow run and no check run for the exact new head; combined commit status is pending with zero statuses. **The new regression test and full CI have not yet been executed/verified.** Previous 103/103 result applies only to the earlier exact source/test head `d311a63c00bb05becb95c8e1840782062a407136`; it must not be carried forward as validation of this change.
- **Next verification:** Obtain an exact-head workflow run for `57889dbf3c822448c1fb4946769b7c105e089673`; inspect all job conclusions and test counts. Repair any failure, rerun full CI, then read back the resulting evidence in this progress record and Start Here pointer.
- **Boundaries:** No Device 1 code, host API contract, schema, capability authority, transport protocol, package signing, publisher trust, APK, installation, merge, publication, deployment or release was changed. PR #4 remains open, draft and unmerged.


### Documentation/read-back reconciliation

- Progress record update: `97104dca9c3b83d1912e9fe786dee497c014f3c0`.
- Start Here clarification: `9699dc38965e26b1d8fcd51a391f8dea13f1f4d7`.
- Final Start Here clarification: `8c6aebdf64f109abb9335d697ee8c3d0da897c64`.
- The live implementation branch ref is authoritative for its current SHA; this progress file is itself committed on that branch and must not attempt to pin its own resulting commit SHA.
- Exact source/test commits remain `3a8e94e13aa680aad6146830ebd723296910e4f4` / `cbff72104334383b9d836100fa7dfaf3ed8482b4`.
- Exact-head Actions workflow was not dispatched; current CI status remains pending with no check runs. The connected GitHub action set in this session does not expose workflow dispatch. Do not treat the previous 103-test run as evidence for this new regression.


> **Historical checkpoint — superseded:** The no-dispatch/no-check-run statement below described an earlier SHA only. Subsequent exact-head CI runs are available; latest verified source/test head is `da3bee3f188c778be40fa40b7e1222da2431dea9`, CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409), **143 passed / 0 failed / 0 skipped**. See the latest qualification section at the end of this file.

### Exact-head CI dispatch blocker and source-level review — 27 December 2026

- Reconfirmed live implementation branch head: `311b005a26128f160668d8918d979f24ec5c6c04`. PR #4 head matches this SHA; PR remains open, draft and unmerged.
- Queried Actions runs for this exact SHA with event `pull_request`: **zero runs**. Queried combined commit status: **zero statuses**. This is not a failed test run; the new lifecycle snapshot regression test and full Goal 1 suite remain unexecuted/unverified.
- Confirmed workflow `.github/workflows/contract-conformance.yml` is active and declares `workflow_dispatch`; it runs Python contract/semantic validation, Diagnostics report schema/privacy fixtures, independent Ajv, hostile ZIP generation and Commons Compress probe, deferred package/streaming validation, and `npm run verify:goal1`.
- Dispatch blocker: the connected GitHub action set exposes read operations and selected rerun operations, but no workflow-dispatch action. The repository fetch action is GET-only. No dispatch was submitted and no alternate write route was attempted. GitHub documents workflow dispatch as a POST endpoint requiring Actions write permission; that capability is not available through the connected action surface in this session.
- Safe source-level review: fetched and read back the SDK implementation, regression test, TypeScript declarations, API design note and workflow at the live branch. The snapshot explicitly copies each validated lifecycle event shape, freezes the event and params, and deep-freezes the `lifecycle.start` capability array and entries. The regression test covers listener mutation isolation and frozen values. No source defect was established by this read-only review; no speculative code change was made without executed tests.
- Type-surface follow-up: `PluginLifecycleEvent.event` remains typed as generic `string`, and `params` as `Readonly<Record<string, unknown>>`. Consider a discriminated event union with event-specific readonly params and a readonly capability-entry array in a separate tested change; this is API ergonomics/type precision, not a demonstrated runtime defect.
- **Required next action:** manually dispatch the active workflow from [GitHub Actions](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/workflows/contract-conformance.yml) on the implementation branch at the exact head above (or provide an authorised Actions-write dispatch route). Then verify the run's checked-out SHA, all job steps and full Goal 1 count; repair and rerun any failures. Do not report success until exact-head evidence is read back.
- Boundaries unchanged: no Device 1 source or host authority, contract migration, signing, trust enrolment, APK build/install, publication, deployment, release or merge. PR #4 remains draft/open/unmerged.


### Follow-up verification attempt — 27 December 2026

- Rechecked exact-head workflow runs for both `push` and `pull_request`: no runs returned. Rechecked combined commit status: no statuses returned.
- The workflow definition at the requested source head confirms `workflow_dispatch` and the complete Goal 1 pipeline. Tool discovery confirms this session has run inspection/rerun actions but no dispatch action; no run exists to rerun. **CI remains NOT RUN / NOT VERIFIED** for the lifecycle snapshot regression and full Goal 1 suite.
- Additional read-only review covered all five lifecycle event schemas, explicit per-event snapshot copies, state/grant transitions before listener fan-out, immutable start-event capability entries, listener exception isolation, the regression test and readonly TypeScript surface. No demonstrated runtime defect found; no speculative implementation edit made without test execution.
- The lifecycle event declaration still uses a generic event string and readonly unknown-valued params record. A discriminated event union is a potential type-precision enhancement, not a blocker or demonstrated defect; defer until a separately tested API change.
- A concurrent documentation update changed the progress file blob after the first attempted write; the stale-blob write was rejected with HTTP 409 and no content was overwritten. The live file was fetched again before this update.
- PR #4 remains required to stay open, draft and unmerged. All Device 1/host authority and approval boundaries remain unchanged.


### Source review continuation — 27 December 2026

- Rechecked live implementation head `116978af8577b0129f247fb04e1233375f2bcdfa`: no Actions runs for `push` or `pull_request`, and no combined commit statuses. PR #4 remains open, draft and unmerged at this exact head.
- Re-read the SDK implementation and tests around lifecycle event validation, state/grant transitions, immutable snapshot fan-out, subscription setup, request dispatch, and disposal. The snapshot remains detached and deeply frozen for the only nested lifecycle payload (start-event capability entries). Listener exceptions remain contained. No host authority or Device 1 dependency is introduced.
- Additional API-lifecycle observation: `onLifecycle(listener)` currently accepts registrations after `dispose()`; because disposal has already cleared the listener set and later events are rejected by the inactive-session guard, such a registration will never receive events, but it is retained until its returned unsubscribe closure is called. This is a bounded, plugin-local listener-retention/API-semantics edge case, not a capability or host-authority issue. Record as a candidate SDK hardening item: define post-dispose registration semantics (prefer a no-op unsubscribe without retaining the callback, or a documented synchronous error) and add a regression test before implementation. No source edit was made because exact-head test execution remains unavailable.
- Type declaration remains intentionally broad: `PluginLifecycleEvent.event: string` and `params: Readonly<Record<string, unknown>>`. A discriminated union keyed to the five supported lifecycle event names and their readonly parameter shapes would improve compile-time correctness; this is type precision, not a demonstrated runtime failure. Defer as a separately tested API change.
- CI blocker unchanged: workflow supports `workflow_dispatch`, includes all contract/schema/hostile-ZIP/package checks and complete Goal 1 suite, but connected GitHub actions have no dispatch operation and no run exists to rerun. **Exact-head CI is NOT RUN / NOT VERIFIED.** Manual dispatch against the implementation branch is still required; inspect the run's checked-out SHA, all steps, and Goal 1 totals before acceptance.
- No Device 1 files, host contracts, trust roots, signing, APK build/installation, merge, publication, deployment or release changed.


## 27 December 2026 — Phase 1 contract review and candidate fixture restoration

- Recovered the controlling Device 1 master plan and parallel plan. Device 2 remains active under SM-01 matched readiness; maintenance-only is superseded.
- Completed Device 2 consumer review of Device 1 matrix: `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md` (canonical coordination branch H-0003). The 0.1.0 host baseline and 0.2.0 candidate remain draft and unpromoted; owner acceptance is pending.
- Restored one schema-negative and eight semantic-negative manifest fixtures on separate candidate-preparation branch `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`.
- Exact candidate branch head: `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`; fixture-set blob `c2fe0572ae35ede5d72c77a12aaf490f4e5ab0f1`; Python validator blob `7f84454dba4cb74fe2e49e3d300fc9b42692816e`; Ajv validator blob `efa22bc11ebef685c88943187c4d4699ecb3a470`.
- Exact candidate CI [52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345): SUCCESS. Python Draft 2020-12/semantic validator **91 checks passed**; all nine restored vectors triggered their intended rejection rules; independent Ajv and fixture-index parity passed; 44-case hostile ZIP generation, Commons Compress structural probe and deferred package/streaming checks passed.
- The incompatible-host fixture uses minimum API 1.2.0; the exclusive-upper-bound fixture uses maximumExclusive 1.1.0, exactly equal to candidate host API, so both are valid-schema semantic negatives for API 1.1.0.
- Immutable candidate snapshot remains at `1f9d3233befd44851fcf4e8e934891b8f6a022ea`; no production pin, host code or protocol behaviour changed.
- The separate implementation-branch CI #236 retry [52044310190](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52044310190), attempt 2, passed the full Goal 1 suite **130/130** on source/test commit `612153db22f067ab24b9763bf83e542635768f0e`.
- Host tests, package trust, admission, consent, installation, runtime, host report storage and physical-device acceptance remain blocked/not run. PR #4 remains open/draft/unmerged.


## 27 December 2026 — SM-01 D2-01 re-audit and SDK terminal lifecycle regression

- Recovered the Device 1 parallel completion plan. Device 2 remains an active SM-01 workstream; the maintenance-only direction is superseded.
- D2-01 five-cycle re-audit is complete. Report: `docs/audits/SM01_DEVICE2_FIVE_CYCLE_EVIDENCE_REAUDIT_2026-12-27.md` in the canonical coordination branch. All five exact cycle CI runs and Node test counts were rechecked: 32, 44, 51, 55 and 59 passed respectively.
- New SDK test: `lifecycle subscriptions after stop or disposal are no-ops`, covering both terminal states.
- Exact source/test head: `4ffd47e551cea14f2bad30868d341bb84ca78085`; test blob `dff647633bb11f43b317c58454d98e32e6023afc`.
- Exact-head CI #253 [52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654): SUCCESS, **131 tests passed, 0 failed, 0 skipped**. Contract/semantic, Diagnostics schema/privacy, Ajv, hostile ZIP, Commons Compress, deferred package/streaming, SDK/CLI/package/example/handoff/recovery and reproducibility checks passed.
- Foundation Demo package SHA-256 `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Diagnostics package SHA-256 `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`. Both remain test-only; Diagnostics uses placeholder signature, publisher trust NOT_EVALUATED, host test BLOCKED and `hostInstallable=false`.
- Device 2 H-0003 consumer review and candidate fixture restoration are recorded in the canonical pointer. Device 1 acknowledgement and owner acceptance remain pending.
- PR #4 remains open/draft/unmerged. No host adapter, contract migration, signing, trust enrolment, APK build/install, publication, deployment or release.


## 27 December 2026 — D2-03 cross-repository automation and D2-04 timeout hardening

- D2-03: added `tools/compare_contract_snapshots.py` on candidate-preparation branch `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`; CI checks out exact Device 1 baseline commit `0d3045c28aa98aa54447e26b4c11f8924f8a515a` and compares it with Device 2 candidate base `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- Exact comparison CI #255 [52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058): SUCCESS. It confirms fixture parity, Diagnostics-only method/capability additions, resource ceiling deltas, directory/data-descriptor differences and identical publisher-statement schema. Output is READ_ONLY / NOT ACCEPTANCE.
- D2-04: added a test for host-delivered `REQUEST_TIMEOUT`, fixed safe error mapping, pending-request cleanup and late-response rejection. No SDK-local timer or host timeout policy added.
- Exact SDK source/test head `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; test blob `009ef9123f6509af100cdf591ce494f169ed46a7`.
- Exact-head CI #256 [52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): SUCCESS, **132 passed, 0 failed, 0 skipped**; full Goal 1, contract/Diagnostics/Ajv, hostile ZIP, Commons Compress, deferred package/streaming and reproducibility checks passed.
- H-0003 consumer review, H-0004 plugin-ready handoff and D2-01 five-cycle re-audit are read-back verified in the canonical Device 2 coordination branch. Device 1 consumer acknowledgement and owner acceptance remain pending.


## SM-01 D2-05 through D2-10 continuation — 27 December 2026

- **D2-05 — Package toolchain:** pinned-draft create → validate → package → inspect and boundary/hostile ZIP suite reverified. Foundation Demo package SHA-256 `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`. This is qualification against Device 2's immutable 0.2.0-draft snapshot only; Device 1 has not accepted a final host package profile.
- **D2-06 — Universal Diagnostics:** plugin now limits each SDK client/session to one report attempt per launch; repeat attempts return fixed `RESOURCE_LIMIT` without a second transport request. Test is SIMULATED / LOCAL ONLY.
- **D2-07 — Report v1 privacy/semantics:** semantic validator now requires severity counts to match the actual `recentErrors` severity distribution exactly. Added `invalid-severity-counts.json`, which passes schema shape but must fail semantic validation.
- **D2-08 — Publisher interface simulation:** added tests proving approval is bound to the exact sanitised report digest and malformed idempotency keys are rejected before provider invocation. These are reference-model tests only; no credentials or real provider calls.
- **D2-09 — Reproducible artifacts/provenance:** exact CI #260 regenerated Foundation Demo and Universal Diagnostics from the shared template. Diagnostics package SHA-256 `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`; byte-for-byte reproducibility passed across separate output directories. Provenance record: `docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json`, blob `c91bf95682fa50fdecc85c27a52729dc103833bf`.
- **D2-10 — Five-cycle records:** D2-01 re-audit remains verified; all five original cycle CI totals are preserved. Goal 1 is still incomplete because real host lifecycle acceptance is blocked.
- Exact source/test head: `a6ba5b1407476dd566ba263a507e022c94976a4c`; exact CI [#260 / 52047635657](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047635657): **SUCCESS**, 135 passed, 0 failed, 0 skipped.
- D2-07 validator/fixture exact head `eebe2d846c8f5fb376ca5fd71b310c6dbfd23cda`; CI #258 [52047572810](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047572810): SUCCESS, 132/132.
- D2-06 one-request limit exact head `bcd5a0a2036e772ab109ced773e2e78107b2f7a6`; CI #259 [52047603576](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047603576): SUCCESS, 133/133.
- All fake transports, fake publisher adapters and package reference validators remain local/simulated. Signature is `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, `hostInstallable=false`.


## 27 December 2026 — D2-05 through D2-10 qualification follow-up

- Exact plugin source/test head: `4635b28e07c8a4ed83a97b5cbb76011f819b5d55`.
- Exact-head CI #267 [52048609776](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048609776): **SUCCESS — 138 passed, 0 failed, 0 skipped**. Python report semantic/privacy fixtures, independent Ajv, hostile ZIP structural probe, deferred package/streaming checks and complete Goal 1 suite passed.
- D2-05 package-profile boundary tests: exactly 61 payload files accepted and inspected as 64 ZIP entries; 62 payload files rejected by manifest validation before archive creation. This qualifies only the immutable Device 2 `0.2.0-draft` candidate, not the final Device 1 host profile.
- D2-07 privacy: new schema-valid semantic-negative fixtures reject a bare IPv4 endpoint and a MAC hardware identifier in report display text. Python semantic validation and the publisher reference model both reject these values.
- D2-08 publisher simulation: the added test proves these sensitive values are rejected before any provider call. No real provider, credentials or publication was used.
- D2-09: CI #267 regenerated and inspected the reference packages; Foundation Demo SHA-256 `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics SHA-256 `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. Updated provenance records the exact source/test head, run, schema and privacy fixture blobs.
- D2-10: five-cycle evidence remains audited, but actual host install/lifecycle acceptance remains blocked; Gate B / matched readiness is not claimed complete.
- CI #266 exposed two assertions in the newly added boundary test that incorrectly read the build output instead of the inspector output and expected a numeric schema error message. The test was corrected; CI #267 is the passing exact-head evidence. The failed run remains visible in history.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. H-0003/H-0004 consumer acknowledgement and owner acceptance remain pending. No final host profile, production pin, host API/test route, signing, installation, APK, publication, deployment or release is claimed.


## Superseding exact-head qualification — CI #270 — 27 December 2026

- Latest verified plugin source/test commit: `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`.
- Exact-head CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): **SUCCESS — 140 passed, 0 failed, 0 skipped**. This supersedes CI #267 as the latest source/test acceptance checkpoint; #267 remains a valid earlier checkpoint.
- D2-05 package boundary evidence now covers: 61 payload files accepted / exactly 64 ZIP entries; 62 payload files rejected before archive creation; a single 5 MiB file accepted; 5 MiB plus one byte rejected before archive creation. All are qualified against the immutable Device 2 0.2.0-draft candidate only.
- D2-07 report privacy fixtures additionally reject `content://` and FTP URI schemes, UNC paths, and named DNS endpoints with ports, alongside bare IPv4 addresses and MAC hardware identifiers. The Python semantic validator passes every added schema-valid negative fixture.
- D2-08 simulated publisher checks reject these URI/path/network identifier classes before invoking the provider. No real provider or credentials are used.
- D2-09 CI #270 regenerated and inspected both packages with unchanged SHA-256 values: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. Provenance now pins the exact source/test commit, CI run, schema and all seven newly added semantic-negative report fixture blobs.
- CI #268 and #269 failed on two test-harness defects: the 5 MiB rejection assertion expected prose not emitted by JSON Schema, and an escaped UNC test literal caused a JavaScript syntax error. Both were corrected in `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`; CI #270 proves the repaired tests pass. Failed runs remain visible.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. H-0003/H-0004 consumer acknowledgement, Device 1 owner acceptance, final package profile, accepted host APIs and host test route remain pending. No host/runtime/device acceptance, signing, installation, APK, publication, deployment or release is claimed.


## Latest exact-head plugin-side verification — CI #283 — 27 December 2026

- Exact source/test head: `7fb810f43ff05f5f2f323d6876acbe43574a14f2`.
- Exact-head CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693): **SUCCESS — 141 passed, 0 failed, 0 skipped**. Both the Python semantic validator and independent publisher reference-model tests passed the new IPv6 and internal-DNS cases.
- D2-07/D2-08 privacy additions: the report semantic validator now parses IPv6 candidates with Python's `ipaddress` implementation (avoiding timestamp false positives); the simulated publisher rejects compressed/bracketed IPv6 and internal DNS endpoint suffixes before provider invocation. DNS suffix matching remains bounded to known public and private/internal suffixes so dotted plugin IDs such as `com.syntax.diagnostics` are not falsely rejected.
- New schema-valid negative fixture: `invalid-ipv6-endpoint.json`, blob `979bc7510f596434908d13d6d3beda2a18fde8c8`. The complete report privacy suite passed in CI #283.
- This supersedes CI #270 as the latest plugin-side verification checkpoint. Earlier failed CI #274–#281 attempts exposed and corrected test-harness/regex defects; those runs remain visible and are not counted as passes.
- Package boundary evidence and reproducible package SHA-256 values remain unchanged; the immutable Device 2 `0.2.0-draft` candidate is still not a final accepted host profile.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. Device 1 consumer acknowledgement/owner acceptance, final package profile, host APIs and host test route remain pending. No host/runtime/device acceptance or release is claimed.


## D2-05 aggregate expanded-size evidence carried into CI #283 — 27 December 2026

- The package inspector's aggregate expanded-payload boundary was added in source/test commit \`fbd47c1f290d0ee0f1945d9914daedc59086afd0\` and is included in latest source/test head \`7fb810f43ff05f5f2f323d6876acbe43574a14f2\`.
- CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693) reran the full suite successfully: **141 passed, 0 failed, 0 skipped**.
- Exactly 25 MiB (26,214,400 bytes) expanded payload is accepted; 25 MiB + 1 byte (26,214,401 bytes) is rejected by streaming inspection. Both generated ZIP fixtures remain below the compressed-package ceiling and within the 100:1 expansion-ratio limit.
- This complements the existing 61/62 payload count, 64 ZIP entry, and 5 MiB / 5 MiB + 1 byte individual-file tests. It remains draft-candidate-only evidence, not acceptance of Device 1's final host profile.
- Latest privacy coverage also includes parsed IPv6 endpoint rejection and bounded internal DNS suffix matching; publisher reference-model rejection occurs before provider invocation.
- Package SHA-256 values remain Foundation Demo \`df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b\` and Universal Diagnostics \`2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da\`. No signature, trust, host installation or runtime acceptance is implied.



## Latest exact-head verification — CI #288 — 27 December 2026

- Latest plugin source/test head: `d1d30990e248a82a614bec565c248a7a45e9c884`.
- Exact-head CI #288 [52049953248](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049953248): **SUCCESS — 142 passed, 0 failed, 0 skipped**.
- D2-05 now explicitly qualifies the compressed package ceiling: a structurally valid candidate ZIP whose compressed archive exceeds 25 MiB is rejected at the package-size preflight before ZIP parsing. The test uses five 5 MiB deterministic pseudo-random payloads so the archive exceeds the 25 MiB ceiling. Together with the earlier tests, coverage includes 61/62 payload-file count, 64 ZIP entries, 5 MiB/5 MiB+1 per-file, 25 MiB/25 MiB+1 expanded payload, and compressed archive size above 25 MiB.
- D2-07/D2-08 privacy tests for IPv6 and bounded internal DNS endpoint suffixes remain passing; D2-09 reference package digests remain unchanged and provenance is updated to CI #288.
- Qualification remains limited to immutable Device 2 `0.2.0-draft`; Device 1 final package profile/owner acceptance and host API/test route remain pending. PR #4 remains **OPEN / DRAFT / UNMERGED**. No host/runtime/device acceptance or release is claimed.


## Exact compressed-package ceiling qualified — CI #292 — 27 December 2026

- Latest source/test head: `9a062b574ace33f7e144c4ef1da487fc620593ab`.
- Exact-head CI #292 [52050287817](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050287817): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- D2-05 now proves both sides of the compressed package limit: an archive exactly 25 MiB is accepted, while an archive greater than 25 MiB is rejected before ZIP parsing. The same suite still passes exact 25 MiB expanded-payload acceptance and +1-byte rejection, per-file and file-count boundaries.
- CI #290 failed because the new exact-size fixture emitted invalid strict JSON; the fixture now emits the exact manifest bytes without an unnecessary trailing escape sequence. CI #292 verifies the corrected test. The failed attempt remains visible in history.
- The tested package profile remains immutable Device 2 `0.2.0-draft` only. No final host profile or Device 1 acceptance is claimed; PR #4 remains open/draft/unmerged.


## Latest exact-head verification — CI #292 — 27 December 2026

- Exact Device 2 source/test head: `9a062b574ace33f7e144c4ef1da487fc620593ab`.
- Exact-head CI #292 [52050287817](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050287817): **SUCCESS — 143 passed, 0 failed, 0 skipped**. Python semantic/privacy validation, independent Ajv, hostile ZIP structural corpus, package inspector and full Goal 1 suite all passed.
- The compressed-package boundary fixture generator now emits a manifest byte sequence without a trailing newline, matching the package generator's canonical manifest bytes and digest calculation. CI #292 verifies the corrected exact head.
- Foundation Demo SHA-256 remains `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics SHA-256 remains `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. CI regenerated and inspected both; local/reference inspection only.
- Provenance file `docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json` now pins source/test head `9a062b574ace33f7e144c4ef1da487fc620593ab`, run #292 and 143/143 tests.
- This supersedes CI #288 as the latest plugin-side source/test verification checkpoint. Earlier failures and dependency/tooling retries remain in CI history and are not counted as passing runs.
- Host install/lifecycle acceptance remains **BLOCKED — Device 1 dependency**. Signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, `hostInstallable=false`. The 0.2.0-draft contract remains unaccepted and unpinned; PR #4 remains open/draft/unmerged.


## Latest exact-head confirmation — CI #295 — 27 December 2026

- Exact source/test head: `093393e1a8b3cd73adb11dbe947b6a00fbf17151`.
- Exact-head CI #295 [52050438247](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050438247): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- The exact 25 MiB compressed archive acceptance, greater-than-25 MiB preflight rejection, 25 MiB expanded payload boundary, per-file ceiling and 61/62 payload count tests all passed on this corrected head.
- CI #293/#294 exposed a nested Python/JavaScript newline-escaping defect in the exact-size fixture; the fixture now constructs valid strict manifest bytes without embedding a broken string literal. Those failed runs remain visible; #295 is the passing exact-head evidence.
- Device 2 remains qualified only against the immutable `0.2.0-draft` candidate. Final host profile, paired host acceptance and Device 1 owner approval remain pending. PR #4 remains open/draft/unmerged.


## Latest URI privacy edge-case verification — CI #301 — 27 December 2026

- Exact source/test head: `da3bee3f188c778be40fa40b7e1222da2431dea9`.
- Exact-head CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- D2-07 and D2-08 now explicitly reject single-character URI schemes (`x://`), single-slash file URIs (`file:/`), and their matching path disclosures. The Python semantic validator and simulated publisher both passed the added cases. The report privacy provenance now pins ten schema-valid semantic-negative fixture blobs.
- This is plugin-side report/publisher validation only. No Device 1 host report generation, broker, provider or runtime is tested or accepted. Immutable contract pins and final host-profile blocker remain unchanged; PR #4 remains open/draft/unmerged.


## Latest D2-05 strict ZIP layout and D2-07/D2-08 opaque-URI privacy — CI #304 — 27 December 2026

- Exact source/test commit: `0ce4429d40f328403d638a3d542469e0e413936c`.
- Exact-head CI #304 [52052635582](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52052635582): **SUCCESS — 144 passed, 0 failed, 0 skipped**.
- D2-05 strict package inspection now rejects unreferenced bytes between local ZIP entries and between the last local entry and the central directory. Adversarial tests insert padding at both locations; the inspector rejects both. Existing checks still reject overlapping entries, prepended/trailing bytes, ZIP64, multi-disk archives, malformed extra fields, local/central header mismatches, descriptors, encryption, unsupported compression and resource-limit violations.
- CI #303 recorded one failed test-harness assertion: the fixture incorrectly expected a gap in a canonical contiguous archive. The assertion was corrected to insert at the exact adjacent-entry boundary; CI #304 passes the corrected test. The failed run remains visible and is not counted as a pass.
- D2-07/D2-08 semantic and publisher reference-model checks now reject opaque URI values without slash delimiters, including `javascript:alert(1)` and `data:text/plain;...`. Publisher rejection remains before provider invocation; no real provider or credentials were used.
- CI #304 reverified reproducible package outputs. Foundation Demo SHA-256 remains `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics remains `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`.
- Provenance pins this source/test commit, CI #304, the opaque-URI fixture and validator/publisher/package test blobs. Candidate remains immutable Device 2 `0.2.0-draft`; host profile accepted=false, contract owner accepted=false, productionPinned=false, signature placeholder only, publisher trust not evaluated, hostInstallable=false.
- Device 1 consumer review and H-0003/H-0004 acknowledgement remain pending. Final host profile, accepted host APIs and executable host test route remain blocked. No host, runtime, device, signing, install, publication or release acceptance is implied.


## D2-05 / D2-07 / Phase 1 consumer-side evidence — CI #310 — 27 December 2026

- Exact source/test commit: \`4f3fd5c9b13fdf7d6fa85cbff5b1fb68fc99c219\`.
- Exact-head CI #310 [52053151834](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52053151834): **SUCCESS — 154 passed, 0 failed, 0 skipped**.
- D2-05 strict package inspection now rejects unreferenced bytes between ZIP local entries and before the central directory; crafted raw-ZIP tests cover both gaps. Existing overlap, prepended/trailing data, central/local metadata, ZIP64, compression, path, symlink, expansion and resource-boundary checks remain passing.
- D2-07/D2-08 report privacy now rejects opaque URI schemes including \`javascript:\` and \`data:\` in both semantic report validation and the publisher reference model, before simulated provider invocation.
- Device 1 Phase 1 matrix listed nine prior negative manifest fixtures omitted from the immutable 0.2.0-draft fixture index. Device 2 has added nine named, schema/semantic rejection subtests to \`tools/test/manifest-cli.test.js\` as equivalent plugin-side test coverage. The immutable fixture index and candidate contract blobs were not changed; this is an explicit test disposition, not a claim that the original fixtures were restored.
- Consumer-side disposition: the candidate's stricter 61-payload / 64-entry / 25 MiB expanded profile and data-descriptor prohibition are enforced by Device 2 package tooling. Device 1's 0.1.0 source mismatch (200 payloads, 205 entries, 50 MiB expanded, descriptor acceptance and packageName mapping) remains Device 1-owned and unresolved. Device 2 does not alter Device 1 code or promote the candidate.
- The 0.2.0-draft snapshot remains immutable; \`ownerAccepted=false\`, \`productionPinned=false\`, and \`hostProfileAccepted=false\`. H-0003/H-0004 acknowledgement, explicit owner acceptance, accepted host APIs and executable host test route remain outstanding. D2-10 matched readiness remains **NOT READY**.
- Intermediate CI #306–#309 failures were test-fixture/assertion construction issues during the new negative-case work; the corrected exact head is CI #310 above. These failed runs are retained in GitHub Actions history and are not counted as passing evidence.



## New minimal host-test plugin and Diagnostics continuation — CI #314 — 27 December 2026

- Added a dedicated ordinary non-Diagnostics plugin at `plugins/minimal-host-test/plugin/main.js`, exported as `runMinimalHostTest(client)`. It uses only the injected SDK client and requests only `ui.panel.present@1`; it performs one bounded panel presentation and defines no host bootstrap or transport.
- Added `tools/test/minimal-host-test.test.js`; the focused test verifies exactly one expected panel call through the injected client.
- Added `tools/smoke-minimal-host-test.mjs` and wired it into `npm test` / `npm run verify:goal1`. The smoke generates from the universal template, validates the manifest and inventory, packages with the explicit test-only placeholder option, inspects the archive, emits a blocked compatibility report, and requires byte-identical output across independent directories.
- Minimal plugin identity: `org.example.syntax.host-test` v`0.1.0`; package SHA-256: `2c3596eb262b440e0693a61aed3c1bc0c0e678e0723c473b02e1060adb9ac32e`.
- Minimal package status: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`; publisher trust `NOT_EVALUATED`; host test `BLOCKED`; `hostInstallable=false`. The archive is transient CI output and is not installed or published.
- The same exact-head workflow reran the Universal Diagnostics package smoke: deterministic package SHA-256 remains `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`; schema/privacy fixtures and local packaging passed. Diagnostics remains placeholder-signed and host-blocked.
- Workflow `.github/workflows/contract-conformance.yml` now triggers on `plugins/**` and the dedicated minimal-plugin smoke script, so future changes to this plugin are included in exact-head verification.
- Exact tested branch head: `cecd7bd8e71ca5f7bd87f9997852fd292a0c700f`; CI #314 [52187847441](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52187847441): **SUCCESS — 155 passed, 0 failed, 0 skipped**. Python schema/semantic checks, Diagnostics privacy, independent Ajv, hostile ZIP/Commons Compress, deferred package checks, SDK TypeScript, all unit tests and all package smoke checks passed.
- The first smoke attempt exposed that the CLI `create` and `validate` commands emit human-readable output rather than JSON. The smoke was corrected to parse only the JSON-producing package/inspect/report commands. CI #314 is the passing exact-head result; earlier failed attempts are not counted.
- Full handoff: `docs/handoffs/DEVICE2_MINIMAL_HOST_TEST_PLUGIN_HANDOFF_2026-12-27.md`.
- Five-cycle interpretation is unchanged: Cycles 1, 2 and 4 verified complete; Cycle 3 local preparation complete but real host install remains blocked; Cycle 5 local hardening complete but host acceptance remains blocked. Device 2 Gate B is not declared complete.
- Device 1 remains sole owner of production contract acceptance, host package profile, publisher trust/admission, consent, installation, runtime, capability enforcement and host report validation/storage. No Device 1 source or contract pin was changed. No signing, trust enrolment, installation, APK build/signing, merge, publication, deployment or release occurred.


## Latest minimal-plugin requalification and exact-head CI — #320 — 27 December 2026

- Exact source/test commit: `127016ba190742684eea7201a1e33263b61d26ea`.
- Strengthened `tools/test/minimal-host-test.test.js` to explicitly label the test **SIMULATED / LOCAL ONLY** and provide spy methods for diagnostics, storage and network access. The test now proves the minimal plugin invokes exactly one bounded `presentPanel` call and invokes none of the other exposed methods.
- The change triggered the full contract-conformance workflow through the `tools/test/**` path filter, confirming the path filter is active for minimal-plugin test changes.
- Exact-head CI #320 [52188182558](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52188182558): **SUCCESS**. Python contract/schema/semantic validation, Diagnostics report schema/privacy fixtures, independent Ajv, hostile ZIP generation, Commons Compress structural probe, deferred package/streaming validation and the complete `npm run verify:goal1` suite all passed.
- The test-only package smoke remains deterministic and explicitly reports `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`. No package was installed or published.
- Current branch/PR head at this checkpoint: `127016ba190742684eea7201a1e33263b61d26ea`; PR #4 remains open, draft and unmerged.
- Minimal plugin local qualification is complete. Universal Diagnostics local/plugin-side verification remains complete under the existing exact-head CI #314 evidence and the full suite rerun #320. Compatibility handoff is updated separately below.
- Gate B / matched readiness remains **NOT READY** until Device 1 and the owner accept one common immutable contract and package profile and provide the real host interfaces and executable test-install route. No real Android host test, signing, trust enrolment, installation, publication, merge or release is claimed.


## Latest Device 1 host/interface re-audit — 27 December 2026

- Re-read Device 1 PR #20 (contract reconciliation), PR #24 (explicit lifecycle/permission gate), the separate `work/diagnostics-host-runtime-v0.1` branch and `contract/diagnostics-report-v1`.
- Device 1 PR #24 exact head `8c30d0d009ccd1d805e08495a50949de4caf5bf7` has passing JVM and contract CI (#52162683161 / #52162683231; reported 233 JVM tests). It improves fail-closed permission decisions, serialised Allow/Deny/Revoke and admission/recovery checks. It explicitly does **not** yet include a runtime-session adapter/controller proving active sessions stop or in-flight operations are blocked after revocation.
- The separate Device 1 runtime branch `4bd2414f9b4e90d4ccfb4d9887c8e91ce3c19edf` contains a JavaScriptSandbox/MessagePort broker candidate pinned to Host API 1.0.0. Its inspected method allowlist contains only `ui.panel.present`, `health.summary.read`, `storage.get`, `storage.put`, and `storage.delete`; it does not contain Device 2's `diagnostics.report.present`.
- Device 1's `contract/diagnostics-report-v1` branch does define a draft 0.2.0/API 1.1.0 Diagnostics proposal with default-denied capability and foreground/user-initiated, one-request-per-launch semantics. It is a contract/specification branch, not evidence of production broker implementation or owner acceptance.
- Device 2's Universal Diagnostics manifest requires Host API minimum 1.1.0. The inspected Device 1 runtime remains at 1.0.0. The package profile also remains incompatible: Device 2's stricter 61-payload/25 MiB/no-descriptor profile versus Device 1's recorded 200-payload/50 MiB/descriptor-permitted baseline.
- Device 1 PR #20 remains open/draft; no explicit owner acceptance or common immutable production pin was found. The D2 compatibility matrix now records exact branches, commits, blobs and limits.
- **Integration disposition: HOLD.** Do not start SM-02 or create a speculative adapter. Continue contract-independent Device 2 hardening only. Gate B remains **NOT READY** pending owner acceptance, common immutable pin, Diagnostics broker/provider implementation, runtime-enforced revocation, and actual controlled host test-install route.


## Diagnostics per-launch isolation regression — CI #321 — 27 December 2026

- Added a focused **SIMULATED / LOCAL ONLY** regression proving the one-report-attempt allowance is scoped to an SDK client/launch: a completed first launch cannot consume the allowance of a later launch with a fresh SDK client; each launch sends exactly one Diagnostics request.
- Existing same-client duplicate test remains: repeated calls through one client return fixed `RESOURCE_LIMIT` and do not send a second transport request.
- Exact source/test commit: `7e6841d746e90f857027e0b01edc74442f3bec0d`.
- Exact-head full contract-conformance workflow [#321 / 52188625690](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52188625690): **SUCCESS**. Python schema/semantic and Diagnostics privacy validation, independent Ajv, deterministic hostile ZIP generation, Commons Compress structural probe, deferred package/streaming validation and complete `npm run verify:goal1` all passed.
- This verifies Device 2 plugin/client behaviour only. It does not prove Device 1 creates a fresh SDK client for every actual runtime launch; that must be confirmed in host integration after the common contract and runtime route are accepted.
- No contract, production dependency, package profile, signature, trust state or Device 1 source changed. PR #4 remains open/draft/unmerged. Device 2 Gate B remains NOT READY.


## Latest exact-head qualification — CI #322 — 27 December 2026

- Source/test head: `a4bfee2bcfe066044bf9c8fb91fa9dfd037ce058`.
- Exact push CI #322 / run `52189020932`: **SUCCESS**.
- SDK/CLI Node suite: **157 passed, 0 failed, 0 skipped**. The complete Goal 1 verification step also passed Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, deterministic hostile ZIP generation, Commons Compress structural checks, deferred package/streaming validation and template/package smoke checks.
- New regression: hostile acknowledgement Proxy and throwing `reportId` getter are rejected as a fixed `INTERNAL_ERROR`; the attacker-controlled host text is not exposed.
- Reproducible Universal Diagnostics package SHA-256 remains `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`.
- The package remains a local test artifact: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, `hostInstallable=false`, host test `BLOCKED`.

## Device 1 latest runtime candidate — compatibility remains blocked

Device 1 PR #27 now contains the integrated PMS runtime candidate at `1e3e5adffa6072162772dd98fc839c2554fc492c`, including the runtime composition root, AndroidX sandbox adapter, broker, host handlers and lifecycle stop/revoke hooks. This is newer evidence than the earlier separate runtime branch and is recorded in the compatibility matrix.

However, the PR #27 source still pins host contract `0.1.0-draft` / API `1.0.0`; its broker and capability catalogue do not expose `diagnostics.report.present@1`. Device 2 remains on `0.2.0-draft` / API `1.1.0`. PR #20 is still a draft contract proposal. Therefore no compatible Diagnostics bridge or accepted production contract is established; keep host integration blocked.

The original five-cycle evidence has been reconciled in `docs/DEVICE_2_FIVE_CYCLE_EVIDENCE_RECONCILIATION_2026-12-27.md`: 32, 44, 51, 55 and 59 passing tests in their respective exact cycle runs. The five local cycles are complete, but the original real-host install/lifecycle acceptance remains incomplete.


## Superseding security-hardening qualification — CI #324 — 27 December 2026

- Exact source/test head: `d219891493b09ff9068f0d19a05aff126292ba55`.
- Exact push CI #324 / run `52189348526`: **SUCCESS**.
- SDK/CLI Node suite: **158 passed, 0 failed, 0 skipped**. Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, deterministic hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks and complete Goal 1 verification passed.
- Security finding fixed: Diagnostics previously accessed the caller-supplied `options.detailLevel` and `client.presentDiagnosticsReport` properties outside its failure boundary. A hostile getter could reject the async function instead of returning the fixed safe diagnostic result.
- The implementation now catches both property-access failures, rejects non-object/non-function client values before WeakSet use, reads the method once and invokes it with the original client receiver. New regressions cover hostile client and options Proxies/getters, fixed `INTERNAL_ERROR` output and no secret leakage.
- New exact Diagnostics package SHA-256: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`. The prior `2da343...` digest remains valid for the earlier source version only and is superseded for the latest package.
- Provenance record updated and read back: `docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json`, now pins source/test commit `d219891493b09ff9068f0d19a05aff126292ba55`, CI #324 / run `52189348526`, 158 passing tests and the new package digest.
- Test package remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`; publisher trust `NOT_EVALUATED`; `hostInstallable=false`; host test `BLOCKED`.


## SDK security hardening and local Gate B preparation completion — CI #328

- Exact source/test head `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`; CI #328 / run `52190239832`: **SUCCESS** — 159 passed, 0 failed, 0 skipped, full Goal 1 checks passed.
- SDK inbound re-entrant queue is now capped at 64. On overflow, the session terminates fail-closed, pending requests receive fixed `RESOURCE_LIMIT`, grants/listeners are cleared and transport is detached. The regression exercises an 80-message re-entrant flood and confirms no client reactivation.
- Security audit: `docs/audits/SDK_REENTRANT_MESSAGE_QUEUE_HARDENING_2026-12-27.md`.
- Provenance record now pins source/test head, CI #328 and Diagnostics package digest `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.
- Device 2 local/plugin-side Gate B preparation is complete. Host-side matched acceptance remains blocked by Device 1's API 1.0.0 contract and missing Diagnostics host method/provider; physical-device lifecycle and revocation acceptance is not evidenced. No integration until contract acceptance and host evidence.

## Latest SDK security continuation — CI #335 — 28 December 2026

- Exact source/test head: 6d7e2d6fa4e38102c44038a261e0b815b92b2fac.
- CI #335 / run 52193280360: SUCCESS — 163 passed, 0 failed, 0 skipped; full Goal 1 verification passed.
- New SDK inbound-message hardening: strict bounded snapshots before queueing/processing (64 KiB, 2,048 nodes, depth 20, 256 members/items per container); accessor and hostile Proxy structural failures fail closed; queued data is isolated from host mutation. Existing 64-message re-entrant queue bound and subscription-time overflow cleanup remain.
- New regression coverage proves mutation-after-enqueue isolation, oversized-message termination, hostile accessor/proxy containment, and retains all prior queue lifecycle cases.
- Diagnostics package digest remains 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c; signature placeholder, publisher trust not evaluated, host test blocked and hostInstallable=false.
- Device 1 still exposes API 1.0.0 and lacks diagnostics.report.present@1; no owner-accepted API 1.1.0 migration or physical-device lifecycle evidence found. Matched Gate B remains NOT READY; SM-02 HOLD.


## SDK lifecycle listener resource hardening — CI #338 — 28 December 2026

- Source/test head: `994895516b41ad41f515d50e8a98f5ae5cc39bbb` (source blob `4ad8a5906b9b4e3466a13287aca031b848435fec`; test blob `a6419be8ee1bbc61263c15bc92b8cb35d8e42ce6`).
- Added a per-client ceiling of 64 distinct lifecycle listeners. Re-registering the same callback does not consume another slot; attempting a 65th distinct callback throws a fixed `RESOURCE_LIMIT` error; unsubscribing frees a slot. The TypeScript API declaration documents the bound.
- Closed a listener-retention gap on normal session termination: all registered callbacks receive the terminal `lifecycle.stop` event, then the SDK clears the listener set. A regression confirms unsubscribe returns false after stop because the listener has already been released.
- CI #337 / run [52197448421](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197448421): **SUCCESS — 165 passed, 0 failed, 0 skipped**; bounded listener registration and slot reuse passed.
- CI #338 / run [52197590509](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197590509): **SUCCESS — 166 passed, 0 failed, 0 skipped**; terminal-stop listener cleanup plus all Goal 1 contract/schema/privacy/Ajv/hostile ZIP/Commons Compress/deferred package, template and reproducible package checks passed.
- Universal Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`. Signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- This is bounded SDK-local evidence only. It does not change Host API 1.1.0, grant host capability, or prove Device 1 runtime/physical-device acceptance.


## Report aggregate consistency and publisher binding hardening — CI #350 — 28 December 2026

- Exact source/test head: `52e9c9e27738492019c20918807de096bb0ce168`.
- Exact-head CI #350 / run [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704): **SUCCESS — 169 passed, 0 failed, 0 skipped**; full Goal 1 verification passed.
- D2-07: detailed-report aggregate plugin-state and permission counts now cannot undercount the visible plugin/capability records. The visible list may be truncated, so aggregate totals may exceed visible counts. The wire state `not-requested` is correctly mapped to aggregate field `notRequested`.
- Added three schema-valid negative fixtures for inconsistent plugin-state counts, permission counts and not-requested permission counts. Python schema/semantic/privacy validation and independent Ajv passed.
- D2-08: the simulated host publisher now retains idempotency-key binding to report digest + destination across provider failures, and binds each consent receipt to the complete operation tuple. Same-operation retries remain allowed; conflicting reuse is rejected before provider invocation.
- Diagnostics publisher reference tests cover changed report/destination after failure and consent-receipt replay. All 169 Node tests passed.
- Audit: `docs/audits/REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md`.
- Package outputs are unchanged: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.
- This is plugin-side validator/reference-model evidence only. The Diagnostics package remains placeholder-signed, publisher trust not evaluated, host test blocked and not host-installable. Matched Gate B remains NOT READY; SM-02 remains HOLD.
