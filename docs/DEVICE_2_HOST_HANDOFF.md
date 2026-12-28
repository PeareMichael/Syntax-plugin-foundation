# Device 2 → Device 1 Host Integration Handoff

**Status:** Prepared; host integration is blocked pending Device 1 implementation/review.  
**Device 2 repository:** `PeareMichael/Syntax-plugin-foundation`  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`  
**Contract:** `syntax.plugin-host 0.2.0-draft`; protocol `syntax.plugin/1`; package `syntax-plugin-zip/1`; host API `1.1.0`.  
**Fixture set:** `syntax.plugin-contract 0.2.0-draft`; blob `6cd090451842b570551f11acedbfa0e1605712de`.

## 1. Current state

Device 2 has:
- A dependency-free JavaScript SDK client and TypeScript declarations.
- A Device 2 proposed transport abstraction: `send(message)` plus `subscribe(listener)`.
- A generic `org.example.*` Foundation Demo template exercising panel, health-summary and private-storage methods.
- Fake-transport tests that exercise lifecycle start/stop, capability denial, request/response correlation, storage cleanup and host-rendered panel results.
- Local manifest validation, deterministic ZIP creation, package inspection and machine-readable compatibility/provenance reporting.

This is plugin-side code and local test evidence only. The fake transport is not the Android host, and no plugin entrypoint/bootstrap has been confirmed by Device 1.

## 2. Explicit blocker

**BLOCKED — Device 1 dependency**

The latest reviewed Device 1 Goal -1 branch is `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`; the reviewed Goal -0.5 readiness branch is `PeareMichael/Syntax@87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.

The current Device 1 plugin contract audit records no production host runtime, broker, installer, trust store or end-to-end test-install path. The reference-plugin architecture also gates canonical reference plugins on host/runtime, trust and package-admission readiness.

Therefore the following real-host tests are **BLOCKED**, not simulated or passed:
- import/install a versioned package through SYNTAX;
- host admission and explicit install confirmation;
- launch the plugin in the host-controlled runtime;
- real bridge request/response and lifecycle delivery;
- inspect host-generated diagnostics;
- stop and remove the plugin through host controls.

The current Device 2 package contains a 64-byte zero placeholder, not a signature, and is explicitly non-installable. Do not try to install it.

## 3. Device 1 decisions/details needed for integration

Device 1 owns these details. Device 2 will not invent them.

### A. Plugin entrypoint and runtime bootstrap
- Exact module format and supported JavaScript language/runtime version.
- Exact manifest entrypoint invocation contract (export name, arguments and return/cleanup semantics).
- Whether lifecycle start is delivered before module entrypoint invocation or through a registered callback.
- How stop, restart, crash, update and uninstall dispose plugin execution.
- Runtime identity/version and Android/device proof for the selected engine.

### B. Host transport and protocol adapter
Device 2 currently proposes a small injected interface in `packages/sdk/src/index.d.ts`:
- `send(message)` sends one contract-shaped plugin request to the host.
- `subscribe(listener)` receives structured protocol responses and lifecycle events for one plugin session.

Device 1 should either:
1. confirm this maps to the actual host bridge; or
2. provide the exact host-owned bridge API and a mapping to the contract envelopes.

Please confirm:
- structured message serialization and parsing boundary;
- request ID, correlation and session-binding rules;
- maximum outstanding requests and host-side deadlines;
- response delivery, timeout, cancellation and late-response behaviour;
- lifecycle event delivery/order and payloads;
- whether a new transport instance is created for each plugin session.

The SDK's local checks are not a security boundary. The host must independently validate schemas, session, current grants, deadlines, quotas and outputs on every privileged request.

### C. Capability and UI integration
- How the host provides granted capability IDs/versions at start.
- Exact revocation event mapping and whether pending requests are cancelled/rejected by the host.
- Exact panel request/result mapping and supported presentation fields.
- Exact health-summary response mapping.
- Exact private-storage namespace/key/value and quota enforcement behaviour.
- Confirmation that diagnostics presentation returns only opaque report ID and accepted status, never report contents.

