# SM-01 Device 2 Five-Cycle Evidence Re-audit — 27 December 2026

**Task:** D2-01 — re-audit live Device 2 branch/PR/HEAD and reconcile the five-cycle record.  
**Disposition:** COMPLETE — all five local cycle closeouts and exact CI runs independently rechecked.  
**Goal 1 disposition:** LOCAL FOUNDATION COMPLETE; REAL HOST ACCEPTANCE BLOCKED / NOT ACCEPTED.  
**Authority:** Device 1 SYNTAX Parallel Device Completion & Joint Integration Plan, SM-01.

## 1. Live Device 2 state at re-audit

- Repository: `PeareMichael/Syntax-plugin-foundation`.
- Implementation branch: `device-2/universal-plugin-foundation-2026-12-26`.
- Source/test commit under latest exact-head validation: `4ffd47e551cea14f2bad30868d341bb84ca78085`.
- Latest exact-head Actions run: [52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654), SUCCESS; `contract-conformance` job `160926573253`; **131 tests passed, 0 failed, 0 skipped**. The new lifecycle subscription-after-stop/dispose regression is included.
- PR #4: OPEN / DRAFT / UNMERGED. No merge or retargeting.
- Separate immutable contract candidate: Device 2 0.2.0-draft / Host API 1.1.0 at `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`; fixture blob `6cd090451842b570551f11acedbfa0e1605712de`. No production acceptance.
- Candidate restoration work branch is separate: `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`, exact tested head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`; its CI #252 passed 91 Python checks and all package/structural checks. It does not alter the immutable snapshot.

## 2. Five-cycle exact evidence ledger

Each run below was fetched independently from GitHub and its `contract-conformance` job logs were inspected for the Node test totals. All runs completed SUCCESS on the exact source commit shown.

| Cycle | Tested version / source commit | Exact CI run / job | Executed Node tests | Outcome |
|---|---|---|---:|---|
| 1 — Foundation quality | V0.2 / `ab3e0eeb5019a9d22cef58bf9dffdd7841262bfd` | [51715059227](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715059227) / `159868011447` | 32 / 32 | VERIFIED COMPLETE |
| 2 — Packaging reliability | V0.3 / `bc7207f1c3fc4539a60ce60550a33a676062ae20` | [51715929455](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715929455) / `159870853051` | 44 / 44 | VERIFIED COMPLETE |
| 3 — First test plugin and host handoff | V0.4 / `64a465f4005da85f63ad18f30801435febd755fa` | [51716699463](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51716699463) / `159873374216` | 51 / 51 | LOCAL WORK COMPLETE; REAL HOST BLOCKED |
| 4 — Diagnostics and reusable SDK | V0.5 / `9b3ac8b76cff669c1994e1dfe3f4a492d1916f97` | [51717022290](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717022290) / `159874422146` | 55 / 55 | VERIFIED COMPLETE |
| 5 — Compatibility and hardening | V0.6 / `c15180040f932e2a6a00ef3ed3b2894c73c16fe4` | [51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100) / `159875543986` | 59 / 59 | LOCAL WORK COMPLETE; REAL HOST BLOCKED |

All five exact runs also report Python Draft 2020-12 / semantic reference validation **82 checks passed**, independent Ajv, RFC 8785/JCS, deterministic 44-case hostile ZIP corpus, Commons Compress structural reference probe, deferred package/streaming checks and the corresponding starter/package smoke steps. These are plugin-side/reference checks only.

## 3. Recommendation-before-implementation audit

The five-cycle protocol requires a ranked recommendation record before the next version's implementation. The existing committed records were fetched and read:

1. **Cycle 1 → V0.2:** `docs/cycles/CYCLE_1_V0_2_CLOSEOUT_AND_CYCLE_2_RECOMMENDATIONS.md`. Recommendations: deterministic package builder; strict inspector; archive boundary/negative tests; explicit placeholder trust-state output; later TypeScript consumer.
2. **Cycle 2 → V0.3:** `docs/cycles/CYCLE_2_V0_3_CLOSEOUT_AND_CYCLE_3_RECOMMENDATIONS.md`. Recommendations: precise Device 1 handoff; machine-readable compatibility/provenance report; generic sample/fake-transport lifecycle demonstration; repeatable host test instructions; defer canonical plugins until host gates.
3. **Cycle 3 → V0.4:** `docs/cycles/CYCLE_3_V0_4_CLOSEOUT_AND_CYCLE_4_RECOMMENDATIONS.md`. Recommendations: safe structured diagnostic mapping; strict TypeScript consumer; lifecycle/diagnostic ergonomics; keep examples aligned to one SDK; real host bridge remains Device 1-blocked.
4. **Cycle 4 → V0.5:** `docs/cycles/CYCLE_4_V0_5_CLOSEOUT_AND_CYCLE_5_RECOMMENDATIONS.md`. Recommendations: cross-repository handoff verifier; independent-process package reproducibility; test-only cleanup/failure injection; one-command Goal 1 verification/onboarding; real host integration blocked.
5. **Cycle 5 → V0.6:** `docs/cycles/CYCLE_5_V0_6_CLOSEOUT.md`. V0.6 implements C5-R1 through C5-R4 and records the host dependency C5-R5. Full `npm run verify:goal1` passed; local handoff verifier, TypeScript consumer, reproducibility and cleanup fault-injection evidence are recorded.

The recommendation order is present and the closeout documents report the selected improvements and comparisons. No cycle is silently reopened by this re-audit.

## 4. Current bounded follow-up evidence

### 4.1 Central ZIP extra-field test correction

- CI #235 / `52044210243` exposed an over-specific test assertion; the malformed archive was rejected earlier by the parser with a stable public package error.
- Test-only correction commit `612153db22f067ab24b9763bf83e542635768f0e`.
- CI #236 / [52044310190](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52044310190), retry attempt 2: SUCCESS, **130/130 tests**, exact source/test commit `612153db22f067ab24b9763bf83e542635768f0e`. Attempt 1 was an external Maven Central HTTP 429; failed-job-only retry passed.

### 4.2 SDK lifecycle terminal-subscription semantics

- Source already returned a no-op unsubscribe closure for lifecycle listener registrations after stop/dispose, but the public behaviour lacked a focused regression.
- Added test `lifecycle subscriptions after stop or disposal are no-ops` in `packages/sdk/test/sdk.test.js`, covering both terminal states and asserting the unsubscribe closure returns false without invoking the listener.
- Test commit / exact source-test head: `4ffd47e551cea14f2bad30868d341bb84ca78085`; test file blob `dff647633bb11f43b317c58454d98e32e6023afc`.
- Exact-head CI #253 / [52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654): SUCCESS; **131 passed, 0 failed, 0 skipped**; all workflow steps passed, including full Goal 1 verification, Python contract checks, Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress, deferred package/streaming and deterministic package smoke.
- This is SDK-side lifecycle API evidence only; it does not define host timeout/cancellation semantics.

## 5. Device 2 deliverable reconciliation against SM-01

| Work package | Current disposition | Remaining boundary |
|---|---|---|
| D2-01 five-cycle evidence re-audit | COMPLETE — this report plus the five original cycle records and exact CI read-back | Device 1 consumer reconciliation |
| D2-02 Cycle 3 host-handoff preparation | Plugin-side minimal Foundation Demo, Universal Diagnostics candidate, test package digests, fake-transport test instructions and explicit host test checklist exist | Real entrypoint/bridge/runtime/install path remains Device 1 / joint SM-02 |
| D2-03 Cycle 5 compatibility/hardening | V0.6 closeout, local handoff verifier, reproducible packaging, cleanup fault injection, one-command verification, compatibility matrix and H-0003 consumer review exist; candidate fixture restoration separately tested | Final package profile depends on owner-accepted contract |
| D2-04 SDK protocol/lifecycle | Current CI 131/131; hostile input, correlation, lifecycle, invalid input, disposal and error-leak regressions covered | Host deadlines, cancellation and real session semantics await accepted host contract/API |
| D2-05 package toolchain | Deterministic builder/inspector, 44 hostile ZIP cases and 25 MiB / 61 payload-file candidate profile reference checks pass | Do not claim host compatibility until accepted host profile and cross-consumer tests |
| D2-06 Universal Diagnostics | Template-based plugin, capability declaration, report request/acknowledgement and fake-transport tests pass | Host report generation/storage/presentation is Device 1 |
| D2-07 report schema/privacy | Draft schema, valid/invalid fixtures, privacy validator and independent checks exist | Device 1 must accept report contract and implement authoritative host validation/storage |
| D2-08 publisher interface | Host-mediated proposal and simulated adapter conformance exist | Credentials, trust, publication authority and real provider integration remain host-owned |
| D2-09 reproducible examples/packages | Foundation Demo and Diagnostics smoke/package reproduction pass with recorded digests | Artifacts remain placeholder-signed/untrusted/non-installable |
| D2-10 integration handoff | H-0003 consumer review and this exact evidence report published in canonical Device 2 records | Device 1 must independently verify and accept; then matched SM-01 readiness can be considered |

## 6. Exact artifact and host limitations

- Foundation Demo test package SHA-256: `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.
- Universal Diagnostics test package SHA-256: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`.
- Diagnostics identity: `org.example.syntax.universal-diagnostics` v`0.1.0`; capability `diagnostics.report.present@1`.
- Contract source candidate: `293baa3555d3292b93427fbc203b01d3415c805f`; fixture blob `6cd090451842b570551f11acedbfa0e1605712de`.
- Signature status: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`.
- Publisher trust: `NOT_EVALUATED`.
- Host test: `BLOCKED`.
- `hostInstallable=false`.

