# SYNTAX Plugin Foundation — Compatibility Matrix

**Snapshot date:** 25 December 2026  
**Status:** V0.4 candidate local evidence; real host integration blocked.

## Exact Device 2 baseline

| Field | Value |
|---|---|
| Repository | `PeareMichael/Syntax-plugin-foundation` |
| Branch | `device-2/pf-0-baseline-sdk-foundation` |
| V0.4 tested source commit | `64a465f4005da85f63ad18f30801435febd755fa` |
| SDK package version | `@syntax/plugin-sdk 0.1.0` |
| Developer toolchain | Node.js 22; Python 3.12 |
| Python validation dependencies | `jsonschema==4.26.0`; `rfc8785==0.1.4` |
| Independent JS validator | Ajv 8.17.1; ajv-formats 3.0.1 |
| Host contract source | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Contract | `syntax.plugin-host 0.2.0-draft` |
| Protocol | `syntax.plugin/1` |
| Manifest schema | v1; JSON Schema Draft 2020-12 |
| Package format | `syntax-plugin-zip/1` draft |
| Host API | `1.1.0` |
| Capability catalogue | `1.1.0-draft` |
| Fixture set | `syntax.plugin-contract 0.2.0-draft` |
| Fixture-set Git blob SHA | `6cd090451842b570551f11acedbfa0e1605712de` |

## V0.4 generic demo package evidence

| Field | Value |
|---|---|
| Generic sample ID | `org.example.syntax.foundation-demo` |
| Sample version | `0.1.0` |
| Package SHA-256 | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` |
| Package format | `syntax-plugin-zip/1` local draft layout |
| Signature status | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` |
| Publisher trust | `NOT_EVALUATED` |
| Host installable | `false` |
| Compatibility status | `HOST_TEST_BLOCKED` |
| Host test status | `BLOCKED` |
| Host blocker | Device 1 host test-install path/runtime/admission gates are not ready. |

The package was generated transiently during CI; the SHA-256 is the recorded identity of that exact test artifact. It is not a signed or host-installable package.

## Test evidence

| Test layer | Exact evidence | Result |
|---|---|---|
| Full contract/reference + SDK workflow | [GitHub Actions run 51716699463](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51716699463), commit `64a465f4005da85f63ad18f30801435febd755fa` | PASS |
| Python schema/semantic/JCS reference | Same run; 82 checks | PASS |
| Independent Ajv schema conformance | Same run | PASS |
| Hostile ZIP corpus generation | Same run; 44 indexed cases | PASS |
| Commons Compress structural reference | Same run; 28 early rejects, 16 deferred | PASS |
| Package-stage reference tests | Same run; 16 rejects, 2 streaming-stage rejects | PASS |
| SDK/CLI/package/example tests | Same run; 51 tests, 0 failures | PASS |
| Starter create → validate smoke | Same run | PASS |
| Foundation demo create → validate → package → inspect → compatibility report | Same run; digest above | PASS |
| Real SYNTAX install/start/interact/diagnose/stop/remove | Device 1 test path unavailable | **BLOCKED** |

## Host compatibility status

| Host component | Current status | Evidence / owner |
|---|---|---|
| Android browser host | Separate Device 1 workstream | Device 1 repository |
| Plugin admission/installer | Not implemented in reviewed Device 1 baseline | Device 1 Goal -1 audit |
| Host-controlled JS runtime | Candidate architecture only; no runtime/device proof | Device 1 |
| Host broker/transport | No concrete bridge mapping supplied | Device 1 review required |
| Plugin lifecycle authority | Host-owned; no real host path exercised | Device 1 |
| User capability grant UI | Host-owned; no real host path exercised | Device 1 |
| Host diagnostics surface | Host-owned; no real host path exercised | Device 1 |
| Real test-install route | Not available in reviewed Device 1 baseline | **BLOCKED** |