### D. Test-install and lifecycle route
Provide the approved test path and procedure for:
1. selecting/transferring a package;
2. host-side package revalidation;
3. displaying identity/version/capability requests;
4. explicit test installation consent;
5. start and status observation;
6. simple interaction and diagnostics;
7. stop;
8. remove/uninstall;
9. confirming private test data cleanup and no stale runtime state.

Also identify the exact host branch/commit, APK/build identifier, Android API level, runtime provider/version and test device/emulator configuration. Any gated APK build or Android/device installation still requires the user's explicit approval.

## 4. Device 2 compatibility boundary

The current SDK transport is a proposal, not an accepted host API. No change is requested to the immutable contract snapshot. If a mismatch is found:
- record the exact contract field/schema/fixture and Device 1 owner;
- propose the smallest contract clarification to Device 1;
- wait for explicit compatibility review and a new immutable pin;
- do not patch copied schemas or fixtures locally.

Canonical Universal Diagnostics and Plugin Sandbox Self-Test IDs are not implemented by this generic example. They remain gated by Device 1's host/runtime, trust and package-admission decisions.

## 5. Real-host acceptance record (complete only after Device 1 path exists)

| Step | Required evidence | Status |
|---|---|---|
| Exact package and digest selected | Package SHA-256 and immutable version | BLOCKED |
| Host admission | Host commit/build and admission result | BLOCKED |
| User confirmation | Host UI/test record | BLOCKED |
| Plugin start | Runtime version and lifecycle evidence | BLOCKED |
| Interaction | Panel/health/storage results from actual host | BLOCKED |
| Diagnostics | Redacted host-generated report/log reference | BLOCKED |
| Stop | Host lifecycle stop evidence | BLOCKED |
| Remove | Host uninstall/removal evidence and cleanup result | BLOCKED |

Do not convert any row to PASS based on fake transport, unit tests, local package inspection or a CI simulator.

## 6. Next action

Device 2 continues independent SDK, generic example, compatibility-report and local test work. Device 1 can use this handoff to provide the concrete host bridge and test-install path when its consolidation/runtime gates are ready.


## 7. Host-generated Diagnostics report schema and optional publisher

Device 2 has prepared a **draft proposal pending Device 1 acceptance**:

- Report schema: [`docs/contracts/diagnostics-report-v1.schema.json`](contracts/diagnostics-report-v1.schema.json).
- Behaviour/privacy specification: [`docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md`](contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md).
- Host-only publisher interface: [`docs/contracts/GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md`](contracts/GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md).
- Positive and negative fixtures: [`docs/contracts/fixtures/diagnostics-report-v1/`](contracts/fixtures/diagnostics-report-v1/).
- Local verifier: `python3 tools/validate_diagnostics_report.py`; included in `npm run verify:goal1`.
- Complete Device 1 review/implementation checklist and exact evidence pins: [`DEVICE_1_DIAGNOSTICS_REPORT_PUBLISHER_HANDOFF_V1.md`](DEVICE_1_DIAGNOSTICS_REPORT_PUBLISHER_HANDOFF_V1.md).

The report object is host-generated from authoritative host adapters. It is not plugin input and is never returned to plugin code. The existing plugin request remains `diagnostics.report.present` with only `detailLevel`; the response remains an opaque report ID and accepted acknowledgement.

The proposed host pipeline is: validate session/grant/foreground user action → gather allowlisted host state → aggregate and redact → validate report schema → save locally → render native UI. Copy/Export require separate user actions. Optional GitHub publication is host-mediated, requires separate explicit consent and a preconfigured allowlisted target, uses least-privilege host-held credentials, and must not affect local report availability if it fails.

**No host implementation is claimed.** Device 1 must review and accept the schema, privacy rules, publisher interface, local persistence and native UI mapping before implementation. No credentials, GitHub publication, protocol migration or host adapter are authorised by this proposal.


## 8. Final Device 2 verification checkpoint

