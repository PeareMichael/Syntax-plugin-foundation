# SYNTAX Universal Diagnostics — Device 2 candidate closeout

**Date:** 26 December 2026  
**Status:** DEVICE 2 PLUGIN-SIDE CANDIDATE VERIFIED; SYNTAX HOST TEST BLOCKED  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Branch:** `device-2/diagnostics-test-prep`  
**Verified source/test/tooling commit:** `fd6046f8bc61c5bd690c96117f9f627fb7547edb`  
**Workflow:** [52001716871](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52001716871) — SUCCESS

## 1. Candidate identity and contract

| Field | Value |
|---|---|
| Plugin ID | `org.example.syntax.universal-diagnostics` (**development placeholder**) |
| Publisher ID | `org.example.syntax.development` (**placeholder; not enrolled or trusted**) |
| Version | `0.1.0` |
| Requested capability | `diagnostics.report.present` v1 only |
| Contract source | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Contract | `syntax.plugin-host 0.2.0-draft` |
| Protocol / package | `syntax.plugin/1` / `syntax-plugin-zip/1` |
| Host API | `1.1.0` |
| Fixture set | `syntax.plugin-contract 0.2.0-draft` |
| Fixture blob | `6cd090451842b570551f11acedbfa0e1605712de` |

The candidate is dependency-injected through `runUniversalDiagnostics(client, options)`. It sends one explicit request at `overview` or `detailed` level and accepts only the opaque `reportId` plus `presentation: "accepted"`. It does not receive report contents or define a host bootstrap, transport or runtime.

## 2. Verified implementation and local tests

- Nine Universal Diagnostics tests are labelled **SIMULATED / LOCAL ONLY**.
- They cover the single request and capability boundary, overview/detailed modes, opaque acknowledgement, denial, closed sessions, timeout, malformed acknowledgements, unknown/arbitrary errors, redaction, and in-flight revocation.
- Full `npm run verify:goal1` passed on the exact commit.
- Local handoff verifier: `PASS_LOCAL_HANDOFF`.
- SDK/CLI/package/example/handoff test suite: **68 passed, 0 failed, 0 skipped**.
- Python Draft 2020-12 and semantic contract checks passed.
- Independent Ajv validation and fixture checks passed.
- Deterministic hostile ZIP generation, Commons Compress structural probe, and deferred package/streaming checks passed.
- Starter and existing Foundation Demo smoke tests passed.

These results are local SDK/package and simulated transport evidence only. They do not prove Android host behaviour.

## 3. Test-only package evidence

The new `npm run smoke:diagnostics` step validates the candidate manifest, builds and inspects the test-only package, generates a blocked compatibility report, and rebuilds into a separate output directory to compare exact package bytes.

| Field | Verified result |
|---|---|
| Package SHA-256 | `29e442ae0d50998cc2ce74aa6f90ec1fac45d21a275522a3d5c8e884f7362c5e` |
| Deterministic reproduction | PASS — byte-identical across separate output directories |
| Signature status | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` |
| Publisher trust | `NOT_EVALUATED` |
| Host test status | `BLOCKED` |
| Host installable | `false` |

The archive is generated transiently by CI and removed after verification. It is not a signed package, trusted package, installable package or deliverable for installation. No signing key, publisher enrolment, installation, publication or release was performed.

## 4. Device 1 handoff recheck — 26 December 2026

Device 1 now has experimental Android runtime code, but no accepted compatible production host handoff:

- `work/syntax-android-plugin-runtime-isolation-v0.1` head: `719b7a63dee753a28fc62eedc24fbc1372286c9a`.
- Its no-emulator Android workflow [52000650391](https://github.com/PeareMichael/Syntax/actions/runs/52000650391) passed JVM unit tests and compiled Android instrumentation sources.
- The branch contains an AndroidX JavaScriptSandbox factory, broker, runtime/lifecycle components, ZIP admission, publisher trust and verified-package primitives.
- Its own runtime/security records state that the composition root is not wired into MainActivity or PluginManagementActivity; production package-source/consent integration is absent; the default activation path rejects packages without trusted admission; the JavaScriptEngine dependency is alpha; and device/hostile-script/resource-exhaustion validation is outstanding.
- The current Plugin Management activity remains a metadata/permission screen and explicitly does not execute plugin code.
- Device 1 contract reconciliation branch `device-1/plugin-contract-reconciliation-2026-12-26` head `7edd3331473f76f55c4aa02b848b81b4951a19e8` records a proposal only. It explicitly retains host contract `0.1.0-draft` / API `1.0.0` and does not accept migration to Device 2's immutable `0.2.0-draft` / API `1.1.0` pin. Draft PR [#20](https://github.com/PeareMichael/Syntax/pull/20) remains unmerged.

**Decision:** Do not implement a Device 2 host adapter against the experimental branch or proposed transport. No compatible accepted host API, production package admission/trust/consent route, or executable host test-install procedure has been supplied.

## 5. Separate acceptance gates

- **Device 2 plugin-side candidate:** VERIFIED for local test preparation and test-only packaging.
- **SYNTAX host test readiness:** BLOCKED — Device 1 dependency.
- **Real install → start → interact → diagnose → stop → remove:** NOT RUN / BLOCKED.
- **Signing, publisher enrolment, installation, merge, publication, deployment and release:** NOT authorised and not performed.

## 6. Next dependency

Device 1 must publish an accepted immutable compatible contract pin and a reviewed host handoff covering the real entrypoint/bootstrap, concrete bridge and timeout/correlation semantics, host-owned capability and lifecycle enforcement, trusted package admission with explicit consent, host diagnostics presentation, and a controlled executable test-install route. Device 2 can then implement the smallest bounded adapter and host-backed tests against that exact API.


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

