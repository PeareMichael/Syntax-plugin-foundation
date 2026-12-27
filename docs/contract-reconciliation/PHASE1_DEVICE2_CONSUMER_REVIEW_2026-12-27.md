# Device 2 Phase 1 Contract Consumer Review — 27 December 2026

**Handoff ID:** H-0003  
**Producer:** DEVICE_2 / `PeareMichael/Syntax-plugin-foundation`  
**Consumer:** DEVICE_1 / `PeareMichael/Syntax`  
**Authority:** SYNTAX PMS Master Plan and Single Source of Truth, 27 December 2026  
**Disposition:** CONSUMER REVIEW COMPLETE — CHANGES REQUIRED BEFORE CANDIDATE PROMOTION  
**Owner acceptance:** NOT REQUESTED BY THIS RECORD / STILL PENDING  
**Production contract migration:** NOT PERFORMED

## 1. Exact reviewed inputs

- Device 1 master-plan branch: `milestone/device-1-host-autonomous-remaining-work-2026-12-26`.
- Master-plan file blob fetched: `fa4fc86962a3dd512255dbf9ebccdd80580949cf`.
- Parallel completion plan file blob fetched: `8827fc2e3ea2364625913a92d4680e7bb7c28b3c`.
- Device 1 compatibility matrix: `docs/contract-reconciliation/PHASE1_PRODUCTION_CONTRACT_COMPATIBILITY_MATRIX_2026-12-27.md`, matrix commit `4c680bb66b497541f79a1411904512464ae5b03e`, blob `dbab522a9b31a2efb00c2886faa3977df2beabd0`.
- Device 1 host baseline: `PeareMichael/Syntax@fix/installer-retained-state-lifecycle`, commit `0d3045c28aa98aa54447e26b4c11f8924f8a515a`; descriptor `7bd84c02b187a9d630e8c868b68c4be8d67f4e85`; capability catalogue `801743cb9babc85a8eec833cae999f2653a77db6`; fixture index `8f7fb7e18738bba74f39b3228fa608f25aae237c`.
- Device 2 immutable candidate source pin: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`; copied snapshot branch `contract/0.2.0-draft-snapshot`, commit `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- Device 2 candidate descriptor: `0.2.0-draft`; Host API `1.1.0`; capability catalogue `1.1.0-draft`; fixture-set `0.2.0-draft`.
- Device 2 candidate blobs independently fetched: manifest schema `b840bf6d00a87a78e21b5163f8fd1096f1254233`; capability catalogue `e19afc4901904523f428f039ab697fdc62e4c095`; package specification `b303e15d68973fdad138a969632daa814d510599`; protocol `02acb2a7c0588854c23c7da0c797ce40e0941f8b`; fixture index `6cd090451842b570551f11acedbfa0e1605712de`; hostile ZIP index `e029f71b89fcfb33c98c32f7cd72b2256079ce38`.

The two contract pins remain different draft candidates. This review does not select or promote either one.

## 2. Consumer verdict

Device 2 agrees with Device 1's recommendation: **do not promote the current 0.2.0-draft candidate or migrate the host baseline yet.** The candidate has meaningful additive Diagnostics functionality but also restrictive package-profile changes and an incomplete negative-fixture carry-forward set. The current Device 1 host implementation does not yet implement the candidate's package limits and parser rules.

The Device 2 candidate may continue as a separately identified draft proposal. Device 1's 0.1.0-draft / API 1.0.0 host baseline remains unchanged until the owner explicitly accepts a reconciled production contract and Device 1 publishes the authoritative immutable pin.

## 3. Confirmed fixture regression / omissions

Directly compared the two immutable fixture indexes:

- Device 1 0.1.0 fixture index: 6 positive, 4 negative-schema, 11 negative-semantic, 42 hostile-archive cases.
- Device 2 0.2.0 candidate fixture index: 10 positive, 3 negative-schema, 3 negative-semantic, 44 hostile-archive cases.

The candidate adds four Diagnostics positive vectors and two hostile-archive cases, but does not carry forward nine existing negative manifest vectors:

**One schema-negative vector omitted**
1. `manifest.invalid-runtime-pair.json` — unsupported runtime name/version pair.