CI run [52026160896](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026160896) (run #149) passed against exact tested source commit `d8fd173304a10064203224dccf08a85c7aa48895`: 85 tests passed, 0 failed. The report schema verifier accepted both valid report fixtures and rejected all four structural/privacy and three semantic/privacy negative fixtures. Independent Ajv schema validation, package/starter/Diagnostics smoke tests and deterministic Diagnostics package reproduction passed.

The current Device 2 branch/PR may contain later documentation-only link and handoff updates. PR #4 remains draft and unmerged. This evidence is still Device 2 local tooling and fake-adapter conformance, not Device 1 host execution or physical-device acceptance.


## 9. Cross-device master-plan reconciliation — 27 December 2026

The current controlling plan is [PeareMichael/Syntax/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md), read at plan commit `2201116c7d39984f50c73fb5fcf5e6bb1b815098`. It supersedes conflicting older roadmaps and handoffs. Its three gates remain distinct: Device 2 foundation, Device 1 host implementation, and user-run physical-device acceptance after explicit APK-build approval.

### Current Device 2 evidence

- Branch: `device-2/universal-plugin-foundation-2026-12-26`; source/test commit: `1661af0de574235a757463f89d5e76b34f7ff16d`.
- Exact-head CI: [52031339059](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031339059) — SUCCESS, **97/97 tests passed**; Python contract/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP, deferred package/streaming and generator/package smoke checks passed.
- SDK request-ID generator exception handling is hardened; thrown factory exceptions become fixed, safe rejected promises, with no dispatched request or pending-entry leak.
- Diagnostics package digest: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`; test-only placeholder signature, publisher trust not evaluated, host test blocked and `hostInstallable=false`.
- PR #4 remains open, draft and unmerged.

### Contract reconciliation required before real integration

Device 2 remains pinned to candidate `syntax.plugin-host 0.2.0-draft` / Host API `1.1.0` at `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`, fixture blob `6cd090451842b570551f11acedbfa0e1605712de`. Device 1's current integration/preflight PR records retain production `0.1.0-draft` / API `1.0.0`. Device 1 PR #20 is a draft reconciliation proposal and is not accepted. Do not change the contract snapshot, claim compatibility, or implement host adapters until the user and Device 1 accept one compatible pin and provide the actual host interfaces.

Device 1 currently has separate PMS metadata integration (PR #22, branch head `7de009992ab123d6a4daccb73d8f0699d3ba9b7a`) and strict package preflight work (PR #23, branch head `fec1df2bc60f653c30aedbd1cb4a502f59cf50ce`). These are useful host-side foundations but do not establish production installation, trust/admission completion, runtime/broker execution or real Diagnostics execution. Instrumentation source compilation is not executed instrumentation testing.

### Next action

Device 2 continues bounded, host-independent template/SDK conformance and documentation. Device 1 owns host admission, consent, trust, installer, runtime, broker, host diagnostics/report validation and physical acceptance. No APK build/install, signing, trust enrolment, merge, external publication, deployment or release is authorised by this handoff.


**Detailed contract delta matrix:** [Device 1 ↔ Device 2 Contract Reconciliation Matrix](DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md) (added 27 December 2026, commit `de59c3ae5fe49c5747ec6caf26db38416242cfad`). It records exact descriptor/schema/protocol/package/capability blob pins and the breaking package-profile differences. Use it for Phase 1 review; it does not accept or migrate the contract.


## 10. Latest Device 2 conformance evidence — 27 December 2026

- Current SDK source/test head: `b6f4fda560176f5ba5dde5f5832de1f89a9f4d3c`.
- Added safe containment for malformed host response objects that throw during validation, plus a hostile-object regression test. The affected request and any outstanding requests fail closed with fixed safe diagnostics; no transport callback exception or pending-request leak is allowed.
- Exact-head CI [52031711831](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031711831): SUCCESS, **98 tests passed, 0 failed**; contract/schema/privacy checks, independent Ajv, hostile ZIP, deferred package/streaming and generator/package smoke checks passed.
- Cross-device contract deltas and immutable blob pins are documented in [DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md](DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md). Phase 1 remains blocked pending owner acceptance; no contract snapshot or host API was changed.
- Device 2 candidate remains plugin-side only. Real host admission, trust, consent, installation, runtime, diagnostics report generation/storage and physical-device acceptance remain Device 1 / owner gates. No APK build/install, signing, trust enrolment, merge, publication, deployment or release.


## 11. Latest SDK API validation — 27 December 2026

- Hardened `presentPanel` so `null` and `undefined` inputs are rejected asynchronously with fixed `INVALID_PARAMS` rather than throwing synchronously during parameter destructuring.
- Added regression coverage for both invalid values and verified no transport dispatch or pending request is created.
- Current tested source/test head: `b8f53aa953c26c10e36617028c460097fee76862`; exact-head CI [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841) passed **99/99 tests**.
- The detailed Device 1/Device 2 contract delta matrix has been refreshed to this source/test head. Contract Phase 1 remains pending owner acceptance; no production contract migration or host API implementation is claimed.


## 12. SM-01 current Device 2 integration handoff — 27 December 2026

**Current Device 2 source/test head:** `4ffd47e551cea14f2bad30868d341bb84ca78085`  
**PR #4:** OPEN / DRAFT / UNMERGED.  
**Exact-head CI:** [run 52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654) — SUCCESS; **131 passed, 0 failed, 0 skipped**.

### Plugin-side artifacts prepared for future host testing

| Artifact | Identity | SHA-256 | Trust / host status |
|---|---|---|---|
| Foundation Demo | `org.example.syntax.foundation-demo` v`0.1.0` | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` | Test package; not signed/trusted/installable |
| Universal Diagnostics | `org.example.syntax.universal-diagnostics` v`0.1.0` | `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656` | Placeholder signature; trust NOT_EVALUATED; host test BLOCKED; `hostInstallable=false` |

Diagnostics declares only `diagnostics.report.present@1`. It requests a host-generated privacy-filtered report and receives only an opaque report ID plus accepted status. Report contents remain host-side.

### Exact host-side facts still required

Device 1 must provide accepted source/API references for:
1. runtime engine/version, plugin module entrypoint and bootstrap/teardown;
2. actual host bridge and transport API mapping to `send(message)` / `subscribe(listener)` or a documented alternative;
3. request/session correlation, maximum outstanding requests, host deadlines, cancellation and late-response handling;
4. lifecycle event order, stop/restart/crash/update behaviour and grant/revocation delivery;
5. host package admission, publisher trust, user consent and controlled test-install route;
6. host-generated Diagnostics report source, validation, privacy filtering, storage and native presentation;
7. exact host build/runtime test command and evidence.

No Device 2 adapter is implemented against the proposed transport until Device 1 confirms the actual interface and the production contract is accepted.

### Phase 1 contract review

- Device 2 consumer review H-0003 is published at `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md` in the canonical coordination branch. Device 1 acknowledgement and owner contract acceptance remain pending.
- Nine omitted candidate negative manifest vectors have been restored on separate branch `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`, exact head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`; CI #252 passed 91 Python checks and all package/structural checks.
- Immutable candidate snapshot `contract/0.2.0-draft-snapshot` remains unchanged at `1f9d3233befd44851fcf4e8e934891b8f6a022ea`. The candidate-preparation branch is not a production pin or migration.

### Latest SDK lifecycle regression

The SDK already returns a no-op unsubscribe function after session termination. Added explicit regression coverage for registration after both `lifecycle.stop` and `dispose()`. Exact-head CI #253 passed 131/131. This does not define host timeout or cancellation policy.

### Host test acceptance remains blocked

All real-host steps in §5 remain BLOCKED until Device 1 supplies the actual host path and runs the exact package through admission/consent → install → start → interact → Diagnostics → stop → remove. Fake transport, schema validation, local package inspection and CI do not substitute for this evidence.

No signing, publisher enrolment, APK build/install, production host adapter, contract migration, merge, publication, deployment or release was performed.


## 13. Latest Device 2 SDK / cross-repository qualification — 27 December 2026

- Exact SDK source/test head: `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`.
- Exact-head CI #256 [52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): **SUCCESS**, 132 passed, 0 failed, 0 skipped.
- New test covers host-delivered `REQUEST_TIMEOUT`, fixed safe error mapping, pending-request cleanup and rejection of a late response. The SDK does not add a local timer or assume host deadline/cancellation ownership.
- The Phase 1 candidate-preparation branch also has a read-only cross-repository comparison: `tools/compare_contract_snapshots.py` checks Device 1 host baseline `0d3045c28aa98aa54447e26b4c11f8924f8a515a` against Device 2 candidate base `1f9d3233befd44851fcf4e8e934891b8f6a022ea`. CI #255 [52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058) passed and verified the documented fixture/package/capability/protocol deltas. It is explicitly not contract acceptance.
- Current canonical records: H-0003 consumer review, H-0004 plugin-ready handoff and SM-01 D2-01 five-cycle re-audit, all read-back verified in the Device 2 coordination branch.
- PR #4 remains open/draft/unmerged. Host admission, trust, consent, installation, runtime, report storage and physical-device acceptance remain Device 1 / owner gates.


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



## 27 December 2026 — Device 1 runtime candidate recheck and current boundary

Device 1's latest PR #27 branch now contains a production-path PMS runtime composition root, AndroidX JavaScriptSandbox adapter, bounded host broker/handler registry, one-shot Run authorization, trust/grant rechecks and stop/revoke lifecycle hooks. Exact PR head: `1e3e5adffa6072162772dd98fc839c2554fc492c`. The PR remains open, draft and unmerged. CI and a signed validation APK workflow are recorded on Device 1, but no emulator/physical-device acceptance or plugin execution has been demonstrated.

The host contract on that exact branch is still `0.1.0-draft` / API `1.0.0`. The broker exposes panel, private-storage and health-summary methods only; the host capability catalogue does not include `diagnostics.report.present@1`. Device 2's immutable candidate remains `0.2.0-draft` / API `1.1.0` and requires that method. Contract PR #20 remains draft and unaccepted.

Accordingly, this handoff acknowledges the runtime progress but does not claim compatibility or authorize integration. Device 1 must publish an accepted common contract/package profile and implement the Diagnostics host method, provider, privacy-validated report persistence and native presentation, plus the controlled test-install route. Do not substitute `health.summary.read`, downgrade the Device 2 contract or weaken package validation.

Latest Device 2 plugin-side verification: source/test head `a4bfee2bcfe066044bf9c8fb91fa9dfd037ce058`, CI #322 / `52189020932` SUCCESS, 157 tests passed with no failures or skips and full Goal 1 local checks passing. Five-cycle ledger: `docs/DEVICE_2_FIVE_CYCLE_EVIDENCE_RECONCILIATION_2026-12-27.md`. Package remains placeholder-signed and not host-installable. PR #4 remains open/draft/unmerged.


## Superseding Device 2 plugin-side candidate — CI #324

Latest exact source/test head: `d219891493b09ff9068f0d19a05aff126292ba55`; CI #324 / run `52189348526`: **SUCCESS — 158 passed, 0 failed, 0 skipped**. The complete Goal 1 checks passed, including Python/Diagnostics schema/privacy validation, independent Ajv, hostile ZIP/Commons Compress/deferred package checks and reproducible package smoke.

The Diagnostics boundary now catches hostile getters on the options object and injected SDK client, returning a fixed safe diagnostic rather than allowing an exception to escape. Regression tests cover Proxy/getter attacks and secret non-disclosure.

Latest Universal Diagnostics test package SHA-256: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; updated provenance record pins this digest, source commit and CI run. The earlier `2da343...` digest is for the previous plugin source version. Signature remains a test placeholder; trust is not evaluated; host installability is false.

This does not change the Device 1 compatibility HOLD: PR #27's current host contract/catalogue and broker still do not expose `diagnostics.report.present@1`.


## Device 2 Gate B local preparation closeout — CI #328

Device 2's local/plugin-side preparation is complete at source/test head `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`. Exact-head CI #328 / `52190239832` succeeded: **159 passed, 0 failed, 0 skipped**, with full Goal 1 schema/privacy/Ajv/hostile ZIP/Commons Compress/deferred package and smoke checks.

Latest SDK hardening bounds the re-entrant inbound transport queue to 64 and fails closed on overflow, rejecting pending requests, clearing grants/listeners and detaching transport. The regression floods 80 re-entrant messages while a request is pending and proves the client cannot reactivate. See `docs/audits/SDK_REENTRANT_MESSAGE_QUEUE_HARDENING_2026-12-27.md`.

The five-cycle ledger is complete; compatibility matrix, readiness checklist, handoff and exact artifact provenance are updated. Diagnostics artifact digest: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.

**Boundary:** Device 2 local Gate B preparation is complete; matched host Gate B acceptance is not. Device 1 PR #27 remains draft and its host contract is API 1.0.0, with no `diagnostics.report.present@1` broker/capability. Device 2 requires API 1.1.0. No physical-device lifecycle/revocation proof or full install/run/diagnose/stop/remove evidence exists. Keep SM-02 on HOLD and do not weaken or downgrade the contract.

## Device 2 SDK inbound-message hardening — CI #335

Latest exact source/test head 6d7e2d6fa4e38102c44038a261e0b815b92b2fac; CI #335 / 52193280360: SUCCESS — 163 passed, 0 failed, 0 skipped. The SDK now snapshots host messages before queueing or processing them and enforces a 64 KiB message budget, 2,048 structural nodes, depth 20 and 256 members/items per container. Accessor/proxy inspection failures and resource-limit violations fail closed; post-enqueue host mutation cannot change a queued message. Existing re-entrant queue bound of 64 remains.

This remains local SDK/CI proof only. Device 1 contract/API, Diagnostics provider/native UI, trusted host admission and physical-device lifecycle evidence remain unresolved. No integration or contract weakening is authorized. Diagnostics package digest remains 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c; test placeholder signature, trust not evaluated and hostInstallable=false.


## SDK lifecycle listener resource hardening — CI #338 — 28 December 2026

- Source/test head: `994895516b41ad41f515d50e8a98f5ae5cc39bbb` (source blob `4ad8a5906b9b4e3466a13287aca031b848435fec`; test blob `a6419be8ee1bbc61263c15bc92b8cb35d8e42ce6`).
- Added a per-client ceiling of 64 distinct lifecycle listeners. Re-registering the same callback does not consume another slot; attempting a 65th distinct callback throws a fixed `RESOURCE_LIMIT` error; unsubscribing frees a slot. The TypeScript API declaration documents the bound.
- Closed a listener-retention gap on normal session termination: all registered callbacks receive the terminal `lifecycle.stop` event, then the SDK clears the listener set. A regression confirms unsubscribe returns false after stop because the listener has already been released.
- CI #337 / run [52197448421](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197448421): **SUCCESS — 165 passed, 0 failed, 0 skipped**; bounded listener registration and slot reuse passed.
- CI #338 / run [52197590509](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197590509): **SUCCESS — 166 passed, 0 failed, 0 skipped**; terminal-stop listener cleanup plus all Goal 1 contract/schema/privacy/Ajv/hostile ZIP/Commons Compress/deferred package, template and reproducible package checks passed.
- Universal Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`. Signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- This is bounded SDK-local evidence only. It does not change Host API 1.1.0, grant host capability, or prove Device 1 runtime/physical-device acceptance.


## D2-07 / D2-08 aggregate and publisher binding follow-up — CI #350

Exact source/test head `52e9c9e27738492019c20918807de096bb0ce168`; exact-head CI [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704) succeeded with **169 passed, 0 failed, 0 skipped**.

The report semantic validator now rejects plugin-state and permission aggregates that undercount visible detailed records (including the `not-requested` → `notRequested` mapping), with three new schema-valid negative fixtures. The simulated publisher reference model now keeps idempotency key/report digest/destination bindings across provider failures and binds consent receipts to the complete operation tuple. Same-operation retry remains supported.

Audit: `docs/audits/REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md`.

This remains Device 2 local/reference evidence. No production publisher, host report provider/storage/UI, host trust/admission, signing or installation is claimed. Diagnostics remains placeholder-signed, untrusted, host-blocked and not host-installable. Matched Gate B remains NOT READY; SM-02 HOLD.
