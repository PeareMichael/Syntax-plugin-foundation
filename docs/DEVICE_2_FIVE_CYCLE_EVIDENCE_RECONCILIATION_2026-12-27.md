# Device 2 five-cycle evidence reconciliation — 27 December 2026

**Purpose:** Reconcile the original five distinct improve-and-test cycles against their cycle records and exact CI evidence, then separate completed local/plugin-side work from host-dependent acceptance.

## Five-cycle evidence ledger

| Cycle | Candidate | Exact tested source commit | Exact CI run | Result | Disposition |
|---|---|---|---|---:|---|
| 1 — Foundation quality | V0.2 | `ab3e0eeb5019a9d22cef58bf9dffdd7841262bfd` | [51715059227](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715059227) | 32 passed, 0 failed | VERIFIED COMPLETE |
| 2 — Packaging reliability | V0.3 | `bc7207f1c3fc4539a60ce60550a33a676062ae20` | [51715929455](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715929455) | 44 passed, 0 failed | VERIFIED COMPLETE |
| 3 — First test plugin / host handoff | V0.4 | `64a465f4005da85f63ad18f30801435febd755fa` | [51716699463](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51716699463) | 51 passed, 0 failed | LOCAL WORK COMPLETE; REAL HOST TEST BLOCKED |
| 4 — Diagnostics and reusable SDK | V0.5 | `9b3ac8b76cff669c1994e1dfe3f4a492d1916f97` | [51717022290](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717022290) | 55 passed, 0 failed | VERIFIED COMPLETE |
| 5 — Compatibility and hardening | V0.6 | `c15180040f932e2a6a00ef3ed3b2894c73c16fe4` | [51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100) | 59 passed, 0 failed | LOCAL WORK COMPLETE; REAL HOST TEST BLOCKED |

Each cycle's individual record documents the tested candidate, diagnosis, ranked recommendations and selected next-version scope. The recommendation record for each cycle precedes implementation of the following version:
- Cycle 1: `CYCLE_1_V0_1_TEST_AND_RECOMMENDATIONS.md`
- Cycle 2: `CYCLE_1_V0_2_CLOSEOUT_AND_CYCLE_2_RECOMMENDATIONS.md`
- Cycle 3: `CYCLE_2_V0_3_CLOSEOUT_AND_CYCLE_3_RECOMMENDATIONS.md`
- Cycle 4: `CYCLE_3_V0_4_CLOSEOUT_AND_CYCLE_4_RECOMMENDATIONS.md`
- Cycle 5: `CYCLE_4_V0_5_CLOSEOUT_AND_CYCLE_5_RECOMMENDATIONS.md`

The source commits and run IDs above are transcribed from the six cycle records and the V0.6 closeout table; the V0.6 closeout explicitly reconciles the five cycle totals. Counts are cycle-specific results, not additive to later expanded suite counts.

## Current continuation beyond the original five cycles