**Eight semantic-negative vectors omitted**
1. `manifest.invalid-path-trailing-slash.json` — non-canonical path ending in slash.
2. `manifest.invalid-path-trailing-dot.json` — path segment ending in dot.
3. `manifest.invalid-path-reserved-device-name.json` — reserved device-name segment.
4. `manifest.invalid-path-case-collision.json` — case-fold collision.
5. `manifest.invalid-host-api-incompatible.json` — descriptor host API outside manifest range.
6. `manifest.invalid-host-api-maximum-exclusive.json` — exclusive upper-bound handling.
7. `manifest.invalid-unknown-capability.json` — unknown requested capability.
8. `manifest.invalid-unsupported-capability-version.json` — unsupported capability version.

**Required Device 2 action:** restore these vectors or add equivalent candidate-specific vectors, ensure each is indexed in the 0.2.0 fixture set, and ensure the validator proves the intended failure category. Retain all existing positive, semantic, schema, publisher-binding, report privacy and hostile-archive coverage. Do not weaken the candidate validator to make a vector pass.

This is a candidate-quality correction, not approval to change the production pin. It should be implemented on a clearly labelled Device 2 proposal/work branch while preserving the immutable snapshot branch.

## 4. Package-profile compatibility findings

The candidate is not merely an additive schema update.

| Rule | Device 1 baseline | Device 2 candidate | Consumer assessment |
|---|---:|---:|---|
| Manifest payload files | Up to 200 | Up to 61 | Breaking restriction; candidate fixture/validator must enforce it |
| Total expanded payload | 50 MiB | 25 MiB | Breaking restriction; host parser/resource limits must align |
| Total ZIP entries | Host profile allows up to 205 | 64 maximum (61 payload + 3 metadata) | Breaking restriction |
| Explicit directory entries | Safe non-colliding markers may be ignored | Forbidden | Breaking archive-acceptance change |
| Data descriptors | Allowed when local/central metadata and streamed CRC/size agree | Forbidden | Breaking archive-acceptance change |
| Compressed package | 25 MiB | 25 MiB | Same |
| Individual expanded file | 5 MiB | 5 MiB | Same |
| Expansion ratio | 100:1 | 100:1 | Same |

Device 2's stricter limits can be a defensible bounded package profile, but they reject packages that the Device 1 baseline may currently accept. The package format label `syntax-plugin-zip/1` does not erase this semantic incompatibility.

**Required paired action:**
- Device 2 retains and tests the exact candidate ceilings and rejection cases.
- Device 1 reconciles manifest validator, package descriptor, strict ZIP inspector and package-specification prose so all host-side ceilings and parser rules agree.
- Both devices run exact-pin cross-consumer tests after the owner chooses the contract.
- No package is called host-compatible or installable before this is complete.

## 5. Diagnostics capability and protocol assessment

The candidate adds default-deny `diagnostics.report.present@1` and `diagnostics.report.present`, with a closed request/result contract. Device 2 supports the plugin-side design in principle, subject to host acceptance of all of these semantics:

- foreground and user-initiated launch;
- at most one report request per explicit launch;
- dispatch-time capability checking and immediate revocation enforcement;
- host-generated, native, privacy-filtered report;
- plugin receives only opaque report ID and accepted acknowledgement;
- report contents are never returned to plugin code;
- copy/export remain explicit host user actions.

Device 1's 0.1.0 baseline does not define this capability or method. A 0.1.0 host must reject the unknown method/capability rather than silently emulate it. Device 2's Diagnostics plugin must remain clearly marked candidate-only until Device 1 and the owner accept the contract.

The Diagnostics Report v1 schema and host-mediated publisher interface remain proposals. Device 2 owns schema/client-side validation and simulated interface conformance; Device 1 owns authoritative host privacy filtering, report generation, provenance, storage, consent and any publication authority. No plugin credentials, direct network capability or publisher privilege are introduced.

## 6. Host model mapping and open questions

