# Device 2 — Start Here

**You are Device 2: the SYNTAX plugin-side workstream.** This repository is independent from the Android browser/host repository.

## Canonical coordination instructions

Read and follow the canonical two-device operating plan in:
[`PeareMichael/Syntax/docs/coordination/TWO_DEVICE_DEVELOPMENT_SYSTEM.md`](https://github.com/PeareMichael/Syntax/blob/coordination/two-device-development-system/docs/coordination/TWO_DEVICE_DEVELOPMENT_SYSTEM.md)

That document is authoritative for ownership, branch/PR rules, contract changes, compatibility testing, artifact handoff, progress tracking and approval boundaries. If this short guide conflicts with the canonical plan, the canonical plan wins.

## Your immutable starting point

- Contract snapshot branch: `contract/0.2.0-draft-snapshot`
- Exact accepted source commit: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`
- Contract: `syntax.plugin-host 0.2.0-draft`
- Protocol: `syntax.plugin/1`
- Package format: `syntax-plugin-zip/1`
- Host API: `1.1.0`
- Device 2 handoff: [docs/CONTRACT_HANDOFF.md](CONTRACT_HANDOFF.md)

Do not edit the immutable snapshot branch. Create task branches from it (or from the latest explicitly approved Device 2 development baseline). Do not modify copied contract/schema/fixture/validator files independently.

## Device 2 ownership

You own:
1. Plugin-side SDK implementation and developer APIs.
2. Example plugin source and authoring examples.
3. Plugin package creation and inspection tooling.
4. Plugin-side conformance and compatibility tests.
5. Versioned, reproducible artifacts and compatibility reports.

You do not own:
- Android browser or browser-engine implementation.
- Host-side plugin admission, trust, permissions or lifecycle.
- Host runtime, installation authority or host UI.
- Changes to the canonical host contract.

## First implementation sequence

1. Inspect the current repository and handoff; preserve the immutable contract pin.
2. Create a dedicated development branch for the SDK foundation.
3. Write a small SDK/API design note mapped directly to the accepted contract.
4. Implement manifest parsing/validation and typed protocol models.
5. Implement deterministic package creation/inspection for `syntax-plugin-zip/1`.
6. Add valid, invalid, boundary and hostile-input tests using the pinned fixtures.
7. Add minimal example plugins and authoring documentation.
8. Produce a compatibility report naming the exact contract commit, fixture SHA, Device 2 commit and CI run.
9. Hand off a versioned artifact to Device 1 only after tests pass and the artifact digest is recorded.

Do not block on Device 1 implementing its browser. Use the pinned contract and fixtures. Do not invent host behaviour where the contract is silent; record the question for Device 1.

## Mandatory evidence for each completed task

Record:
- Task and acceptance criteria.
- Branch and exact commit SHA.
- Contract source commit and version.
- Fixture-set version and Git blob SHA.
- Commands/workflows run and pass/fail results.
- Artifact name/version and SHA-256, if produced.
- Known limitations and next integration action.

## Approval boundaries

This guide does not authorise package signing, publisher enrolment/trust, public release, production deployment, APK build/installation, or changes to the accepted contract. Do not create or expose signing secrets. Treat plugin packages and outputs as untrusted. A passing conformance suite does not prove production sandbox isolation.

**Start with the first implementation sequence above and keep the Android host workstream independent.**


## Current cross-device master plan — 27 December 2026

Before starting or resuming work, also read the single working plan:
[SYNTAX PMS Master Plan and Source of Truth](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md)

Verified plan commit: `2201116c7d39984f50c73fb5fcf5e6bb1b815098` on Device 1 branch `milestone/device-1-host-autonomous-remaining-work-2026-12-26`. This plan governs the shared PMS completion effort and supersedes conflicting older roadmaps/handoffs. Keep the three gates separate: Device 2 foundation, Device 1 host implementation, and owner-run physical-device acceptance after explicit APK-build approval.

Current Device 2 development branch: `device-2/universal-plugin-foundation-2026-12-26`. Latest verified source/test head: `1219d3a568a603b3301bea33be81c767f5f005b6`; exact-head CI run [52032288746](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032288746) passed **101/101 tests**. SDK panel-input and safe-diagnostic exception containment are included. PR #4 remains draft/open/unmerged.

The Device 2 candidate contract (`0.2.0-draft` / Host API `1.1.0`) is not yet reconciled with Device 1's recorded production baseline (`0.1.0-draft` / API `1.0.0`). Do not migrate the contract or invent host APIs until an accepted common pin and real host interfaces are supplied.


For the unresolved host/plugin contract delta, use the [Device 1 ↔ Device 2 Contract Reconciliation Matrix](DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md). It records exact immutable pins and compatibility-impacting changes. Treat Phase 1 as blocked until the owner accepts one common contract; do not independently edit contract snapshots.


## Latest SDK lifecycle delivery improvement — 27 December 2026

- Implementation branch: `device-2/universal-plugin-foundation-2026-12-26`.
- Latest code/design commit: `57889dbf3c822448c1fb4946769b7c105e089673`. Resolve the current branch tip from the live GitHub branch ref; subsequent documentation commits advance the ref without changing SDK code.
- Change: lifecycle notifications are copied into a detached immutable snapshot before listener fan-out. Start-event capability entries and the containing array are frozen. A listener cannot mutate data observed by subsequent listeners.
- Source commit: `3a8e94e13aa680aad6146830ebd723296910e4f4`.
- Regression test commit: `cbff72104334383b9d836100fa7dfaf3ed8482b4`.
- Type declaration commit: `87085930a024f8750e90099be9fe1df61de8c967`.
- Design documentation commit: `57889dbf3c822448c1fb4946769b7c105e089673`.
- Evidence state: source/test/declaration/design files have been read back from the branch. Exact-head CI is **pending / not yet observed**; there are currently zero workflow runs and zero check runs for this SHA. Do not cite the previous 103-test run as validation of this new change.
- Next: run exact-head full CI, inspect logs and test totals, repair any failures, then update this pointer with verified results.
- PR #4 remains open, draft and unmerged. Do not merge or alter host-contract, signing, trust, APK, installation or release boundaries.


### Documentation read-back after lifecycle snapshot work

- Progress evidence update commit: `97104dca9c3b83d1912e9fe786dee497c014f3c0`.
- Start Here evidence update commit: `9699dc38965e26b1d8fcd51a391f8dea13f1f4d7`.
- Both documentation files were fetched again from the implementation branch and their lifecycle-snapshot evidence and CI-pending warnings were verified.
- The current branch tip is authoritative from the live GitHub branch ref; this file and subsequent progress updates are committed on that branch. The latest code/test change remains source `3a8e94e13aa680aad6146830ebd723296910e4f4` plus regression test `cbff72104334383b9d836100fa7dfaf3ed8482b4`.
- No workflow dispatch capability is available in the connected GitHub actions for this session. The workflow file permits `workflow_dispatch`, but no dispatch was submitted. The new exact-head CI is therefore still pending, not failed and not passed. Run it from the repository Actions page using the SYNTAX Plugin Contract Conformance workflow, or after an authorised workflow trigger is available.


### Current CI dispatch blocker — 27 December 2026

- Exact requested implementation head: `311b005a26128f160668d8918d979f24ec5c6c04`; no Actions run or commit status exists for this SHA.
- The active `SYNTAX Plugin Contract Conformance` workflow supports `workflow_dispatch`, but no dispatch action is exposed by the connected GitHub tools. No run was started; tests remain **pending / unverified**, not passed and not failed.
- Source-level review found no demonstrated runtime defect in the immutable lifecycle snapshot. A TypeScript precision follow-up (event-discriminated union and deeply readonly start-event capability list) is noted in the progress record.
- Dispatch the workflow manually from [Actions](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/workflows/contract-conformance.yml) against the exact branch head, then verify checked-out SHA, all job steps and complete Goal 1 result before acceptance.
- PR #4 remains open, draft and unmerged; Device 1 and all signing, installation, APK, publication, deployment and release boundaries remain unchanged.


### Follow-up exact-head CI status — 27 December 2026

Rechecked both push and pull-request workflow runs and combined commit status for the requested Device 2 head: none exist. The workflow supports manual dispatch and includes full Goal 1, but no dispatch action is available in this session and there is no existing run to rerun. Lifecycle snapshot source/test review found no demonstrated runtime defect. Exact-head CI remains **not run/not verified**; manually dispatch against the requested head and inspect all job/test evidence before claiming acceptance. Keep PR #4 open, draft and unmerged.


### Source review continuation and CI gate — 27 December 2026

At implementation head `116978af8577b0129f247fb04e1233375f2bcdfa`, exact-SHA push and pull-request run queries and combined status remain empty. Manual dispatch is configured in the workflow and runs the complete Goal 1 suite, but this session's GitHub actions have no dispatch operation. Exact-head CI is **NOT RUN / NOT VERIFIED**. Continued read-only review confirmed detached immutable lifecycle snapshots and listener exception containment. It also identified a small SDK follow-up: `onLifecycle` currently retains a listener registered after client disposal even though it can never receive events; define and test post-dispose registration semantics before changing it. The public lifecycle event TypeScript type is also generic rather than a discriminated union; this is a type-precision enhancement. No code was changed without executed regression tests. Keep PR #4 open, draft and unmerged; Device 1 and all approval boundaries remain untouched.


### SDK lifecycle registration hardening — 27 December 2026

- Source change: `packages/sdk/src/index.js` now returns a no-op unsubscribe function when `onLifecycle` is called after the client has stopped or been disposed. This prevents callbacks from being retained after the event-delivery lifetime has ended.
- Added regression coverage in `packages/sdk/test/sdk.test.js` for post-disposal registration.
- Source commit: `b7c12351c9f1b1c619d71bdd632ee307d511a952`.
- Test commit / current branch head at this checkpoint: `0680882bc8c3d3c1db02fa76a67023afdc485e87`.
- Both files were read back from the branch after writing.
- **Validation boundary:** the GitHub Actions workflow cannot be manually dispatched with the available actions in this session; exact-head CI and test execution are therefore **PENDING / NOT VERIFIED**. Do not add this change to the passing 99-test count until the full Goal 1 workflow passes on the new head.
- PR #4 remains open, draft and unmerged. No host contract migration, signing, trust enrollment, APK build, installation, publication or release was performed.


## Type-safe lifecycle event contract — 27 December 2026

- Continued the host-independent SDK review and closed the TypeScript precision gap previously noted in the lifecycle snapshot review.
- Updated `packages/sdk/src/index.d.ts` so `PluginLifecycleEvent` is a discriminated union for all five contract lifecycle events: start, stop, permission changed, host state changed and update pending.
- Event parameters are now event-specific and deeply readonly, including the start-event granted-capability array and its entries. The literal event discriminator enables exhaustive switch handling and safe narrowing without changing runtime protocol behaviour.
- Added consumer compile-time assertions in `packages/sdk/test/type-consumer.ts` for all event variants, exhaustive narrowing, the host-state union and rejection of mutation of the readonly start-event capability list.
- Declaration commit: `c70a7634a99fee626d5fc8d2ccf372ea138993bf`; type-consumer test commit / exact tested source-and-test head: `e569f8aab2bc7ff38c8927cfd8252292abc65d84`.
- Both files were fetched back from the implementation branch after writing; their blob identities were confirmed.
- Exact-head CI [run #193 / 52036196093](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52036196093): **SUCCESS** on `e569f8aab2bc7ff38c8927cfd8252292abc65d84`. SDK TypeScript typecheck passed; full Node suite **105 passed, 0 failed**; starter, package, Diagnostics, deterministic reproduction and compatibility-report smoke checks passed. Python contract/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP structural checks and deferred package/streaming checks also passed.
- No repair was required. This validates Device 2 declaration/consumer compilation and local/plugin-side conformance only; it does not establish Device 1 host lifecycle behaviour or real Android execution.
- PR #4 was read back after the update: head `e569f8aab2bc7ff38c8927cfd8252292abc65d84`, **open, draft and unmerged**.
- Device 2 contract candidate and fixture pins remain unchanged. Contract reconciliation still requires owner acceptance; Device 1 host integration remains a separate blocked gate. Diagnostics package remains placeholder-signed, publisher trust not evaluated, host test blocked and `hostInstallable=false`.
- No contract/schema/fixture migration, host adapter, signing, trust enrolment, APK build/install, merge, external publication, deployment or release was performed.
- Next: continue bounded host-independent SDK/template conformance review, prioritising concrete capability-boundary and lifecycle regression cases. Do not invent host APIs or alter the immutable contract snapshot.


## Device 2 CI #194 and SDK/template conformance review — 27 December 2026

- Exact tested source-and-test head: `480a36b6c98f81c346e0d0dbc08f979d8bf373fc`.
- GitHub Actions run #194 / `52036323624`: **SUCCESS**. All 27 job steps completed successfully, including checkout, pinned Python setup, Draft 2020-12 and semantic checks, Diagnostics schema/privacy fixtures, Node setup, independent Ajv validation, hostile ZIP corpus generation, Commons Compress structural probe, deferred package/streaming checks, and complete Goal 1 suite.
- Exact Node test totals from job log: **106 passed, 0 failed**. SDK TypeScript declaration consumer check (`tsc --noEmit -p tsconfig.sdk.json`) completed successfully before the Node test suite. Starter, package and Diagnostics smoke commands all passed.
- Additional regression case in `packages/sdk/test/sdk.test.js`: lifecycle listeners registered after `lifecycle.stop` are not retained; the returned unsubscribe is inert/false, later events do not invoke the listener, and the client remains inactive.
- The prior exact-head lifecycle type declaration/consumer tests remain part of the 106-test / typecheck run.
- SDK review read-back: request dispatch is denied before transport unless the corresponding capability is currently granted; revocation removes only the affected capability and rejects its pending requests; stopped sessions cannot restart; lifecycle listener errors are isolated and immutable event snapshots protect other listeners; late listener registration after stop/disposal is not retained.
- Universal-template/CLI review read-back: the `universal` template is the canonical alias for the shared minimal starter; generator capability declarations are bounded (maximum 16), exact-key validated, restricted to the pinned catalogue, require nonblank bounded reasons and reject duplicate capability IDs; generated source is inventoried with size and SHA-256; generated starter is validated locally. Diagnostics and independent Foundation Demo are both scaffolded from the same universal template with distinct least-privilege capability sets.
- No further source repair was required after CI #194. No contract/schema/fixture migration or host-facing API was introduced.
- Explicit scope limitation remains: all of this is Device 2 static/local/CI evidence. It does not establish Device 1 host admission, real plugin execution, publisher trust or Android runtime acceptance. Universal Diagnostics remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- PR #4 read-back: head `480a36b6c98f81c346e0d0dbc08f979d8bf373fc`, open, draft, unmerged.
- Approval boundaries preserved: no merge, signing, trust enrolment, APK build/install, deployment, publication or release.
- Next bounded review: expand adversarial CLI/template fixtures around capability declaration edge cases and generated inventory consistency; keep the immutable contract pins and Device 1 ownership untouched.


## Capability declaration boundary regression — CI #195 — 27 December 2026

- Added `tools/test/universal-template.test.js` regression coverage for capability declaration reason and shape boundaries.
- Confirms a 160-character nonblank reason is accepted, appears unchanged in the generated manifest and passes local validation; a 161-character reason, whitespace-only reason and declaration with an unexpected extra field are rejected before output is created.
- Exact source/test commit: `07980d5dd12490fae9922c8e239fd12e8307d5ba`; test file read back from the branch with blob `fc49c80449b6f8e20ea86c34a14b980523f3c75c`.
- GitHub Actions run #195 / `52036585710`: **SUCCESS**, all 27 workflow steps passed. Exact Node suite: **107 passed, 0 failed**. SDK TypeScript consumer check `tsc --noEmit -p tsconfig.sdk.json` passed. Python Draft 2020-12 and semantic checks, Diagnostics privacy fixtures, independent Ajv, hostile ZIP generation, Commons Compress structural probe, deferred package/streaming checks, complete Goal 1 suite, and starter/package/Diagnostics smoke tests all passed.
- No implementation repair was needed; the new tests confirm the existing fail-closed generator behaviour.
- PR #4 read-back at the tested source/test head: open, draft, unmerged. No merge, signing, trust enrolment, host installation, APK build, deployment, publication or release.
- Next: continue the bounded universal-template inventory and CLI adversarial review; keep Device 2 host-independent and preserve the pinned contract.


## Exact capability-version pin regression and repair — CI #197 — 27 December 2026

- Strengthened the duplicate capability test so the duplicate ID uses a different version, proving duplicate detection is by capability ID rather than the combined ID/version tuple.
- Added a distinct regression asserting a known capability at unpinned version 2 is rejected by the exact pinned catalogue check and no output directory is created.
- First run #196 / `52036714262` found one test harness defect: the new no-output assertion called `access()` without importing it. **107 passed, 1 failed**; failure was a test-only `ReferenceError: access is not defined`, not a production implementation failure.
- Repaired the test import to include `access` from `node:fs/promises`; no production code was changed. Exact repaired source/test commit: `e0ea22d7317f08417f5b4a7baab989b2108fbd2f`; file read-back blob `688b83dc5ca66f355b913a2ec757f3546b823ff3`.
- Rerun CI #197 / `52036783439`: **SUCCESS**, all 27 workflow steps passed; exact Node suite **108 passed, 0 failed**; SDK TypeScript consumer check passed; Python contract/semantic, Diagnostics privacy, independent Ajv, hostile ZIP, strict ZIP structural, deferred package/streaming, Goal 1 and all starter/package/Diagnostics smoke checks passed.
- PR #4 read-back at repaired tested head: `e0ea22d7317f08417f5b4a7baab989b2108fbd2f`, open, draft, unmerged.
- No production implementation repair, contract migration, Device 1 change, signing, trust enrolment, APK build/install, merge, deployment, publication or release.
- Next bounded work: continue host-independent SDK/template conformance review from the repaired exact tested head; keep the immutable contract pins and Device 1 responsibilities unchanged.


## Latest verified Device 2 continuation — CI #201 — 27 December 2026

- Exact tested source/test head: 9541282f086e7adc212a41a1aa5a06a9cd168504; CI run [#201 / 52037089999](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52037089999) passed all 27 workflow steps.
- Goal 1 Node suite: 111 passed, 0 failed; SDK TypeScript consumer check passed. Python contract/semantic, Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress structural, deferred package/streaming, starter/package/Diagnostics and compatibility-report smoke checks passed.
- SDK lifecycle grants now require exact pinned capability versions. Regression tests cover unsupported versions in both start and permission-grant events.
- Universal generator now rejects output paths inside or above the source repository; regression test confirms no directory is created.
- Latest PR #4 branch head at this checkpoint: 9541282f086e7adc212a41a1aa5a06a9cd168504; PR #4 remains open, draft and unmerged.
- This is Device 2 local/CI evidence only. Device 1 host integration, host admission, trust, signing, APK build/install and physical-device acceptance remain separate and unclaimed. No merge, publication, deployment or release.
- Continue with lifecycle revocation/fail-closed semantics, capability isolation and manifest/package inventory adversarial review. Preserve the immutable contract and all approval boundaries.


## Package builder source isolation — CI #203 — 27 December 2026

- Exact tested source/test head: 076dc69a47e2ac23ee5f3e89d11d216560856a73; CI run [#203 / 52037247922](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52037247922) passed all 27 workflow steps.
- Goal 1 Node suite: 112 passed, 0 failed; SDK TypeScript consumer check passed. Python contract/semantic, Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress structural, deferred package/streaming and all starter/package/Diagnostics/compatibility smoke checks passed.
- Package builder now rejects output destinations inside the plugin source project. Regression coverage confirms no archive is created and the project remains valid afterwards.
- PR #4 remains open, draft and unmerged. No Device 1 integration, signing, trust enrolment, APK build/install, publication, deployment, merge or release.
- Next: continue lifecycle revocation/fail-closed and manifest inventory consistency review. Preserve Device 1 separation and pinned contracts.


## Latest Device 2 verification — CI #206 — 27 December 2026

- Exact tested source/test head: 664c62b8b171eb575b553436feecca6fbca1820c; [CI #206 / 52037750955](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52037750955) passed all 27 workflow steps.
- Goal 1 Node suite: 114 passed, 0 failed; SDK TypeScript consumer check passed. Python contract/semantic, Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress structural, deferred package/streaming and all starter/package/Diagnostics/compatibility smoke checks passed.
- SDK regression verifies revoking storage.private rejects storage requests but does not cancel or disable an unrelated still-granted UI method.
- Generator now resolves the real output parent before enforcing repository containment; symlinked-parent escape regression passed.
- PR #4 remains open, draft, unmerged and mergeable. Device 1 remains separate. No contract migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Manifest inventory consistency audit across generator, validator, package builder and archive inspector remains in progress.


## Manifest inventory audit — special filesystem entry rejection — 27 December 2026

- Cross-tool review confirmed existing rejection of duplicate paths, NFC/case-fold collisions, non-canonical/unsorted inventories, archive/inventory set mismatch, entry-point mismatch, and payload size/hash drift.
- Found and repaired a validator gap: non-symlink special filesystem entries (for example FIFOs) inside `plugin/` were silently ignored by payload enumeration. `tools/validate_manifest.py` now fails closed with `E_PAYLOAD_SPECIAL_FILE`; `tools/test/manifest-cli.test.js` adds an untracked-FIFO regression.
- Validator change commit `adee46b501dde90dc3bf65c758ed416ff9884f9d`, blob `821c6bbdb8ccf7d9e51595f30f4e461f21acbcb2`; final source/test head `570c269cfa6559610fcaae74d8c713ae2b8fa31d`, test blob `fd84f448c24a6e26bf5cf3edaa9e6b4454955df0`.
- Exact-head CI is **pending/unverified**: no run appeared for this SHA in either push or pull_request lookup; workflow dispatch is configured but the connected GitHub tools expose no dispatch action. Do not treat the test as executed.
- Remaining: complete inventory audit, generator/package race and symlink cases, archive inspector parity, universal-template adversarial conformance and SDK lifecycle fail-closed review.
- Immutable pins and Device 1 separation unchanged. No signing, trust enrolment, APK build/install, deployment, publication, merge or release.


## SDK fail-closed response handling — 27 December 2026

- Found that a response using a mismatched protocol version could be ignored while its matching SDK request remained pending indefinitely.
- SDK now rejects only the matching pending request with a stable `INVALID_MESSAGE` error and clears its pending slot; added a regression for the pending-count and violation callback behaviour.
- Source commit `e01c851599bf67c16f0e6877be04f1e7753743e7`, blob `38900662b6e8488819d0ec60440fab8d60070a90`; test commit `2581dfd5eb7c1fdada115e8d3c18733428deb17f`, blob `1f9ea4faba84f2cc26ce2357a28d1dfa6fd1b139`.
- Exact-head CI and regression execution remain pending/unverified; no workflow run was available for the earlier head and no workflow-dispatch action is exposed by the connected GitHub tools.
- Continue inventory consistency, universal-template adversarial and lifecycle fail-closed review after exact-head CI is available. Device 1 and all approval boundaries remain unchanged.


## Exact-head CI #211 — 27 December 2026

- Tested source/test head `2581dfd5eb7c1fdada115e8d3c18733428deb17f`; [CI #211 / 52038996705](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52038996705) **SUCCESS**, all 27 workflow steps passed.
- Goal 1 Node suite: **116 passed, 0 failed**. New FIFO/special-file validator regression and mismatched-protocol SDK pending-request cleanup regression both passed.
- Python contract/semantic, Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress structural, deferred package/streaming, SDK TypeScript and starter/package/Diagnostics/compatibility smoke checks passed.
- The Diagnostics package remains placeholder-signed, publisher trust not evaluated, host test blocked and not host-installable. No Device 1 runtime acceptance is inferred.
- Documentation-only read-back head is separate from the exact tested source/test SHA. PR #4 remains open, draft and unmerged. No signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Continue remaining inventory and universal-template adversarial checks, plus lifecycle fail-closed review.


## Package payload no-follow hardening — CI #213 — 27 December 2026

- Repaired a package-builder TOCTOU risk: payload reads now traverse the project tree through directory descriptors with `O_NOFOLLOW`, verify the final opened descriptor is a regular file and enforce the per-file byte limit during the read. Unsupported platforms fail closed.
- Regression test rejects both a final payload symlink and a symlinked parent directory.
- Builder source commit `221c0fbe7e81ee89ffe2388af399ef7b0472810f`, blob `7bdfe70a9c80accb9b94b430ad4a64c91bd57027`; tested source/test head `83e8788638917ad2ced39e0dce5986accca65a35`, test blob `aa6e33fa09e94c2ed41216985bfbd240aa8bf4cb`.
- [CI #213 / 52039703099](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52039703099) succeeded: all 27 workflow steps, **117 passed, 0 failed**. Both symlink-swap regression cases passed.
- Archive-inspector reviewed parity checks remain intact; additional malformed-archive corpus coverage and universal template output-creation race review remain open. SDK lifecycle review continues; no new defect reproduced in this pass.
- Device 1 remains separate. The local Diagnostics package is not signed/trusted/installable and no host/runtime acceptance is inferred. No signing, trust enrolment, APK build/install, deployment, publication, merge or release.

 
## Latest Device 2 development checkpoint — CI #221 — 27 December 2026

- Current tested branch head: `85584728fbd075ad39e2f494e93abe136969ef2e`.
- Generator output creation now uses the canonical parent path verified by the repository-containment check. A deterministic adversarial test swaps the original symlink parent to the repository between validation and creation; generated output remains in the original external parent.
- Package inspection now rejects DOS directory attributes independently of Unix mode bits and filename suffixes. A crafted archive regression passes by being rejected.
- SDK lifecycle dispatch now uses a listener snapshot, so callbacks registered during dispatch start on the next event, while callbacks removed before their turn are skipped. The event-ordering regression passes.
- [CI #221 / 52040445496](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52040445496): **SUCCESS** on the exact head; all 27 workflow steps passed; SDK TypeScript check passed; Goal 1 suite **120 passed, 0 failed**. Python contract/semantic, Diagnostics privacy/schema, independent Ajv, hostile ZIP, strict ZIP structural, deferred package/streaming and all starter/package/Diagnostics/compatibility smoke checks passed.
- Exact tested source/test head: `85584728fbd075ad39e2f494e93abe136969ef2e`. Both authoritative documents were updated and read back after CI #221. PR #4 remains **open, draft and unmerged**. Device 1 is separate; no host acceptance is inferred. No contract migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Continue adversarial archive parity and deeper SDK lifecycle/event-ordering review from this exact tested head.

 
## Latest development checkpoint — CI #228 — 27 December 2026

- Exact tested source/test head: `ecd30db37e6b1350d7cda22d56b20a989789b67a`.
- SDK transport messages are now serialized through a FIFO queue to prevent re-entrant lifecycle events from overtaking an event currently being delivered. The two-listener regression proves callback order remains event order.
- ZIP inspection now compares every local file header with central-directory metadata, including signature, flags, compression, filename, CRC, sizes, extra fields and data bounds. Regression cases for local flags, compression method, CRC and filename mismatch pass by being rejected.
- [CI #228 / 52041298223](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52041298223): **SUCCESS** on the exact head; all 27 workflow steps passed; Goal 1 suite **122 passed, 0 failed**. Python contract/semantic, Diagnostics privacy/schema, independent Ajv, hostile ZIP, Commons Compress structural, deferred package/streaming and all smoke checks passed.
- PR #4 remains **open, draft and unmerged**. Device 1 is separate; no host acceptance is inferred. No contract migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Continue adversarial local/central ZIP metadata and SDK lifecycle/re-entrancy/teardown review from this tested head.


## ZIP local-entry overlap and malformed-extra hardening — CI #230 — 27 December 2026

- Exact tested source/test head: `69fabf2bc964b7f2619eddace8aed53e047bf14a`.
- The non-extracting inspector now records each local entry's complete local-header plus compressed-data range and rejects overlapping local-entry ranges before reading manifest or payload content.
- Added hostile archive regressions for a second valid local header embedded inside another entry's data, a truncated local extra-field header, and a local extra-field declared length exceeding the available bytes. The overlap case and both malformed-extra cases are rejected by the inspector.
- The first attempt, CI #229 / `52042087095`, completed with 122 passed / 1 failed. The sole failure was a test-fixture offset error: the malformed-extra mutator wrote into filename bytes rather than after the variable-length local filename. The inspector correctly rejected the filename mismatch. The overlap regression passed. The fixture offset was corrected; no production repair was needed for this failure.
- Exact-head CI [run #230 / 52042207666](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52042207666): **SUCCESS**, all 27 workflow steps passed; Goal 1 suite **123 passed, 0 failed**. Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, SDK TypeScript check and starter/package/Diagnostics/compatibility smoke checks passed.
- SDK review covered FIFO re-entrant event ordering, stop/dispose state, pending-request rejection, listener removal/addition during dispatch, and late transport messages. Existing regressions cover the verified behaviours; no additional SDK defect was reproduced in this pass, so no speculative SDK change was made.
- Latest tested source/test head remains `69fabf2bc964b7f2619eddace8aed53e047bf14a`. Documentation commits below are not claimed as separately executed source/test heads.
- PR #4 remains **open, draft and unmerged**. Device 1 remains separate; no host acceptance is inferred. No contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next bounded review: continue SDK hostile transport and teardown/late-message cases against the existing contract, and audit ZIP offset/prepended-data and local/central ZIP64 parity edges. Repair only reproducible defects and rerun exact-head CI.


## SDK late-response-after-disposal regression — CI #231 — 27 December 2026

- Added a focused SDK transport regression retaining the host callback after unsubscribe, disposing the client with one outstanding panel request, then delivering a valid late response. The request remains rejected with `SESSION_CLOSED`, the client stays inactive, outstanding count remains zero, the callback does not throw, and the fixed `unknown-or-late-response` diagnostic is recorded.
- No SDK production-code change was needed; the existing disposal and late-response handling passed the adversarial case.
- Exact tested source/test head: `f51afa5ef98112959a64c30b1015e0d34ed457fc`.
- Exact-head CI [run #231 / 52042386910](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52042386910): **SUCCESS**, all 27 workflow steps passed; Goal 1 suite **124 passed, 0 failed**. Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, SDK TypeScript check and all starter/package/Diagnostics/compatibility smoke checks passed.
- Previous CI #230 remains successful on ZIP local-entry overlap and malformed-extra-field regressions: 123 passed, 0 failed. CI #229's single failure was the corrected test-fixture offset issue documented above.
- PR #4 remains **open, draft and unmerged**. Device 1 remains separate; no host acceptance is inferred. No contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next bounded review: extend hostile SDK transport cases around callback exceptions, send-response re-entrancy and teardown ordering; continue ZIP offset/prepended-data and local/central ZIP64 parity review. Preserve existing protocol semantics and change production code only for reproduced defects.



## Latest Device 2 development checkpoint — CI #232 — 27 December 2026

- Current tested source/test head: `398b1b4244b481c23603129beffc6deaaa6f25e5`.
- The package inspector now rejects a structurally valid ZIP with prepended bytes and consistently adjusted central/local offsets. A regression builds this archive shape and confirms the specific rejection.
- SDK transport regressions cover synchronous stop during request send followed by a late response, and a synchronous valid response followed by a transport exception. Both passed without a production SDK change.
- [CI #232 / 52042813273](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52042813273): **SUCCESS** on the exact source/test head; all 27 workflow steps passed; Goal 1 suite **127 passed, 0 failed**. Python contract/semantic and Diagnostics privacy/schema checks, independent Ajv, hostile ZIP, Commons Compress strict ZIP structural probe, deferred package/streaming, SDK TypeScript and all smoke checks passed.
- The audit checkpoint is recorded in `docs/UNIVERSAL_PLUGIN_FOUNDATION_AUDIT_2026-12-26.md`. This Start Here update is documentation-only; it is not represented as a separately tested source/test head.
- Diagnostics remains placeholder-signed, publisher trust not evaluated, host test blocked and `hostInstallable=false`. Device 1 host/runtime and physical-device acceptance are not inferred.
- PR #4 remains **open, draft and unmerged**. Device 1 remains separate. No contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Continue with local/central ZIP64-extra parity and offset/record-boundary cases, plus SDK callback-exception and unsubscribe/dispose re-entrancy. Preserve immutable contract pins and existing approval boundaries.


## ZIP64 parity regression closeout — CI #234 — 27 December 2026

- Exact tested branch head: `d4536d092f17cf0c55348d24e772b2012bf56cca`.
- A test assertion now accepts the inspector's distinct but correct local-record and central-directory ZIP64 rejection diagnostics. This is test-only; no production package-inspector behaviour changed in this commit.
- Exact-head GitHub Actions run [#234 / 52043308695](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52043308695): **SUCCESS**, all 27 workflow steps completed. Goal 1 Node suite: **129 passed, 0 failed**. SDK TypeScript, Python Draft 2020-12/semantic checks, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, and starter/package/Diagnostics/compatibility smoke checks passed.
- This verifies the exact Device 2 branch head for plugin-side/local conformance only. It does not establish Device 1 contract acceptance, host admission, signing/trust, installation, runtime execution or physical-device acceptance.
- PR #4 remains open, draft and unmerged. The Device 1 / Device 2 contract delta remains unresolved; do not migrate the immutable contract pin or invent host APIs. No signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next bounded review: continue ZIP64 local/central metadata parity and record-boundary cases, plus SDK transport callback exception/re-entrancy/teardown review. Change production code only for reproducible defects and rerun exact-head CI.


## Central ZIP extra-field adversarial tests — CI #235 pending — 27 December 2026

- Added test-only hostile archive cases for a truncated central-directory extra-field header and a declared extra-field payload length that exceeds the available bytes.
- Test commit: `f1b5ed255f7a4b9983991d4f3b09cac918cef33d`; test file read-back blob: `fc3bae20bab65e35736d4e54e9d49b84e54763b2`.
- Exact-head GitHub Actions run [#235 / 52044210243](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52044210243) has started and was still **in progress** at the latest check. No test result is claimed yet.
- This change adds adversarial coverage only; no production inspector, contract, SDK or host behaviour was changed. Preserve all existing pins and Device 1 ownership/approval boundaries.


## Central ZIP extra-field test correction — CI #235 / #236 closeout — 27 December 2026

- CI #235 / run `52044210243` failed only because the new malformed-central-extra test expected a narrower internal parser message than the stable public package error. The malformed archive was rejected; this was an assertion over-specificity, not an acceptance defect.
- Corrected test commit: `612153db22f067ab24b9763bf83e542635768f0e`; test-file blob read-back: `0aef42b443c2fad08f025681be3352eafd85bcb8`. No production code changed.
- Exact-head CI #236 / run `52044310190`, retry attempt 2: **SUCCESS** on exact source/test commit `612153db22f067ab24b9763bf83e542635768f0e`; complete Goal 1 suite **130 passed, 0 failed, 0 skipped**. Python contract validator (82 checks), Diagnostics schema/privacy, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming, generator/package smoke and deterministic package reproduction passed.
- Attempt 1 failed only because Maven Central returned HTTP 429 resolving `exec-maven-plugin:3.5.1`; failed-job-only retry succeeded without source changes.
- Host boundary unchanged: Diagnostics signature is a placeholder, publisher trust is not evaluated, host test remains blocked and `hostInstallable=false`. PR #4 remains open/draft/unmerged. No host integration, signing, trust enrolment, APK build/install, publication, deployment, merge or release.

## Phase 1 consumer review and candidate fixture restoration — 27 December 2026

- Read the Device 1 master plan, parallel completion plan, coordination protocol and canonical ledger. Device 2 remains an active workstream under SM-01; the maintenance-only direction is superseded.
- Published Device 2 consumer review H-0003 in the canonical coordination branch: `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md`; Device 1 acknowledgement and owner contract decision remain pending.
- Independently confirmed nine omitted negative manifest vectors in the 0.2.0-draft candidate fixture set. Candidate-specific host API vectors were corrected to test Host API 1.1.0 (minimum 1.2.0 and exclusive maximum 1.1.0).
- Candidate-preparation branch: `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`; exact tested head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`.
- CI [#252 / 52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345): **SUCCESS**. Python validator **91 checks passed**, including all nine restored negative vectors with exact expected rejection reasons; independent Ajv schema/index parity passed; deterministic 44-case hostile ZIP corpus, Commons Compress structural probe and deferred package/streaming checks passed.
- Candidate snapshot `contract/0.2.0-draft-snapshot` remains unchanged at `1f9d3233befd44851fcf4e8e934891b8f6a022ea`. The work branch is a separate proposal, not a production contract pin or accepted migration.
- Continue Cycle 5 compatibility/hardening and plugin-readiness work. Host trust, consent, install, runtime and report storage remain Device 1 responsibilities.


## Latest SDK lifecycle regression — CI #253 — 27 December 2026

- Added a focused SDK test for lifecycle subscription after terminal `lifecycle.stop` and after `dispose()`; the no-op unsubscribe returns false and does not invoke the listener.
- Exact source/test head: `4ffd47e551cea14f2bad30868d341bb84ca78085`; test file blob `dff647633bb11f43b317c58454d98e32e6023afc`.
- Exact-head CI [#253 / 52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654): **SUCCESS**, full Goal 1 suite **131 passed, 0 failed, 0 skipped**; all workflow steps passed.
- Device 2's five-cycle re-audit is recorded in `docs/audits/SM01_DEVICE2_FIVE_CYCLE_EVIDENCE_REAUDIT_2026-12-27.md` on the canonical coordination branch. All five exact historical cycle runs and their test counts were independently rechecked.
- Current host integration handoff is refreshed in `docs/DEVICE_2_HOST_HANDOFF.md` §12. H-0003 Phase 1 consumer review remains pending Device 1 acknowledgement/owner contract acceptance.
- PR #4 remains open/draft/unmerged. Host tests, signing/trust, installation, runtime, APK and physical-device acceptance are not claimed.


## Latest D2-04 SDK timeout regression — CI #256 — 27 December 2026

- Added host-delivered `REQUEST_TIMEOUT` regression: fixed safe message, no host-provided text/stack leakage, pending request cleanup and late-response rejection.
- Exact source/test head `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; exact-head CI [#256 / 52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): **SUCCESS**, 132 passed, 0 failed, 0 skipped.
- No SDK-local timeout timer or host deadline/cancellation policy was invented.
- D2-03 cross-repository automation passed in candidate-preparation CI [#255 / 52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058); it compares exact pinned Device 1 and Device 2 draft profiles and is explicitly not acceptance.
- H-0003, H-0004 and D2-01 evidence re-audit are published in the canonical Device 2 coordination records. Device 1 consumer acknowledgement/owner contract decision remain pending.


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


## Latest Device 2 continuation — CI #350 / 28 December 2026

- Exact source/test head: `52e9c9e27738492019c20918807de096bb0ce168`.
- Exact-head CI #350 [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704): **SUCCESS — 169 passed, 0 failed, 0 skipped**.
- Added report aggregate consistency checks: plugin-state and permission totals cannot undercount visible detailed records; `not-requested` maps to `notRequested`. Three schema-valid negative fixtures pass rejection checks.
- Hardened the simulated publisher's idempotency and approval binding across failed provider attempts; same-operation retry is still allowed, conflicting report/destination reuse is rejected.
- Audit: `docs/audits/REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md`.
- Package digests remain unchanged. Diagnostics is still placeholder-signed, trust not evaluated, host test blocked and not installable.
- Matched Gate B NOT READY; SM-02 HOLD. PR #4 remains draft/open/unmerged. No host integration, signing, install, merge, publication or release.