Latest reviewed Device 1 references:
- Goal -1 consolidation: `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`.
- Goal -0.5 readiness: `PeareMichael/Syntax@87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.

## Interpretation

A passing local package/SDK suite proves only Device 2's pinned-contract and local-tool behaviour. It does not prove Android host compatibility, runtime isolation, publisher authenticity, user-grant enforcement by the host or real plugin installation. The generic Foundation Demo is not one of Device 1's canonical reference plugins. Its fake-transport test remains explicitly simulated.

Update this matrix only with exact commits, immutable contract/fixture pins, package digests and real host evidence. Never replace a blocked result with a simulated pass.


## V0.6 Goal 1 final local verification snapshot

| Field | Value |
|---|---|
| Tested source commit | `c15180040f932e2a6a00ef3ed3b2894c73c16fe4` |
| Full verification run | [51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100) — SUCCESS |
| One-command gate | `npm run verify:goal1` — PASS |
| Local handoff verifier | `PASS_LOCAL_HANDOFF` |
| SDK/CLI/package/example/handoff tests | 59 passed, 0 failed |
| Strict TypeScript consumer | PASS |
| Cross-process package reproducibility | PASS |
| Starter/package partial-output cleanup | PASS |
| Foundation demo package SHA-256 | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` |
| Contract source pin | `293baa3555d3292b93427fbc203b01d3415c805f` |
| Fixture-set Git blob | `6cd090451842b570551f11acedbfa0e1605712de` |
| Local five-cycle records | Present and cross-checked |
| Remote Device 1 state from local verifier | NOT_QUERIED |
| Real SYNTAX host install/lifecycle | **BLOCKED — Device 1 dependency** |

The full five-cycle local verification is complete. Goal 1 itself remains **INCOMPLETE** until the exact test package can be properly trusted/admitted and passes install, start, interaction, diagnostics, stop and removal through the actual SYNTAX host. The package digest above remains for the explicitly untrusted test-placeholder archive; it must not be installed.

## Device 2 Universal Diagnostics candidate — 26 December 2026

| Field | Verified result |
|---|---|
| Status | **Device 2 candidate verified; actual host integration blocked** |
| Task branch head at recheck | `0187d9d6af8af0a13b252d3850e4d2be203ae1b9` |
| Candidate source/test/tooling commit | `fd6046f8bc61c5bd690c96117f9f627fb7547edb` |
| Full verification | [52001716871](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52001716871) — SUCCESS |
| Full SDK/CLI/package/example/handoff suite | **68 passed, 0 failed, 0 skipped** |
| Candidate-specific tests | 9 passed; **SIMULATED / LOCAL ONLY** |
| Plugin / publisher | `org.example.syntax.universal-diagnostics` / `org.example.syntax.development` (development placeholders) |
| Capability | `diagnostics.report.present` v1 only |
| Contract / host API | `syntax.plugin-host 0.2.0-draft` / `1.1.0`; immutable source pin `293baa3555d3292b93427fbc203b01d3415c805f` |
| Fixture blob | `6cd090451842b570551f11acedbfa0e1605712de` |
| Candidate source SHA-256 | `33a7cbcf926b96df98fd47edb4ff3c70414651a591415972b5cac1a42911e9cd` |
| Test-only package SHA-256 | `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e` |
| Deterministic reproduction | PASS — byte-identical in separate output directories |
| Signature / trust | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` / `NOT_EVALUATED` |
| Host installable | **false** |
| Actual SYNTAX install/lifecycle | **BLOCKED — Device 1 dependency** |

The full repository verification and test-only packaging smoke passed in CI. The archive was transient and removed after verification; it is not signed, trusted or installable. The candidate's nine tests remain simulated/local only.

Device 1's experimental runtime branch `work/syntax-android-plugin-runtime-isolation-v0.1` at `719b7a63dee753a28fc62eedc24fbc1372286c9a` passed JVM tests and instrumentation-source compilation in [run 52000650391](https://github.com/PeareMichael/Syntax/actions/runs/52000650391), but its own security review still records missing production wiring, consent/trust admission integration and device validation. Device 1 contract PR [#20](https://github.com/PeareMichael/Syntax/pull/20) remains draft and unmerged; host contract `0.1.0-draft` / API `1.0.0` is not migrated to Device 2's `0.2.0-draft` / API `1.1.0` pin.

**Integration decision:** no speculative adapter. Wait for an accepted immutable compatible host contract, production bridge/bootstrap, host-enforced trust/consent/capability path and controlled host test-install evidence. No signing, installation, merge, release, publication or deployment is claimed.


## Phase 1 consumer review and restored candidate negative fixtures — 27 December 2026

- Device 1 baseline: `0.1.0-draft` / Host API `1.0.0`; Device 2 candidate: `0.2.0-draft` / Host API `1.1.0`. Neither is production accepted.
- Device 2 review H-0003: `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md` on the canonical coordination branch. Recommendation: preserve both pins until the owner explicitly accepts one reconciled contract.
- Candidate-preparation branch: `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`; exact tested head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`.
- Restored negative vectors: unsupported runtime pair; trailing slash; trailing dot; reserved device name; case-fold collision; host API incompatible minimum; exclusive maximum boundary; unknown capability; unsupported capability version.
- Candidate-specific API boundary values are deliberate: host API 1.1.0 is outside minimum 1.2.0 and is equal to (therefore excluded by) maximumExclusive 1.1.0.
- Fixture-set blob `c2fe0572ae35ede5d72c77a12aaf490f4e5ab0f1`; Python validator blob `7f84454dba4cb74fe2e49e3d300fc9b42692816e`; Ajv validator blob `efa22bc11ebef685c88943187c4d4699ecb3a470`.
- CI [52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345): SUCCESS — Python 91 checks; exact expected semantic rejection for all eight semantic vectors; schema rejection for the runtime-pair vector; Ajv and fixture-index parity; 44-case hostile ZIP, Commons Compress and deferred package/streaming checks passed.
- This candidate-preparation branch does not change the immutable snapshot or production contract pin. Device 1 parser/resource alignment and owner acceptance remain pending.