- Latest Device 2 branch source/test head: `a4bfee2bcfe066044bf9c8fb91fa9dfd037ce058`.
- Exact-head CI #322 / run ID `52189020932`: [SUCCESS](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52189020932).
- Full Goal 1 verification executed; SDK/CLI Node suite: **157 passed, 0 failed, 0 skipped**. Python Draft 2020-12/semantic checks, Diagnostics report schema/privacy validator, independent Ajv, deterministic hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks and package/example smoke checks completed successfully.
- The new regression test passes hostile acknowledgement proxies and throwing getters through the Diagnostics response boundary; it verifies a fixed `INTERNAL_ERROR` result and that attacker-controlled host text is not returned.
- Rebuilt Universal Diagnostics package remains byte-identical: SHA-256 `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`.
- Test artifact remains explicitly unsigned: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`; publisher trust `NOT_EVALUATED`; `hostInstallable=false`; host test `BLOCKED`.

## Device 1 recheck — new runtime candidate, no accepted contract migration

Latest reviewed Device 1 candidate is PR #27, branch `device-1/personal-pms-browser-updater-followup-2026-12-27`, head `1e3e5adffa6072162772dd98fc839c2554fc492c`. PR #27 remains open, draft and unmerged.

New evidence versus the earlier Device 1 runtime review:
- The PR #27 branch now contains a production-path runtime composition root, AndroidX JavaScriptSandbox adapter, host operation broker/handler registry, current trust/grant checks, one-shot explicit Run approval, generation-fenced startup and stop/revoke lifecycle hooks.
- The Device 1 PR records exact-head Android/JVM CI success on commit `381df6c7ee2587a4f5a7184a41254aa1ab324575`: 325 tests, 0 failures/errors/skips; instrumentation sources compiled, but no emulator or physical-device execution occurred.
- A later signed validation APK workflow completed successfully on `1e3e5adffa6072162772dd98fc839c2554fc492c`; this is a validation artifact only, not evidence of installation, plugin execution or device acceptance.

The following incompatibilities remain confirmed by reading the exact PR #27 source:
- Device 1 host descriptor remains `0.1.0-draft` / Host API `1.0.0`; its capability catalogue remains `1.0.0-draft`.
- The host broker allowlist is `ui.panel.present`, `storage.get`, `storage.put`, `storage.delete`, and `health.summary.read`. It does not implement `diagnostics.report.present`.
- The host capability catalogue contains `ui.panel.present@1`, `storage.private@1`, and `health.summary.read@1`; it does not contain `diagnostics.report.present@1`.
- Device 2 remains pinned to the immutable `0.2.0-draft` / Host API `1.1.0` candidate and requires `diagnostics.report.present@1`.
- Device 1 PR #20 remains a draft contract-reconciliation proposal, not explicit owner acceptance or a production contract migration.

Therefore this new runtime candidate materially advances Device 1's source/CI readiness, but it does not make the current Device 2 Diagnostics package compatible or authorize integration. No protocol downgrade, capability substitution, package-profile weakening or speculative adapter is permitted.

## Gate disposition

- Original five local improve-and-test cycles: **VERIFIED COMPLETE**.
- Device 2 plugin-side hardening and local conformance at CI #322: **PASS**.
- Device 2 real-host lifecycle / install / diagnose / stop / remove acceptance: **BLOCKED — Device 1 accepted contract and Diagnostics host interface absent**.
- Matched Device 2 Gate B readiness: **NOT READY**.
- SM-02 joint integration: **HOLD** until the common contract/package profile is explicitly accepted and Device 1 supplies the Diagnostics method/provider/native report path and controlled host test-install evidence.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. No merge, signing, install, trust enrolment, publication, release or deployment was performed by this Device 2 continuation.


## Superseding latest security-hardening checkpoint — CI #324

- Exact source/test head `d219891493b09ff9068f0d19a05aff126292ba55`.
- CI #324 / run `52189348526`: SUCCESS — **158 passed, 0 failed, 0 skipped**; full Goal 1 checks passed.
- Hardened hostile property access on Diagnostics options and the injected SDK client; Proxy/getter regressions verify fixed safe diagnostics and no secret leakage.
- Latest Diagnostics package SHA-256: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; provenance updated to this exact source/test head and run.
- The original five cycle results remain unchanged: 32 / 44 / 51 / 55 / 59 passed in their respective exact cycle runs. CI #324 is later maintenance/security hardening, not a sixth original cycle.
- Device 1 PR #27 runtime progress is acknowledged, but host contract/capability mismatch and absent Diagnostics provider remain; Gate B NOT READY and SM-02 HOLD.


## Subsequent SDK queue hardening — CI #328

- Exact source/test head `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`; CI #328 / `52190239832`: **SUCCESS**, 159 passed, 0 failed, 0 skipped; full Goal 1 checks passed.
- SDK inbound re-entrant message queue now has a hard 64-message bound. Overflow terminates the client fail-closed, rejects pending work, clears grants/listeners and detaches transport. The regression uses an 80-message flood with a pending request and verifies non-reactivation.
- Detailed finding/fix: `docs/audits/SDK_REENTRANT_MESSAGE_QUEUE_HARDENING_2026-12-27.md`.
- This is subsequent maintenance/security hardening, not a sixth original cycle. The five cycle-specific results (32, 44, 51, 55, 59 passing) remain unchanged.
- Device 2 local Gate B preparation is complete. Matched host acceptance remains blocked by Device 1's API 1.0.0 contract and missing Diagnostics host method/provider plus unexecuted device lifecycle acceptance.
