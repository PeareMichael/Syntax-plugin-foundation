# SYNTAX Universal Diagnostics Report Specification

**Contract:** `syntax.plugin-host 0.2.0-draft`  
**Host API:** `1.1.0`  
**Capability:** `diagnostics.report.present` v1  
**Status:** Draft; pending owner acceptance, threat/privacy review and device implementation proof.

## 1. Purpose and boundary

Universal Diagnostics is an independently installable plugin that provides an entry point to a host-generated native diagnostics report. The plugin is untrusted and is not a browser administrator.

The plugin may send:

```json
{
  "protocol": "syntax.plugin/1",
  "type": "request",
  "id": "diag-0001",
  "method": "diagnostics.report.present",
  "params": { "detailLevel": "detailed" }
}
```

The host returns only:

```json
{
  "protocol": "syntax.plugin/1",
  "type": "response",
  "id": "diag-0001",
  "ok": true,
  "result": { "reportId": "report-000001", "presentation": "accepted" }
}
```

**The report data is never returned to plugin code.** The host obtains the state from its own authoritative services, applies this allowlist, and renders native SYNTAX UI. The plugin cannot supply report fields, arbitrary text, HTML, links, styles, native views or actions.

## 2. Permission and invocation

- Capability ID/version: `diagnostics.report.present` v1.
- Default grant: **false**.
- Consent wording must explain that the host report may show browser/engine status, Android API compatibility, update status, installed plugin state, capability grant states and recent bounded error categories.
- No report appears unless the user explicitly launches the plugin in the foreground.
- The broker permits at most one report request per explicit launch. No background, scheduled, repeated or automatic report generation.
- Capability is checked at dispatch time. Revocation blocks future calls.
- The report is read-only. It cannot repair or mutate browser data, plugin state, permissions, settings or packages.

## 3. Overview report

The overview contains only host-generated fields:

| Section | Allowed fields |
|---|---|
| Overall | overall status: ok/degraded/unavailable/unknown; report generated time |
| Browser | installed app version; engine family (WebView/GeckoView/unknown); engine availability status |
| Compatibility | device Android API level; host API version; compatibility status (compatible/limited/unsupported/unknown) |
| Updates | current app version; update state (current/available/check_failed/not_checked/unavailable); last check time; verification state (verified/failed/not_applicable/unknown) |
| Plugin runtime | runtime support state; runtime health state; installed/enabled/disabled/failed plugin counts |
| Permissions | aggregate counts of granted/denied/revoked/not-requested capability records |
| Errors | aggregate recent error count and severity/status category |

No field is fabricated. If unavailable, the host shows `unknown` or `unavailable` and explains that the device/provider does not expose it.

## 4. Detailed report

The detailed report adds bounded operational detail:

### 4.1 Browser and compatibility
- App version and declared host API version.
- Engine family and engine version, if available.
- Android API level and declared support result.
- Browser subsystem status and last renderer-recovery outcome category.

### 4.2 Update system
- Current installed version.
- Last check category and timestamp.
- Available version only after release metadata has passed the host's verification checks.
- Package verification outcome category: verified, checksum mismatch, identity mismatch, certificate mismatch, unsupported version or unknown.
- No release URL, download URL, access token, certificate bytes or key material.

### 4.3 Plugin platform
For each installed plugin, bounded records may include:
- immutable plugin ID, display name and version;
- state: installed-disabled, enabled, starting, active, failed, update-pending or recovery-required;
- compatibility state and publisher trust category: trusted, unknown, revoked, invalid or unavailable;
- requested capability ID/version and grant state: granted, denied, revoked or not-requested;
- most recent host lifecycle outcome category.

No plugin source, storage values, private data, signing keys, publisher key identifiers or raw publisher statements are exposed.

### 4.4 Recent errors
- Maximum 20 recent aggregated records.
- Fixed subsystem enum and fixed host-owned diagnostic code.
- Occurrence count and coarse/UTC timestamp.
- No arbitrary message, URL, origin, file path, account, device identifier, stack trace, raw exception, log line or payload.

The error-code registry is host-owned and versioned. Unknown internal errors map to `UNKNOWN`.

## 5. Explicit privacy exclusions

The report MUST NOT contain:
- visited URLs, origins, search queries, page text, tab titles, browsing history or private-session state;
- cookies, passwords, tokens, credentials, form data or clipboard contents;
- download file names, filesystem paths, content URIs or file contents;
- account identifiers, email addresses, precise location, contacts, hardware serials or advertising identifiers;
- precise network endpoints, request/response bodies or connection secrets;
- plugin storage contents, source code or arbitrary plugin logs;
- raw exception text, stack traces, memory dumps, signing keys, private keys or signature bytes.

The report is generated on demand. No diagnostic telemetry or periodic collection is introduced by this capability.

## 6. Native report UI, Copy and Export

- The host renders the report in native SYNTAX UI, not inside an arbitrary web page or plugin-provided view.
- Overview and detailed sections are clearly separated; the user can collapse/expand detail.
- **Copy** is a host-owned button. Clipboard writing occurs only after the user taps it.
- **Export** is a host-owned button that opens Android's system document picker. The user chooses the destination and confirms the save.
- The plugin cannot read the clipboard, choose a path, write files, silently export or receive the copied/exported report.
- Exported content contains the same privacy-filtered report and a generated timestamp. It excludes hidden internal diagnostics and secrets.

## 7. Failure and revocation behaviour