## Automated cross-repository comparison evidence — 27 December 2026

The exact Device 1 baseline and Device 2 draft candidate are compared in candidate-preparation CI, not inferred from version strings:

- Device 1 baseline commit: `0d3045c28aa98aa54447e26b4c11f8924f8a515a`.
- Device 2 candidate base commit: `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- Comparison script: `tools/compare_contract_snapshots.py` on `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`.
- Exact comparison workflow head `6da4122d8e1ad4ede42651a3b93c9076ae1c5887`; CI #255 [52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058): SUCCESS.
- Output classification: `READ_ONLY_DRAFT_COMPATIBILITY_COMPARISON_NOT_ACCEPTANCE`.
- Verified negative fixture sets now match (4 schema / 11 semantic); positive fixtures 6 → 10; hostile archive cases 42 → 44; only additional capability/method is `diagnostics.report.present`; manifest files max 200 → 61; expanded payload 50 → 25 MiB; directory entries and data descriptors become forbidden; publisher-statement schema byte-identical.
- The comparison is a regression guard, not a production compatibility or owner-acceptance claim.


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



## Device 1 latest host/interface re-audit — 27 December 2026 (latest branch audit)

**Purpose:** Re-check the actual Device 1 contract, host broker/runtime and lifecycle evidence before proposing any Device 2 integration. This is a read-only consumer audit; it does not accept or change either contract.

### Device 1 evidence inspected

| Evidence | Exact reference | What it proves | What it does not prove |
|---|---|---|---|
| Contract reconciliation PR #20 | `PeareMichael/Syntax@7edd3331473f76f55c4aa02b848b81b4951a19e8`; open/draft | Device 1 documents the 0.1.0-draft/API 1.0.0 baseline against the 0.2.0-draft/API 1.1.0 candidate and has independent JVM/schema/parity reference tests. | Owner acceptance, production migration, Android runtime compatibility or final package profile. |
| Lifecycle/permission PR #24 | `PeareMichael/Syntax@8c30d0d009ccd1d805e08495a50949de4caf5bf7`; open/draft | Host-side explicit capability grant gating, fail-closed decisions, serialized allow/deny/revoke and additional admission/recovery metadata checks. Exact-head JVM CI [52162683161](https://github.com/PeareMichael/Syntax/actions/runs/52162683161) and contract CI [52162683231](https://github.com/PeareMichael/Syntax/actions/runs/52162683231) passed; reported JVM evidence is 233 tests, 0 failures/errors/skips. | Active runtime-session termination, in-flight broker revocation enforcement, real plugin execution, physical-device/process-interruption proof. PR #24 explicitly lists the runtime-session adapter/host execution controller as missing. |
| Host runtime/broker implementation branch | `work/diagnostics-host-runtime-v0.1` at `4bd2414f9b4e90d4ccfb4d9887c8e91ce3c19edf`; runtime implementation note blob `dcca25e7cf8ca5bb10aa76841868e628761df1d1` | A JavaScriptSandbox/MessagePort broker and lifecycle candidate exists for the older 0.1.0-draft contract; it uses session-bound identity, current grant checks and the five older methods. | It is not shown wired into the latest PMS/permission-gate branch; package verifier defaults to reject; host services/UI are injected; no physical-device runtime proof. |
| Runtime broker method allowlist | `PluginHostBroker.java`, blob `0ef63fb1f4c8fe3aca00d55002a06a7701408c92` on the runtime branch | Allowlisted methods are `ui.panel.present`, `health.summary.read`, `storage.get`, `storage.put`, `storage.delete`. | There is no `diagnostics.report.present` method or mapping in this broker revision. |
| Diagnostics report contract proposal | `contract/diagnostics-report-v1` at `dd4ce2fcf0653f252877c851a413a2057de51377`; descriptor blob `c51570073d5c203ca487093b20516d99e6742e97`; report specification blob `4f3c7be37d9a9c7bfb303397491edb600cb6ae0d` | Device 1 has a draft 0.2.0/API 1.1.0 diagnostics-report proposal with `diagnostics.report.present@1`, default grant false, foreground/user-initiated invocation, one request per launch and host-owned native rendering. | This is a draft contract/specification branch, not a production host implementation or acceptance record. |

### Concrete compatibility findings

1. **API mismatch:** Device 2 Universal Diagnostics manifest requires Host API minimum `1.1.0`. The inspected Device 1 runtime branch is explicitly pinned to Host API `1.0.0`. It cannot accept this Diagnostics package as-is.
2. **Method mismatch:** Device 2 calls `diagnostics.report.present`; the inspected Device 1 runtime broker only implements the five legacy methods listed above. The method is not wired into the broker.
3. **Runtime/lifecycle gap:** Device 1 PR #24 adds metadata permission gating, but its own remaining-gaps section says there is no runtime-session adapter/controller proving sessions stop, callbacks block and in-flight calls reject after Deny/Revoke. The older runtime branch has a lifecycle/broker candidate, but no evidence it is integrated with the newer permission-gate branch or Diagnostics method.
4. **Package-profile mismatch:** Device 2's immutable 0.2.0-draft profile is stricter (61 payload files / 64 total ZIP entries, 25 MiB expanded, no directory entries or data descriptors) than the Device 1 0.1.0-draft baseline (200 payload files / 205 total entries, 50 MiB expanded, descriptors permitted). A shared `syntax-plugin-zip/1` label does not resolve these differences.
5. **Authority and acceptance:** Device 1 PR #20 remains open/draft; the 0.2.0/API 1.1.0 branch and Diagnostics specification are drafts. No explicit owner acceptance or common immutable production pin was found.

### Integration decision

**DO NOT PROPOSE OR START JOINT INTEGRATION YET.** Continue independent Device 2 work only. No speculative host adapter, protocol downgrade, capability substitution, package-profile weakening or contract migration is authorised.

The next valid integration checkpoint requires all of the following:
- explicit owner decision on the common contract/API and package profile;
- one accepted immutable descriptor/schema/fixture pin consumed by both repositories;
- Device 1 broker mapping and host-native Diagnostics report provider for `diagnostics.report.present@1`;
- proof that current grant/revocation decisions reach the active runtime and block in-flight/future operations;
- actual host bootstrap/entrypoint, trust/admission/consent and controlled test-install route;
- exact-head paired conformance evidence, followed by separately authorised device acceptance.

**Disposition:** Device 1 has made meaningful host-side progress, but the interfaces are not yet integration-ready. Device 2 Gate B remains **NOT READY**; SM-02 remains blocked. All observations above are draft/branch evidence, not owner acceptance or device execution.


### Device 2 Diagnostics launch-boundary regression — CI #321

- Source/test commit: `7e6841d746e90f857027e0b01edc74442f3bec0d`.
- Exact-head CI [#321 / 52188625690](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52188625690): **SUCCESS**; complete Goal 1 suite and contract/schema/privacy/package verification passed.
- Added a simulated test that a fresh SDK client for a later launch receives its own single-report allowance; repeat calls through the same client remain blocked. This guards against a process-global one-shot implementation.
- **Host-side open question:** Device 1 must prove its actual runtime/client lifecycle maps one SDK client to one explicit foreground plugin launch and disposes/revokes it correctly. The Device 2 test is not Android lifecycle evidence.
- This new test does not change the integration hold: Device 1's inspected 1.0.0 runtime broker still lacks the Diagnostics method; the 1.1.0 Diagnostics branch remains draft, and the common contract/package pin is not accepted.


## Device 1 runtime recheck — PR #27 candidate, 27 December 2026

Re-audit after Device 1's newer PMS runtime work:

- Device 1 PR #27 branch `device-1/personal-pms-browser-updater-followup-2026-12-27`, head `1e3e5adffa6072162772dd98fc839c2554fc492c`, remains open/draft/unmerged.
- This branch now contains an integrated PMS runtime composition root, AndroidX JavaScriptSandbox adapter, broker/handler registry, one-shot Run approval, trust/grant rechecks, startup generation fencing and stop/revoke lifecycle hooks. Its source/CI progress is materially newer than the previously reviewed isolated runtime branch.
- PR #27's latest recorded exact-head Android/JVM evidence is commit `381df6c7ee2587a4f5a7184a41254aa1ab324575`, 325 tests passing; instrumentation sources compiled only. No emulator/physical-device test ran. A signed validation APK workflow later succeeded on `1e3e5adffa6072162772dd98fc839c2554fc492c`, but the artifact was not installed or used to execute a plugin.
- The exact PR #27 host descriptor remains `0.1.0-draft` / API `1.0.0`; catalogue remains `1.0.0-draft`. Host broker methods are `ui.panel.present`, `storage.get`, `storage.put`, `storage.delete`, `health.summary.read`; no `diagnostics.report.present` method or capability is present.
- Device 2 remains pinned to `0.2.0-draft` / API `1.1.0`, requiring `diagnostics.report.present@1`. PR #20 remains a draft proposal and no owner acceptance/migration was found.

**Updated decision:** acknowledge the new host runtime implementation evidence, but retain integration HOLD. The current runtime branch is not a compatible Diagnostics host contract. Do not downgrade the Device 2 contract, substitute `health.summary.read`, weaken the package profile or build an adapter against an absent method. Resume interface mapping only after the host publishes an explicitly accepted compatible contract and the Diagnostics provider/native report path.

## Latest Device 2 source/test evidence

- Exact source/test head `a4bfee2bcfe066044bf9c8fb91fa9dfd037ce058`; CI #322 / run `52189020932`: SUCCESS.
- SDK/CLI suite: 157 passed, 0 failed, 0 skipped; Python contract/semantic validation, Diagnostics schema/privacy validation, independent Ajv, hostile ZIP/Commons Compress/deferred package checks and complete Goal 1 smoke passed.
- Added hostile Diagnostics acknowledgement Proxy/getter regression: malformed/throwing host response objects become fixed `INTERNAL_ERROR` and do not leak attacker-controlled text.
- Diagnostics package digest remains `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`; placeholder signature, trust not evaluated, host test blocked, not host-installable.
- Full five-cycle commit/run/count ledger: `docs/DEVICE_2_FIVE_CYCLE_EVIDENCE_RECONCILIATION_2026-12-27.md`.


## Superseding Device 2 security hardening — CI #324

- Exact source/test head `d219891493b09ff9068f0d19a05aff126292ba55`; exact-head CI #324 / `52189348526`: SUCCESS, **158 passed / 0 failed / 0 skipped**.
- Diagnostics now catches hostile getters on both the caller-supplied options object and the injected SDK client's `presentDiagnosticsReport` property; no untrusted property access escapes as a rejected promise. New proxy/getter tests assert fixed `INTERNAL_ERROR` output and no secret leakage.
- Latest Diagnostics package SHA-256 is `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; provenance updated to this exact source/test commit and run. The previous `2da343...` digest belongs to the prior source version.
- Device 1 PR #27 contract/method mismatch and integration HOLD are unchanged.