No real Android install, runtime execution, host permission enforcement, trust/admission, report storage, physical-device acceptance or APK build is claimed. The packages are test artifacts and must not be installed.

## 7. D2-01 conclusion and next actions

**D2-01 is complete.** The five original cycles have exact source commits, ranked recommendation records, successful exact-head CI runs and verified test counts. Cycle 3's real-host acceptance and Cycle 5's C5-R5 remain explicitly blocked rather than being counted as local passes.

Device 2 proceeds under SM-01 on plugin-owned work and contract-independent integration preparation. Device 1 remains sole owner of host runtime/admission/trust/consent/installation and must consume H-0003 and provide concrete accepted interfaces before any adapter or host integration. SM-02 joint end-to-end work begins only after both devices reach matched readiness.

No contract migration, host source edit, signing, trust enrolment, APK build/install, merge, release, publication or deployment was performed.


## D2-03 cross-repository compatibility automation — 27 December 2026

- Added a read-only exact-pin comparison script `tools/compare_contract_snapshots.py` and CI checkout of Device 1's host baseline at `0d3045c28aa98aa54447e26b4c11f8924f8a515a`, alongside Device 2 candidate base `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- Exact candidate-preparation workflow head `6da4122d8e1ad4ede42651a3b93c9076ae1c5887`; CI #255 [52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058): SUCCESS.
- The script verifies equality of negative fixture inventories, preservation/addition of positive fixtures, exact Diagnostics-only capability/method additions, manifest/package resource-limit deltas, directory/data-descriptor profile changes and publisher-statement schema identity.
- Output is explicitly `READ_ONLY_DRAFT_COMPATIBILITY_COMPARISON_NOT_ACCEPTANCE`. No host contract or candidate snapshot changed. This completes the automated comparison portion of D2-03 while owner contract acceptance remains pending.