- If the capability is not requested/granted, return `PERMISSION_DENIED`.
- If the app is backgrounded or the request is not linked to an explicit foreground launch, reject it.
- If a report cannot be generated, return a bounded structured error; do not return partial sensitive state.
- Rate-limit duplicate requests and reject stale session IDs.
- A report-generation failure must not crash the browser or plugin runtime.
- Revocation blocks subsequent report requests. It does not trigger repair or any data mutation.

## 8. Acceptance tests

- [ ] Capability defaults to denied and is shown with exact consent wording.
- [ ] Request is rejected without grant, outside foreground, outside user-initiated launch, or after revocation.
- [ ] One request per explicit launch is enforced.
- [ ] Plugin receives only report ID and accepted status; no report fields or contents.
- [ ] Overview and detailed views show only allowlisted fields.
- [ ] Missing values are marked unknown/unavailable rather than guessed.
- [ ] No URLs, page content, history, cookies, credentials, private-session data, download names, paths, account identifiers, hardware IDs, endpoints, raw logs, stack traces or key material appear in report or export.
- [ ] Copy changes clipboard only after a user tap.
- [ ] Export uses Android document picker and writes only after user confirmation.
- [ ] Report is read-only and cannot repair or alter state.
- [ ] Revocation, process death and report-generation failure are handled safely.
- [ ] Screen-reader, text scaling and accessibility checks pass on a physical device.

## 9. Versioning and non-acceptance

This is an additive draft extension. Host API is bumped to `1.1.0`; protocol major remains `syntax.plugin/1` with the new method; capability catalogue becomes `1.1.0-draft`; host contract and fixture set become `0.2.0-draft`.

The proposed host-generated report object is defined separately in [diagnostics-report-v1.schema.json](diagnostics-report-v1.schema.json), with privacy and aggregate consistency fixtures under `fixtures/diagnostics-report-v1/`. The host-only optional publisher boundary is described in [GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md](GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md). These are Device 2 proposals pending Device 1 acceptance; they do not change the plugin protocol, which continues to return only an opaque report ID and accepted acknowledgement. Validate the schema and fixtures with `python3 tools/validate_diagnostics_report.py` or as part of `npm run verify:goal1`.

This document does not authorize signing, key creation, publisher enrolment, release publication, deployment, repair, spending or destructive operations. The host report UI and publisher remain Device 1 implementation responsibilities; the Device 2 plugin candidate is not a host implementation.

## 10. Machine-readable report v1 contract

The normative structural shape for the host-generated report is maintained in:
`docs/contracts/diagnostics-report-v1.schema.json`.

The schema is Draft 2020-12, closed to unknown fields, bounds report sections and records, and requires explicit redaction metadata. Overview reports contain no per-plugin records or recent error records. Detailed reports may contain only the enumerated plugin metadata, capability grant states and fixed error categories. The plugin response remains the opaque acknowledgement defined in Section 1; the report body is never sent to plugin code.

The schema is supplemented by semantic checks for:
- recent error record count and severity totals matching their summary;
- available update version being exposed only when the update is available and verified;
- unique plugin IDs, per-plugin capability IDs and grouped error categories;
- plugin count summaries being consistent with the installed inventory;
- prohibited sensitive text (URLs, email addresses, bearer credentials, private-key markers, filesystem paths, bare IPv4 endpoints, MAC hardware identifiers, non-HTTP URI schemes, including single-character schemes and file:/ paths, UNC paths and named network endpoints) being rejected from all report strings.

The valid overview/detailed and invalid privacy/consistency fixtures live in `docs/contracts/fixtures/diagnostics-report-v1/`. Both the Python Draft 2020-12 validator and independent Ajv validator must exercise the schema fixtures; the dedicated `tools/validate_diagnostics_report.py` runs semantic/privacy checks. Passing these local validators proves only the draft contract and fixtures, not a real Device 1 report generator or Android UI.

## 11. Optional host-mediated publication

The publisher interface is specified separately in:
`docs/contracts/GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md`.

Publication is not a plugin capability. The host stores the sanitised report locally first, then optionally previews and publishes only after per-report/per-destination user confirmation. Destination aliases, approval receipts and credentials are host-owned. The plugin never chooses a destination, invokes the publisher, receives publication status, or handles credentials. Device 2's fake-adapter tests are reference conformance only; Device 1 must implement the secure host adapter and real provider integration.



## Superseding exact-head qualification — CI #270 — 27 December 2026

- Latest verified plugin source/test commit: `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`.
- Exact-head CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): **SUCCESS — 140 passed, 0 failed, 0 skipped**. This supersedes CI #267 as the latest source/test acceptance checkpoint; #267 remains a valid earlier checkpoint.
- D2-05 package boundary evidence now covers: 61 payload files accepted / exactly 64 ZIP entries; 62 payload files rejected before archive creation; a single 5 MiB file accepted; 5 MiB plus one byte rejected before archive creation. All are qualified against the immutable Device 2 0.2.0-draft candidate only.
- D2-07 report privacy fixtures additionally reject `content://` and FTP URI schemes, UNC paths, and named DNS endpoints with ports, alongside bare IPv4 addresses and MAC hardware identifiers. The Python semantic validator passes every added schema-valid negative fixture.
- D2-08 simulated publisher checks reject these URI/path/network identifier classes before invoking the provider. No real provider or credentials are used.
- D2-09 CI #270 regenerated and inspected both packages with unchanged SHA-256 values: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. Provenance now pins the exact source/test commit, CI run, schema and all eight semantic-negative report fixture blobs.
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