## Device 2 SDK transport hardening — exact-head CI #328

- Exact source/test head: `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`.
- CI #328 / run `52190239832`: **SUCCESS**, 159 passed, 0 failed, 0 skipped; complete Goal 1 suite passed.
- New security control: SDK re-entrant inbound host-message queue is capped at 64. Overflow fails closed, clears queued messages/grants/listeners, rejects pending work with fixed `RESOURCE_LIMIT`, reports a bounded violation code and detaches the transport. Test covers an 80-message re-entrant flood, pending-request rejection and non-reactivation.
- Detailed audit: `docs/audits/SDK_REENTRANT_MESSAGE_QUEUE_HARDENING_2026-12-27.md`.
- Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; signature is a test placeholder and host installability remains false.
- Device 1 contract/capability mismatch remains; matched Gate B and SM-02 remain HOLD.

## Latest Device 2 qualification — CI #335

- Exact source/test head 6d7e2d6fa4e38102c44038a261e0b815b92b2fac; CI #335 / 52193280360: SUCCESS — 163 passed, 0 failed, 0 skipped.
- SDK hardening now bounds inbound message size and structure (64 KiB, 2,048 nodes, depth 20, 256 members/items per container), snapshots messages before queueing to prevent mutation races, and fails closed on unsafe accessors/Proxy traps or resource-limit violations. The existing 64-message queue cap remains.
- Regression coverage includes oversized responses, mutation-after-enqueue, hostile accessors/Proxy traps, re-entrant queue overflow and subscription-time overflow.
- Universal Diagnostics digest unchanged: 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c; signature placeholder, publisher trust not evaluated, host test blocked and not host-installable.

