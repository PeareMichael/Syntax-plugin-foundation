# SM-01 Device 2 → Device 1 Plugin-Ready / Host Integration Handoff — 27 December 2026

**Handoff ID:** H-0004  
**Producer:** DEVICE_2 — `PeareMichael/Syntax-plugin-foundation`  
**Consumer:** DEVICE_1 — `PeareMichael/Syntax`  
**Status:** DEVICE 2 PLUGIN-SIDE EVIDENCE PUBLISHED; DEVICE 1 CONSUMER REVIEW REQUIRED.  
**Shared milestone:** SM-01 matched readiness; SM-02 joint integration is not yet open.

## 1. Exact Device 2 implementation evidence

- Implementation branch: `device-2/universal-plugin-foundation-2026-12-26`.
- Latest source/test commit: `4ffd47e551cea14f2bad30868d341bb84ca78085`.
- Latest implementation branch documentation tip at handoff: `8b5df7fccca7d8e9ad2ff155e832423002559170` (documentation-only follow-up; source/test commit remains `4ffd47e...`).
- PR #4: OPEN / DRAFT / UNMERGED.
- Exact source/test CI [#253 / 52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654): SUCCESS, **131 passed, 0 failed, 0 skipped**. All contract, schema/privacy, Ajv, hostile ZIP, Commons Compress, deferred package/streaming, SDK/CLI/package/example/handoff/recovery and reproducibility steps passed.
- Earlier corrected ZIP test exact-head CI [#236 / 52044310190](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52044310190), retry attempt 2: SUCCESS, **130/130 tests**.
- Five-cycle evidence re-audit: [SM-01 Device 2 Five-Cycle Evidence Re-audit](../audits/SM01_DEVICE2_FIVE_CYCLE_EVIDENCE_REAUDIT_2026-12-27.md). All five original cycle runs and logs were rechecked: V0.2 32/32, V0.3 44/44, V0.4 51/51, V0.5 55/55, V0.6 59/59. D2-01 is COMPLETE.

## 2. Prepared plugin-side artifacts

| Artifact | Identity | SHA-256 | Status |
|---|---|---|---|
| Minimal Foundation Demo | `org.example.syntax.foundation-demo` v`0.1.0` | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` | Test package only |
| Universal Diagnostics | `org.example.syntax.universal-diagnostics` v`0.1.0` | `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656` | Test package only; `diagnostics.report.present@1` |

Both packages are generated and inspected by Device 2's local toolchain. The Diagnostics artifact contains only the existing 64-byte test placeholder, not a signature. Publisher trust is `NOT_EVALUATED`, host test is `BLOCKED`, and `hostInstallable=false`. Neither package may be treated as signed, trusted or installable.

The Diagnostics plugin sends one foreground/user-initiated report request and receives only an opaque report ID plus accepted status. Report data remains host-generated and host-side; no report body is returned to plugin code.

## 3. Contract review and candidate fixture follow-up

- Device 1 host baseline: `0.1.0-draft` / Host API `1.0.0`.
- Device 2 candidate: `0.2.0-draft` / Host API `1.1.0`.
- Device 2 candidate source pin: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`.
- Immutable Device 2 snapshot branch: `contract/0.2.0-draft-snapshot`, commit `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- Immutable fixture-set blob: `6cd090451842b570551f11acedbfa0e1605712de`.
- Device 2 Phase 1 consumer review H-0003: `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md`; Device 1 acknowledgement and owner acceptance remain pending.
- Candidate-preparation branch: `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`, exact tested head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`.
- Candidate CI [#252 / 52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345): SUCCESS; Python 91 checks; nine restored negative manifest vectors rejected for exact intended reasons; Ajv fixture-index parity, 44-case hostile ZIP, Commons Compress and deferred package/streaming checks passed.
- The nine restored vectors comprise unsupported runtime pair; trailing slash; trailing dot; reserved device name; case-fold collision; incompatible host API minimum; exclusive maximum boundary; unknown capability; unsupported capability version.
- The candidate branch is not merged into the immutable snapshot. No production contract pin or migration occurred.

## 4. Device 1 host details required before adapter or joint integration

Please return exact source paths, symbols, immutable host contract decision and executable test route for:

1. **Runtime/entrypoint:** supported JS runtime/version, plugin entrypoint invocation, bootstrap, teardown, stop/restart/crash/update handling.
2. **Transport:** actual bridge interface and serialization boundary; mapping to SDK `send(message)` / `subscribe(listener)` or a documented alternative.
3. **Session/protocol:** session binding, request ID/correlation, maximum outstanding requests, host deadlines, timeout delivery, cancellation, late-response rejection and lifecycle ordering.
4. **Permissions:** host capability grant/deny/revocation decision, user consent UI/persistence and dispatch-time enforcement.
5. **Package admission:** accepted manifest/package limits, strict ZIP parser rules, publisher signature/trust decision, staging/rollback and exact packageName mapping.
6. **Diagnostics:** host-generated report source, privacy allowlist/redaction, schema validation, native presentation, storage, provenance and user-controlled copy/export.
7. **Test route:** host branch/commit, build/runtime identity, exact command and test result for admission → consent → install → start → interact → Diagnostics → stop → remove.

The matrix currently identifies candidate package-profile deltas: payload count 200 → 61; expanded payload 50 MiB → 25 MiB; total ZIP entries 205 → 64; explicit directory entries and data-descriptor entries become forbidden. Device 1 must align its manifest validator, package descriptor, ZIP inspector and prose if the owner accepts this stricter profile. Device 1's host `packageName` field is not present in the manifest and needs an explicit host mapping decision. Device 2 will not infer either rule.

## 5. Device 2 ownership and next SM-01 work

Device 2 continues:
- SDK and public API hardening;
- plugin-side lifecycle/protocol conformance;
- minimal Foundation Demo and Universal Diagnostics;
- candidate package tooling and compatibility tests;
- report schema/privacy fixtures and simulated host-mediated publisher interface;
- reproducible package/provenance handoff and exact-head CI.

Device 1 alone owns host trust, publisher identity, admission, consent, installation, rollback, runtime/broker enforcement, capability authority, host Diagnostics generation/storage and physical-device acceptance.

D2-01 five-cycle re-audit is complete. D2-02 through D2-10 continue under SM-01. Contract-dependent package finalisation remains a checkpoint until the owner accepts one reconciled contract. SM-02 joint integration begins only after both devices reach matched readiness.

## 6. Required Device 1 response

1. Acknowledge H-0003 and H-0004 after independently reading exact branch/commit/CI evidence.
2. Confirm the owner-facing package profile and production contract decision remain pending or provide the accepted immutable pin.
3. Resolve the host `packageName` mapping and host parser/resource ceiling alignment.
4. Provide the actual host runtime/entrypoint/transport/session APIs and test route when implemented.
5. Identify any Device 2 fixture/API corrections and the next authorised interface checkpoint.

**No production integration is claimed.** Device 2 has not changed Device 1 source, signed or enrolled a publisher, built/installed an APK, installed a plugin, merged a PR, published, deployed or released anything.


## Cross-repository compatibility automation follow-up — 27 December 2026

- Candidate branch `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`, tested workflow head `6da4122d8e1ad4ede42651a3b93c9076ae1c5887`.
- Exact CI #255 [52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058): SUCCESS; the new cross-repository comparison step passed against Device 1 baseline commit `0d3045c28aa98aa54447e26b4c11f8924f8a515a` and Device 2 candidate snapshot base `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- The comparison is read-only and confirms the reviewed package/capability/fixture deltas; it does not accept or migrate the production contract.


## D2-04 host-delivered timeout and late-response regression — CI #256

- Added a plugin-side test for host-delivered `REQUEST_TIMEOUT`: the pending request rejects with the fixed safe message, untrusted host text/stack is not exposed, pending count returns to zero, and a later success response is rejected as `unknown-or-late-response`.
- The test does not introduce an SDK-local deadline or decide host timeout ownership; it verifies the SDK response to a host-delivered timeout under the existing protocol.
- Exact source/test head: `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; test file blob `009ef9123f6509af100cdf591ce494f169ed46a7`.
- Exact-head CI [#256 / 52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): SUCCESS, **132 passed, 0 failed, 0 skipped**. Full contract/Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress, deferred package/streaming, full Goal 1 and package smoke steps passed.


## Final implementation-branch read-back — 27 December 2026

- Live implementation branch documentation tip: `f582fc7e9ccba7c7a9fb5c0f1f6d0af44db15658`.
- Source/test head remains `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; exact CI #256 SUCCESS, 132/132.
- PR #4 independently rechecked: OPEN / DRAFT / UNMERGED.
- Latest read-back blobs: host handoff `e5680ec996dd5e5b9665ebf2d3d08cbe18f4d0d7`; Start Here `955ab21539b4baf06babc447686edb8e91b857d8`; progress `4753ca98b1cebf33d4defac837c168088091bf42`; compatibility matrix `963af5b1400227470eab2cea343ccc3d0282e7c0`.


## Cross-plan sequencing clarification — 27 December 2026

- Device 1's SYNTAX 0.2.3 installer/updates and full UI queue remains Device 1's highest-priority milestone. Device 2 does not edit or expand Device 1 browser/installer/UI or host authority.
- The newer 27 December Parallel Device Completion & Joint Integration Plan explicitly supersedes the earlier Device 2 maintenance-only direction and assigns Device 2 the bounded SM-01 D2-01 through D2-10 plugin-side readiness work in parallel.
- Therefore Device 2 continues the defined plugin-side SDK, template, package, Diagnostics, report/privacy, compatibility, tests and handoff work; this is not permission for unbounded new framework scope, host runtime implementation, contract migration or SM-02 integration before matched readiness.
- Current Device 2 evidence: source/test head `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`, CI #256 SUCCESS 132/132; cross-repository draft comparison CI #255 SUCCESS. PR #4 remains open/draft/unmerged.
- Device 1 consumer acknowledgement for H-0003/H-0004 and explicit owner contract acceptance remain pending.


## D2-05 through D2-10 qualification update — 27 December 2026

**Producer status:** DEVICE 2 PLUGIN-SIDE EVIDENCE UPDATED — DEVICE 1 CONSUMER ACKNOWLEDGEMENT STILL PENDING.

- Current implementation source/test head: `a6ba5b1407476dd566ba263a507e022c94976a4c`.
- Exact-head CI #260 [52047635657](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047635657): SUCCESS, **135 passed, 0 failed, 0 skipped**.
- D2-05: package build/inspection, hostile archive, package boundaries and reproducibility reverified against the immutable Device 2 0.2.0-draft candidate. The final host profile is still unaccepted.
- D2-06: Universal Diagnostics enforces one report attempt per SDK client/session, with a fixed `RESOURCE_LIMIT` result on repeats. CI #259 [52047603576](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047603576): SUCCESS, 133/133.
- D2-07: report semantic validation now checks exact severity-count distribution against recent error records. New schema-valid/semantic-invalid fixture `invalid-severity-counts.json`. CI #258 [52047572810](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047572810): SUCCESS, 132/132.
- D2-08: publisher reference tests bind approval to exact report digest and reject malformed idempotency keys before provider invocation. Simulated only.
- D2-09: Diagnostics test package SHA-256 `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`; Foundation Demo SHA-256 `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`. Byte-for-byte package reproduction passed in CI #260.
- D2-09 provenance: `docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json`, exact source/test commit `a6ba5b1407476dd566ba263a507e022c94976a4c`, file blob `c91bf95682fa50fdecc85c27a52729dc103833bf`.
- D2-10: five-cycle evidence remains audited; host lifecycle remains blocked and Goal 1 is not declared complete.
- All artifacts remain test-only: placeholder signature, publisher trust NOT_EVALUATED, host test BLOCKED, `hostInstallable=false`.
- No Device 1 source, host authority, immutable contract pin, PR state, signing, installation, APK, publication, deployment or release was changed.


## Exact PR-head reconciliation and CI transient — 27 December 2026

- Live PR #4 is OPEN / DRAFT / UNMERGED. Its head branch is `device-2/universal-plugin-foundation-2026-12-26`, exact PR head `d13636805350dc3b5cb51ca38f70c6061ad0208a`; base remains `device-2/diagnostics-test-prep`.
- The tested source/test head is `a6ba5b1407476dd566ba263a507e022c94976a4c`; CI #260 [52047635657](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047635657) is SUCCESS, 135/135.
- Comparing tested source/test head to current PR head shows six later files only: five documentation updates and the JSON artifact provenance record. No source, test, workflow, schema or package-tooling files changed after the tested head.
- Earlier CI #257 [52047570579](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047570579) failed at the Commons Compress setup because Maven Central returned HTTP 429 while resolving `exec-maven-plugin:3.5.1`; it did not reach the structural probe. The subsequent CI #258 [52047572810](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047572810) passed the same structural stage and full suite (132/132), followed by CI #259 (133/133) and #260 (135/135). Treat #257 as transient dependency-rate-limit failure, not a source regression.
- Current implementation branch tip/PR head `d13636805350dc3b5cb51ca38f70c6061ad0208a`; latest tested source/test commit `a6ba5b1407476dd566ba263a507e022c94976a4c`.


## Latest D2-05 through D2-10 producer update — 27 December 2026

**Producer status:** DEVICE 2 PLUGIN-SIDE QUALIFICATION UPDATED; DEVICE 1 CONSUMER ACKNOWLEDGEMENT AND OWNER ACCEPTANCE STILL PENDING.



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
- D2-05 package boundary evidence: 61 payload files accepted / exactly 64 ZIP entries; 62 payload files rejected before archive creation; a single 5 MiB file accepted; 5 MiB plus one byte rejected before archive creation. Qualification is limited to the immutable Device 2 0.2.0-draft candidate.
- D2-07 privacy: schema-valid negative fixtures reject bare IPv4 addresses, MAC hardware identifiers, content:// and FTP URI schemes, UNC paths and named DNS endpoints with ports. D2-08 publisher simulation rejects those values before provider invocation; no real provider or credentials are used.
- D2-09: CI #270 regenerated and inspected both reference packages with unchanged SHA-256 values: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. Provenance now pins the exact source/test commit, CI run, schema and all seven newly added semantic-negative report fixture blobs.
- CI #268/#269 failures were test-harness defects (incorrect size-error assertion and malformed UNC string literal); both were corrected in `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`, and CI #270 passed. Failed runs remain visible.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. H-0003/H-0004 consumer acknowledgement, Device 1 owner acceptance, final package profile, accepted host APIs and host test route remain pending. No host/runtime/device acceptance, signing, installation, APK, publication, deployment or release is claimed.


## Final live PR / source-test reconciliation after CI #270 — 27 December 2026

- Live implementation branch and PR #4 head: \`device-2/universal-plugin-foundation-2026-12-26\` / \`56145a86d4e5230506fc453fd5f93f0cc49c9aee\`.
- PR #4 remains **OPEN / DRAFT / UNMERGED**, base \`device-2/diagnostics-test-prep\`.
- Latest source/test commit: \`ac79241f6ffeaeb64fa6d0e833fb7629bab40f07\`; exact-head CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): **SUCCESS, 140 passed, 0 failed, 0 skipped**.
- GitHub compare from the tested source/test commit to the current PR head shows exactly seven documentation-only files changed: \`docs/COMPATIBILITY_MATRIX.md\`, \`docs/DEVICE_2_HOST_HANDOFF.md\`, \`docs/DEVICE_2_START_HERE.md\`, \`docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_CLOSEOUT_2026-12-26.md\`, \`docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_PROGRESS.md\`, \`docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md\`, and \`docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json\`. No source, test, workflow, schema or package-tooling changes follow the tested commit.
- H-0003 consumer acknowledgement and H-0004 consumer acknowledgement remain pending in Device 1 coordination. Device 1's canonical ledger still records the Device 2 Phase 1 consumer review as pending; Device 2 does not edit that ledger.
- The immutable \`0.2.0-draft\` candidate remains unchanged, owner-unaccepted and not production-pinned. Final host package profile, accepted host APIs and executable host test route remain blocked. No host/runtime/device acceptance is claimed.



## H-0003 consumer response and matched-readiness result — 27 December 2026

- Device 2 has now completed its response against Device 1's exact compatibility matrix commit `4c680bb66b497541f79a1411904512464ae5b03e` / blob `dbab522a9b31a2efb00c2886faa3977df2beabd0`. The response is recorded in `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md`.
- Matched readiness is **NOT READY**: Device 2 plugin-side draft evidence passes CI #270 (140/140), but Device 1 host package-profile/parser limits, `packageName` mapping, Diagnostics host API/broker/report route and owner acceptance remain unresolved.
- This completes the Device 2 consumer review response only. Device 1 acknowledgement of H-0003/H-0004 and explicit owner acceptance remain pending. Do not begin adapter/host tests until Device 1 supplies the accepted host implementation and real test route.


## Latest PR head read-back — 27 December 2026

- Live implementation PR #4 head at this read-back: \`b2ce1d65c3bac1c3c5e20475a4789bdfa8c7a057\`; PR remains OPEN / DRAFT / UNMERGED.
- Compared with the tested source/test commit \`ac79241f6ffeaeb64fa6d0e833fb7629bab40f07\`, the current PR head still differs only in the seven documented handoff/progress/specification/provenance files; no source, test, workflow, schema or package-tooling change follows the tested commit.
- Latest exact-head source/test evidence remains CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): SUCCESS, 140/140.
- Device 2's H-0003 consumer response is now fully documented as a matched-readiness **NOT READY** disposition. Device 1 acknowledgement of H-0003/H-0004 and explicit owner acceptance remain pending.



## Latest exact-head plugin-side verification — CI #283 — 27 December 2026

- Exact source/test head: `7fb810f43ff05f5f2f323d6876acbe43574a14f2`.
- Exact-head CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693): **SUCCESS — 141 passed, 0 failed, 0 skipped**. Both the Python semantic validator and independent publisher reference-model tests passed the new IPv6 and internal-DNS cases.
- D2-07/D2-08 privacy additions: the report semantic validator now parses IPv6 candidates with Python's `ipaddress` implementation (avoiding timestamp false positives); the simulated publisher rejects compressed/bracketed IPv6 and internal DNS endpoint suffixes before provider invocation. DNS suffix matching remains bounded to known public and private/internal suffixes so dotted plugin IDs such as `com.syntax.diagnostics` are not falsely rejected.
- New schema-valid negative fixture: `invalid-ipv6-endpoint.json`, blob `979bc7510f596434908d13d6d3beda2a18fde8c8`. The complete report privacy suite passed in CI #283.
- This supersedes CI #270 as the latest plugin-side verification checkpoint. Earlier failed CI #274–#281 attempts exposed and corrected test-harness/regex defects; those runs remain visible and are not counted as passes.
- Package boundary evidence and reproducible package SHA-256 values remain unchanged; the immutable Device 2 `0.2.0-draft` candidate is still not a final accepted host profile.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. Device 1 consumer acknowledgement/owner acceptance, final package profile, host APIs and host test route remain pending. No host/runtime/device acceptance or release is claimed.


## Superseding exact-head and package-profile addendum — CI #283 — 27 December 2026

- Latest plugin source/test commit: \`7fb810f43ff05f5f2f323d6876acbe43574a14f2\`.
- Exact-head CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693): **SUCCESS — 141 passed, 0 failed, 0 skipped**. This supersedes CI #273 as the latest source/test checkpoint.
- D2-05 aggregate expanded-size boundary is now covered: the inspector accepts exactly 25 MiB / 26,214,400 bytes and rejects 25 MiB + 1 byte / 26,214,401 bytes. The deflated test packages remain below the 25 MiB compressed ceiling and 100:1 expansion ratio. Together with the existing 61/62 payload, 64 ZIP entry and 5 MiB per-file tests, this is still qualification of the immutable Device 2 \`0.2.0-draft\` candidate only.
- D2-07/D2-08 privacy now includes parsed IPv6 endpoint detection and bounded internal DNS suffix matching; schema-valid IPv6 fixture and publisher-reference-model rejection are included in CI #283. Rejected values do not reach the simulated provider.
- D2-09 package digests remain unchanged: Foundation Demo \`df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b\`; Universal Diagnostics \`2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da\`. Provenance now includes aggregate boundary and IPv6 evidence.
- CI #272 and #276 exposed test-only harness defects (template delimiter and IPv6 regex compilation); the fixes are covered by CI #283. Earlier failed runs remain visible and are not counted as passes.
- Current PR #4 head: \`343213092f06f4236065824a38b7a82b43160a73\`, OPEN / DRAFT / UNMERGED. Compared with the tested source/test commit, only seven documentation/provenance files have changed; no source, test, workflow, schema or package-tooling changes follow the tested commit.
- Matched readiness remains **NOT READY**. Device 1 acknowledgement of H-0003/H-0004 and owner acceptance remain pending; final host package profile, accepted host APIs and executable host test route remain blocked. No host/runtime/device acceptance or release is claimed.



## Matched-readiness evidence artifact — 27 December 2026

The structured Device 2 matched-readiness audit is now recorded at `docs/audits/DEVICE2_MATCHED_READINESS_2026-12-27.json` (commit `df5bc17ad4890e65c5bb9e72cd91d0bb08e61ebb`). It records plugin-side passes separately from final package-profile, paired host/adapter and physical-device gates, all of which remain blocked/pending Device 1 acceptance. The audit explicitly preserves PR #4 as open/draft/unmerged and forbids treating plugin-side CI as host acceptance.


## Latest exact-head verification — CI #288 — 27 December 2026

- Latest plugin source/test head: `d1d30990e248a82a614bec565c248a7a45e9c884`.
- Exact-head CI #288 [52049953248](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049953248): **SUCCESS — 142 passed, 0 failed, 0 skipped**.
- D2-05 now explicitly qualifies the compressed package ceiling: a structurally valid candidate ZIP whose compressed archive exceeds 25 MiB is rejected at the package-size preflight before ZIP parsing. The test uses five 5 MiB deterministic pseudo-random payloads so the archive exceeds the 25 MiB ceiling. Together with the earlier tests, coverage includes 61/62 payload-file count, 64 ZIP entries, 5 MiB/5 MiB+1 per-file, 25 MiB/25 MiB+1 expanded payload, and compressed archive size above 25 MiB.
- D2-07/D2-08 privacy tests for IPv6 and bounded internal DNS endpoint suffixes remain passing; D2-09 reference package digests remain unchanged and provenance is updated to CI #288.
- Qualification remains limited to immutable Device 2 `0.2.0-draft`; Device 1 final package profile/owner acceptance and host API/test route remain pending. PR #4 remains **OPEN / DRAFT / UNMERGED**. No host/runtime/device acceptance or release is claimed.


## Latest live PR reconciliation after CI #288 — 27 December 2026

- Current implementation PR #4 head: \`b58c794e40bf62ab14a82296a12de34c3158102b\`; PR remains **OPEN / DRAFT / UNMERGED**, base \`device-2/diagnostics-test-prep\`.
- Latest source/test head: \`d1d30990e248a82a614bec565c248a7a45e9c884\`; exact-head CI #288 [52049953248](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049953248): **SUCCESS — 142 passed, 0 failed, 0 skipped**.
- Compare from source/test head to current PR head shows seven documentation/provenance files only. No source, test, workflow, schema or package-tooling changes follow the tested commit.
- D2-05 now includes compressed archive, aggregate expanded payload, per-file size, payload count and ZIP-entry boundaries, all against the immutable Device 2 \`0.2.0-draft\` candidate only. D2-07/D2-08 privacy includes IPv6 and internal DNS endpoint handling; D2-09 provenance is updated to CI #288.
- Matched readiness remains **NOT READY**. Device 1's canonical ledger still records the Device 2 consumer review as PENDING; H-0003/H-0004 acknowledgement and explicit owner acceptance remain outstanding. Final host profile, accepted host APIs and host test route remain blocked.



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


## Latest PR/source-test reconciliation after CI #295 — 27 December 2026

- Live PR #4 head: \`87487ae03ee560a1eab681201cc1e42749e20fd6\`; state **OPEN / DRAFT / UNMERGED**, base \`device-2/diagnostics-test-prep\`.
- Exact source/test head: \`093393e1a8b3cd73adb11dbe947b6a00fbf17151\`; CI #295 [52050438247](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050438247): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- Compare from the tested source/test head to the current PR head shows seven documentation/provenance files only; no source, test, workflow, schema or package-tooling changes follow the tested commit.
- D2-05 package candidate boundaries now include exact 25 MiB compressed archive acceptance, greater-than-25 MiB compressed archive rejection before ZIP parsing, exact 25 MiB expanded acceptance and +1 byte rejection, 5 MiB per-file acceptance and +1 byte rejection, and 61/62 payload plus 64 ZIP entry checks.
- D2-07/D2-08 privacy includes IPv4/IPv6, MAC, URI, Windows/UNC path, and bounded named DNS/internal endpoint rejection before simulated provider invocation. D2-09 package provenance records exact digests and CI #295.
- D2-10 matched readiness remains **NOT READY**. Device 1 coordination ledger still records Device 2 consumer review as PENDING; H-0003/H-0004 acknowledgement and owner acceptance remain outstanding. Final host package profile, accepted host APIs and host test route remain blocked.



## Latest URI privacy edge-case verification — CI #301 — 27 December 2026

- Exact source/test head: `da3bee3f188c778be40fa40b7e1222da2431dea9`.
- Exact-head CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- D2-07 and D2-08 now explicitly reject single-character URI schemes (`x://`), single-slash file URIs (`file:/`), and their matching path disclosures. The Python semantic validator and simulated publisher both passed the added cases. The report privacy provenance now pins ten schema-valid semantic-negative fixture blobs.
- This is plugin-side report/publisher validation only. No Device 1 host report generation, broker, provider or runtime is tested or accepted. Immutable contract pins and final host-profile blocker remain unchanged; PR #4 remains open/draft/unmerged.


## Latest URI privacy / exact-head reconciliation — CI #301 — 27 December 2026

- Latest source/test commit: \`da3bee3f188c778be40fa40b7e1222da2431dea9\`.
- Exact-head CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- Semantic and simulated publisher privacy now cover single-character URI schemes and \`file:\` URIs, as well as HTTP(S), FTP/content URI, IPv4/IPv6, MAC, Windows/UNC paths and bounded DNS/internal endpoints. Publisher rejection occurs before provider invocation.
- Latest live PR #4 head: \`814e399e371c582dca093d977a840aeadf648095\`, **OPEN / DRAFT / UNMERGED**. Compare from the tested source/test commit to this head shows seven documentation/provenance files only; no source, test, workflow, schema or package-tooling changes follow the tested commit.
- D2-05 exact compressed archive acceptance/rejection, aggregate expanded-size, per-file size, payload count and ZIP-entry boundaries remain passing against immutable Device 2 \`0.2.0-draft\` only. D2-09 provenance now records the current privacy fixtures and publisher checks.
- Matched readiness remains **NOT READY**. Device 1 coordination ledger still marks Device 2 consumer review PENDING; H-0003/H-0004 acknowledgement and owner acceptance remain outstanding. Final host package profile, accepted host APIs and executable host test route remain blocked.


## Final live PR pointer read-back — CI #301 — 27 December 2026

- Current implementation branch / PR #4 head: \`033a2b712365b2313858f3752947cc384da59c51\`; PR is **OPEN / DRAFT / UNMERGED**.
- Latest tested source/test head: \`da3bee3f188c778be40fa40b7e1222da2431dea9\`; CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- The exact compare from the tested source/test head to the current PR head contains only seven documentation/provenance files. No source, test, workflow, schema or package-tooling changes follow the tested commit.
- Device 1 coordination ledger read-back remains unchanged: Device 2 consumer review is **PENDING**. H-0003/H-0004 acknowledgement and explicit owner acceptance remain outstanding. Matched readiness is **NOT READY**; final host profile, accepted host APIs and host test route remain blocked.


## Latest plugin-side package/privacy evidence — CI #304 — 27 December 2026

- Exact source/test head: `0ce4429d40f328403d638a3d542469e0e413936c`.
- Exact-head CI #304 [52052635582](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52052635582): **SUCCESS — 144 passed, 0 failed, 0 skipped**.
- D2-05 strict ZIP inspection rejects unreferenced padding between local entries and before the central directory. Existing ZIP structural, metadata, path, overlap, ZIP64, compression, and resource-limit checks remain passing.
- D2-07/D2-08 now reject opaque URI schemes without slash delimiters, including `javascript:` and `data:`; simulated publisher rejects before provider invocation.
- D2-09 package digests remain unchanged: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`.
- Current implementation branch / PR #4 head after documentation/provenance update: `61a0c6b035cf36d33067da01e1e17033fe670f60`; PR remains **OPEN / DRAFT / UNMERGED**. Source/test head remains `0ce4429d40f328403d638a3d542469e0e413936c`; changes after it are documentation/provenance only.
- Device 1 ledger read-back: Device 2 consumer review remains **PENDING**. H-0003/H-0004 acknowledgement and owner acceptance are outstanding. Final host package profile, accepted host APIs and host test route remain blocked; matched readiness remains **NOT READY**.


## Device 2 consumer disposition for Device 1 Phase 1 matrix — 27 December 2026

**Reviewed source:** Device 1 matrix commit \`4c680bb66b497541f79a1411904512464ae5b03e\`, blob \`dbab522a9b31a2efb00c2886faa3977df2beabd0\`. This is a Device 2 consumer-side technical response only; it is not owner acceptance, a production pin, or permission to migrate.

### Consumer disposition

1. **Protocol and Diagnostics:** The 0.2.0-draft addition of \`diagnostics.report.present@1\` is a narrow additive protocol method, but it is not compatible with a 0.1.0 host that does not allowlist it. Old hosts must reject it. The capability remains default-deny; host dispatch-time grant/revocation checks, foreground user initiation, one request per launch, native report generation and no report-content return to plugin code are mandatory. Device 2 plugin/SDK tests are not host enforcement evidence.
2. **Package profile:** Device 2's pinned 0.2.0-draft toolchain enforces the candidate's 61 payload / 64 ZIP entry / 25 MiB expanded limits, 5 MiB per-file limit, no explicit directory entries, no data-descriptor flag, strict local/central metadata, and rejects unreferenced ZIP local-area bytes. Exact boundary and hostile archive evidence is plugin-side only.
3. **Fixture regression:** The nine omitted 0.1.0 negative cases now have equivalent named rejection subtests in \`tools/test/manifest-cli.test.js\`: runtime pair (schema), trailing slash, trailing dot, reserved device name, case-fold collision, incompatible host API minimum, exclusive maximum boundary, unknown capability, and unsupported capability version. CI #310 validates these tests. The immutable candidate fixture index and all immutable contract blobs remain unchanged; the old fixture files were not re-added to the snapshot.
4. **Device 1 source mapping and parser alignment:** Device 1 must still reconcile its 200/205/50 MiB limits against the candidate 61/64/25 MiB limits, align data-descriptor rejection and directory-entry policy, reconcile the descriptor's 50 MiB limit with the inspector's 25 MiB cap, and define the host-only \`packageName\` mapping. Device 2 does not invent a manifest field or conflate \`packageName\`, plugin ID and publisher ID. These are Device 1-owned implementation/documentation actions.
5. **Trust/runtime/device acceptance:** Identical publisher schema and passing candidate validators do not establish signature verification, publisher trust, production broker enforcement, atomic install/rollback, sandbox isolation, native Diagnostics storage/publication or physical-device acceptance.

### Exact Device 2 evidence

- Source/test head: \`4f3fd5c9b13fdf7d6fa85cbff5b1fb68fc99c219\`.
- CI #310 [52053151834](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52053151834): **SUCCESS — 154 passed, 0 failed, 0 skipped**.
- D2-05 strict ZIP local-area gap rejection and exact package boundaries; D2-07/D2-08 opaque \`javascript:\` and \`data:\` URI rejection in validator and simulated publisher; nine negative manifest cases; D2-09 provenance records and unchanged reproducible package digests.
- Current implementation branch / PR #4 head: \`e3510addf535f24ccbf06615f3d145d9f458dd73\`, open/draft/unmerged. Compare from tested source/test head to current PR head contains documentation/provenance updates only.
- Immutable contract candidate remains \`0.2.0-draft\`, Host API \`1.1.0\`, owner acceptance false, production pin false.

### Decision and blockers

**Device 2 consumer review disposition: TECHNICAL RESPONSE SUPPLIED; MATCHED READINESS NOT READY.** Device 1's latest coordination ledger still records the consumer review and explicit owner acceptance as pending. Device 1 must read back and reconcile this response. No contract migration, production pin, Device 1 source edit, merge, signing, trust enrolment, APK build/install, release or deployment is performed. Keep the Device 1 0.1.0-draft baseline unchanged until the owner explicitly accepts a reconciled immutable candidate and both devices complete exact-pin cross-consumer tests.