1. **Host `packageName` field:** Device 1's `PluginRecord` / `PluginPackageDescriptor` require `packageName`, which is not a manifest field. Device 1 must define whether it is derived from `manifest.id`, generated by the host, or removed. Device 2 will not invent a second plugin identity.
2. **REQUEST_TIMEOUT:** Device 2 supports bounded handling of a host-delivered timeout response. The host/contract must still define deadline ownership, timeout delivery, cancellation on stop/revocation, and late-response handling. Device 2 will not add an SDK-local timer or decide host policy without a pinned contract.
3. **Diagnostics report ownership:** host creates, filters, validates and stores report data; plugin receives only acknowledgement and opaque ID. This boundary must remain explicit in both contracts.
4. **Publisher identity:** Device 2 can validate statement shape and digest binding; only Device 1 can own trust roots, key enrolment, signature verification and trust decisions.

## 7. Recommended resolution sequence

1. Device 2 restores/replaces the nine omitted negative fixture vectors on a separate candidate-preparation branch; run Python semantic/schema validation, independent Ajv and the complete Goal 1 suite.
2. Device 1 aligns its host package descriptor, manifest validator, ZIP inspector and specification with the candidate limits if the owner chooses that profile; preserve the existing host baseline until then.
3. Both devices exchange exact immutable candidate pins and independently run cross-consumer fixture/package checks.
4. Resolve `packageName`, Diagnostics consent/foreground semantics, report privacy/storage boundary, timeout/deadline/cancellation semantics and compatibility failure behaviour.
5. Complete threat/privacy/resource-limit review and record the migration/rejection impact.
6. Device 1 presents the reconciled proposal for explicit owner acceptance.
7. Only after acceptance may Device 1 publish the production-authoritative pin and Device 2 consume it. No automatic migration follows from this review.

## 8. Device 2 current CI and worktree status at review time

- Implementation branch: `device-2/universal-plugin-foundation-2026-12-26`.
- Latest branch HEAD at review: `1840fcad0194a151aee8414dee02e4cb6ae32903` (documentation-only follow-up after source/test commit below).
- Source/test commit under exact-head verification: `612153db22f067ab24b9763bf83e542635768f0e`.
- CI run `52044310190`, attempt 1 failed only because Maven Central returned HTTP 429 while resolving `exec-maven-plugin:3.5.1` for the Commons Compress structural probe. Python schema/semantic checks, Diagnostics schema/privacy checks, independent Ajv, deterministic hostile corpus generation all passed; the structural probe and downstream suite were skipped due to dependency-resolution failure.
- A failed-job-only retry was requested. At review time attempt 2 was in progress; do not claim a pass until its final job conclusion is read.
- PR #4 remains OPEN / DRAFT / UNMERGED. No merge or retargeting.
- No host adapter, production contract change, signing, trust enrolment, APK build/install, external publication, deployment or release was performed.

## 9. Consumer handoff and requested Device 1 action

**H-0003 producer disposition:** CONSUMER REVIEW COMPLETE — CHANGES REQUIRED BEFORE CANDIDATE PROMOTION.

Device 1 is asked to:
1. Acknowledge this review in the canonical coordination ledger.
2. Confirm the owner-facing package-profile decision remains pending.
3. Continue Device 1-owned host parser/limit and `packageName` mapping work independently.
4. Return any corrections to the nine-vector inventory or candidate semantics.
5. Do not treat this review as production contract acceptance.

Device 2 will now continue the nine-vector candidate restoration and other independent plugin-side Cycle 5 work. Consumer acceptance of the producer handoff is not claimed.


## Candidate negative-fixture restoration follow-up — 27 December 2026

**Status:** DEVICE_2 CANDIDATE PREPARATION COMPLETE — TESTED; DEVICE_1 CONSUMER ACKNOWLEDGEMENT AND OWNER ACCEPTANCE STILL PENDING.

- Candidate-preparation branch: `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`.
- Exact tested head: `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`.
- Fixture-set blob: `c2fe0572ae35ede5d72c77a12aaf490f4e5ab0f1`.
- Python validator blob: `7f84454dba4cb74fe2e49e3d300fc9b42692816e`.
- Ajv validator blob: `efa22bc11ebef685c88943187c4d4699ecb3a470`.
- Exact CI [run 52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345): SUCCESS. Python validator 91 checks; all nine restored vectors rejected for their intended reasons; Ajv fixture-index parity; 44-case hostile ZIP generation; Commons Compress structural probe; deferred package/streaming checks.
- The original immutable snapshot branch remains at `1f9d3233befd44851fcf4e8e934891b8f6a022ea`. The candidate-preparation branch is not merged, not production-pinned and not owner-accepted.
- Device 2 implementation-branch CI #236 retry [52044310190](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52044310190), attempt 2, SUCCESS: 130/130 Goal 1 tests on source/test commit `612153db22f067ab24b9763bf83e542635768f0e`.
- Implementation branch documentation read-back now records the CI #236 closeout and candidate fixture restoration in Start Here, progress, Cycle 5 closeout and compatibility matrix.
- Device 1 requested to acknowledge the restored fixture proposal, verify the exact branch/pins, and return any semantic or compatibility corrections. Owner acceptance remains pending.