**Matched Gate B remains NOT READY.** Device 1 PR #20 is still draft; PR #27's host contract remains API 1.0.0 and its capability catalogue/handler registry still lack diagnostics.report.present@1. No physical-device lifecycle/revocation or install/run/diagnose/stop/remove evidence was found. SM-02 remains HOLD.


## SDK lifecycle listener resource hardening — CI #338 — 28 December 2026

- Source/test head: `994895516b41ad41f515d50e8a98f5ae5cc39bbb` (source blob `4ad8a5906b9b4e3466a13287aca031b848435fec`; test blob `a6419be8ee1bbc61263c15bc92b8cb35d8e42ce6`).
- Added a per-client ceiling of 64 distinct lifecycle listeners. Re-registering the same callback does not consume another slot; attempting a 65th distinct callback throws a fixed `RESOURCE_LIMIT` error; unsubscribing frees a slot. The TypeScript API declaration documents the bound.
- Closed a listener-retention gap on normal session termination: all registered callbacks receive the terminal `lifecycle.stop` event, then the SDK clears the listener set. A regression confirms unsubscribe returns false after stop because the listener has already been released.
- CI #337 / run [52197448421](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197448421): **SUCCESS — 165 passed, 0 failed, 0 skipped**; bounded listener registration and slot reuse passed.
- CI #338 / run [52197590509](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197590509): **SUCCESS — 166 passed, 0 failed, 0 skipped**; terminal-stop listener cleanup plus all Goal 1 contract/schema/privacy/Ajv/hostile ZIP/Commons Compress/deferred package, template and reproducible package checks passed.
- Universal Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`. Signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- This is bounded SDK-local evidence only. It does not change Host API 1.1.0, grant host capability, or prove Device 1 runtime/physical-device acceptance.


## 28 December 2026 — Device 2 report/publisher conformance hardening

- Exact source/test head `52e9c9e27738492019c20918807de096bb0ce168`; CI #350 [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704): **SUCCESS — 169 passed, 0 failed, 0 skipped**.
- D2-07 aggregate semantics now require plugin-state and permission counts to be no lower than visible detailed records; truncated inventory may still make aggregates higher. Added schema-valid negative fixtures, including the `not-requested` → `notRequested` mapping.
- D2-08 fake publisher now permanently binds an idempotency key to report digest + destination across provider failure and binds each receipt to the exact operation tuple. Conflicting retries and receipt replays are rejected before provider invocation.
- This is plugin-side draft/reference validation only. The package profile and contract remain unaccepted; host trust/admission, Diagnostics method/provider/report storage and physical-device acceptance remain Device 1 / owner gates. Matched Gate B NOT READY; SM-02 HOLD.