## D2-04 host-delivered timeout and late-response regression — CI #256

- Added a plugin-side test for host-delivered `REQUEST_TIMEOUT`: the pending request rejects with the fixed safe message, untrusted host text/stack is not exposed, pending count returns to zero, and a later success response is rejected as `unknown-or-late-response`.
- The test does not introduce an SDK-local deadline or decide host timeout ownership; it verifies the SDK response to a host-delivered timeout under the existing protocol.
- Exact source/test head: `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; test file blob `009ef9123f6509af100cdf591ce494f169ed46a7`.
- Exact-head CI [#256 / 52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): SUCCESS, **132 passed, 0 failed, 0 skipped**. Full contract/Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress, deferred package/streaming, full Goal 1 and package smoke steps passed.


## D2-05 through D2-10 continuation checkpoint — 27 December 2026

- D2-05: package toolchain and reproducibility verified on pinned draft candidate, not final host profile.
- D2-06: one Diagnostics report attempt per SDK client/session; CI #259 SUCCESS 133/133.
- D2-07: exact report severity distribution semantic validation and new negative fixture; CI #258 SUCCESS 132/132.
- D2-08: publisher approval digest binding and malformed idempotency key tests; CI #260 SUCCESS 135/135.
- D2-09: exact package provenance and digests are in H-0004 and `DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json`.
- D2-10: historical five-cycle evidence retained; real host acceptance remains BLOCKED.