## Automated exact-pin cross-repository comparison — CI #255 — 27 December 2026

- Added `tools/compare_contract_snapshots.py` and workflow checkout of the exact Device 1 host baseline commit `0d3045c28aa98aa54447e26b4c11f8924f8a515a`; Device 2 candidate snapshot base remains `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- Exact workflow head: `6da4122d8e1ad4ede42651a3b93c9076ae1c5887`.
- Exact CI [run #255 / 52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058): SUCCESS. Cross-repository comparison step passed, along with Python 91 checks, independent Ajv, 44-case hostile ZIP generation, Commons Compress structural probe and deferred package/streaming checks.
- Machine-readable comparison output classified the result as `READ_ONLY_DRAFT_COMPATIBILITY_COMPARISON_NOT_ACCEPTANCE` and verified:
  - host contract 0.1.0-draft / API 1.0.0; candidate 0.2.0-draft / API 1.1.0;
  - negative schema fixture sets equal (4) and negative semantic fixture sets equal (11); candidate retains all host positive fixtures and adds four (6 → 10); hostile archive cases 42 → 44;
  - only added capability and method are `diagnostics.report.present`;
  - manifest `files.maxItems` 200 → 61;
  - compressed package 25 MiB and per-file 5 MiB remain equal; expanded payload 50 → 25 MiB; expansion ratio remains 100:1;
  - safe directory markers and conditional data descriptors allowed by host baseline but forbidden by candidate;
  - publisher-statement schema is byte-identical.
- This automates the compatibility delta, not acceptance. It intentionally fails if an unreviewed capability, method, fixture regression or package-profile delta appears. It does not alter either source pin or make the contracts compatible.


## Device 2 response to the Device 1 compatibility matrix — 27 December 2026

**Reviewed Device 1 matrix:** commit `4c680bb66b497541f79a1411904512464ae5b03e`, blob `dbab522a9b31a2efb00c2886faa3977df2beabd0`.

**Disposition:** MATRIX FINDINGS CONFIRMED FOR THE IMMUTABLE 0.2.0-DRAFT SNAPSHOT; NO PROMOTION OR HOST-INTEGRATION READINESS CLAIM.

Device 2 rechecked the exact matrix against the immutable candidate snapshot and agrees with the central compatibility findings:

1. The immutable `syntax.plugin-host 0.2.0-draft` candidate is not an accepted production pin. Device 1's `0.1.0-draft / API 1.0.0` baseline remains unchanged.
2. The nine omitted negative manifest vectors identified in the immutable candidate snapshot remain a valid snapshot finding. Device 2 separately restored/equivalently tested them on the candidate-preparation branch recorded above (head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`, fixture-set blob `c2fe0572ae35ede5d72c77a12aaf490f4e5ab0f1`, CI [52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345)); that remediation branch does not rewrite or silently replace the immutable snapshot.
3. Package-profile incompatibility remains real: Device 2's candidate requires 61 payload files, 64 total ZIP entries and 25 MiB expanded payload, and forbids explicit directory entries and data descriptors. Device 1's reviewed host baseline still has wider/different parser limits and descriptor behaviour. Device 2 now has plugin-side boundary evidence, not host parser acceptance.
4. Device 1's separate `packageName` field mapping remains unresolved. Device 2 will not invent a manifest field or conflate `manifest.id`, publisher identity and host package metadata.
5. The Diagnostics capability is not available in the 0.1.0 host baseline. The plugin-side one-request/session limit and safe acknowledgement handling do not replace host dispatch-time capability checks, revocation, foreground/user-initiation enforcement or broker limits.
6. Diagnostics report schema/privacy and publisher interface are still proposals. Device 1 owns authoritative report generation, native privacy filtering, local storage, consent, publisher trust and any external provider integration. Device 2's fake publisher is not host implementation or a real publication test.

### Latest Device 2 evidence relevant to the matrix

- Latest plugin source/test commit: `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`.
- Exact-head CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): SUCCESS, **140 passed, 0 failed, 0 skipped**.
- D2-05: 61 payloads / 64 ZIP entries accepted; 62 payloads rejected before archive creation; 5 MiB individual payload accepted; 5 MiB + 1 byte rejected. These tests qualify only the immutable Device 2 draft profile.
- D2-06: Universal Diagnostics limits report attempts to one per SDK client/session. This is plugin-side defence; the host must independently enforce launch and broker limits.
- D2-07: semantic report validation rejects inconsistent severity counts, sensitive tokens/paths, bare IPv4 and MAC identifiers, content/FTP URIs, UNC paths and named network endpoints.
- D2-08: fake publisher tests bind approval to the exact report digest and reject malformed idempotency keys and sensitive endpoint/path values before provider invocation. No credentials or real provider were used.
- D2-09: reproducible reference-package digests remain Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` and Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`; provenance pins CI #270, the source/test head, report schema and seven newly added semantic-negative report fixture blobs.
- D2-10: five-cycle evidence remains audited, but real host installation/lifecycle acceptance is not complete.

### Matched-readiness disposition

| Readiness dimension | Device 2 evidence | Device 1 / cross-device status |
|---|---|---|
| Universal plugin foundation source/tests | **PASS — plugin-side only**, CI #270 140/140 | Does not establish host compatibility |
| Candidate package-profile boundaries | **PASS — draft profile only** | Host parser/descriptor limits not yet aligned or accepted |
| Diagnostics plugin request/privacy behaviour | **PASS — local/simulated tests** | Host capability, report generation, filtering, storage and revocation route not supplied |
| Publisher simulation/provenance | **PASS — reference only** | Host trust roots, credentials, consent and provider implementation absent |
| Exact-pin cross-consumer package/adapter tests | Not yet runnable against an accepted host route | **BLOCKED** |
| Final package profile / production pin | Not accepted by Device 2 as a production contract | **PENDING explicit owner acceptance** |
| Host installation/runtime/device acceptance | Not performed by Device 2 | **BLOCKED pending Device 1 implementation and test route** |

**Matched readiness: NOT READY.** Device 2 plugin-side evidence is substantially complete for the current draft candidate, but it does not match Device 1's current host implementation. The package profile, host identity mapping, Diagnostics broker/report boundary and host test route must be reconciled before adapter/host tests or production acceptance.

### Requested Device 1 reconciliation

- Acknowledge this H-0003 response and the H-0004 producer update in the canonical Device 1 coordination ledger.
- Confirm whether Device 1 intends to align its host parser/descriptor with the candidate profile or requests a revised candidate profile; preserve the existing 0.1.0 host baseline until explicit owner acceptance.
- Resolve `packageName` mapping and supply the accepted Diagnostics host API, dispatch/revocation semantics and real host test route.
- Once the host implementation and route exist, exchange exact immutable pins and run paired cross-consumer, package, adapter and host tests. Do not infer readiness from CI #270.

This is Device 2's consumer review response only. It is **not** Device 1 acknowledgement, owner acceptance, production pinning, host integration approval or release authority.


## Superseding privacy and matched-readiness evidence — CI #283 — 27 December 2026

- Latest exact plugin source/test head: `7fb810f43ff05f5f2f323d6876acbe43574a14f2`; exact-head CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693): **SUCCESS — 141 passed, 0 failed, 0 skipped**.
- CI #283 includes the IPv6 and private/internal DNS report privacy cases in both semantic validation and simulated publisher rejection. New fixture blob: `979bc7510f596434908d13d6d3beda2a18fde8c8`.
- This supersedes CI #270 as the latest plugin-side evidence. Package profile, immutable pins and Device 1 host baseline are unchanged.
- Matched readiness remains **NOT READY**. Device 2 has strengthened its draft plugin-side evidence only. Device 1 acknowledgement/owner acceptance, accepted final package profile, package identity mapping, Diagnostics host broker/API and real host test route remain pending. No host integration or device acceptance is inferred from CI #283.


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

