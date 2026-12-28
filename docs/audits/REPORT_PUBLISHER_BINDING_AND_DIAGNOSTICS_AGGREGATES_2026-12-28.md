# Device 2 report aggregate consistency and publisher operation-binding audit — 28 December 2026

**Work packages:** D2-07 report v1 semantic/privacy qualification; D2-08 host-mediated publisher reference conformance.  
**Status:** COMPLETE for Device 2 local/reference scope.  
**Implementation branch:** `device-2/universal-plugin-foundation-2026-12-26`  
**Exact source/test head:** `52e9c9e27738492019c20918807de096bb0ce168`  
**Exact-head CI:** [run #350 / 52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704) — SUCCESS, **169 passed, 0 failed, 0 skipped**.

## 1. Publisher idempotency and consent binding

A focused review of the simulated host publisher found that the reference model only retained idempotency bindings while an operation was in flight or after a successful publication. When a provider attempt failed, the in-flight entry was removed. A later call could reuse the same idempotency key for a different report or destination and reach the provider, contrary to the interface requirement that a key remain bound to one report digest and destination.

The model also represented a used consent receipt only as an idempotency-key string, rather than retaining the complete operation tuple.

**Correction in `tools/test/report-publisher-contract.test.js`:**
- Added a persistent `boundOperations` map keyed by idempotency key and storing report digest plus destination alias. The binding remains after provider failure, while retries of the same exact operation remain permitted.
- Bind each opaque approval receipt to idempotency key, report digest and destination alias. Reusing it for a different operation is rejected.
- Validate receipt IDs as non-empty bounded strings.
- Added regression coverage for same-key/different-report and same-key/different-destination reuse after provider failure, and receipt replay across report/destination changes.
- All checks are reference-model tests. No production host publisher, credentials, provider or external publication was implemented or called.

## 2. Diagnostics aggregate consistency

The report validator already checked that aggregate plugin-state totals did not exceed installed count, and that recent-error counts/severity totals matched the visible records. It did not ensure that aggregate plugin-state and permission totals were at least as large as the corresponding records actually present in a detailed report.

The detailed plugin list may be truncated, so aggregate totals are allowed to exceed the visible list. They must never undercount records that are included.

**Correction in `tools/validate_diagnostics_report.py` and the simulated publisher model:**
- Aggregate `enabled`, `disabled` and `failed` counts must be at least the number of visible plugin records in those explicitly matching states. Other lifecycle states are not guessed or silently mapped.
- Aggregate permission counts must be at least the visible capability records for `granted`, `denied`, `revoked` and `not-requested`.
- The wire value `not-requested` is explicitly mapped to the report aggregate field `notRequested`.
- Added schema-valid semantic-negative fixtures:
  - `invalid-plugin-state-counts.json`
  - `invalid-permission-counts.json`
  - `invalid-not-requested-permission-counts.json`
- The Python semantic suite now rejects all three fixtures. The publisher reference model rejects the same inconsistencies before invoking the provider.

## 3. Exact verification

- CI #350 / run 52201500704 on exact source/test head `52e9c9e27738492019c20918807de096bb0ce168`: **169 passed, 0 failed, 0 skipped**.
- Python Draft 2020-12 schema and semantic/privacy validation passed, including all three new aggregate-consistency fixtures.
- Independent Ajv Draft 2020-12 validation passed.
- Deterministic hostile ZIP corpus, Commons Compress structural probe and deferred package/streaming checks passed.
- Complete Goal 1 Node suite passed: **169/169**.
- Foundation Demo and Universal Diagnostics generation, inspection and byte-for-byte package reproducibility passed.
- Universal Diagnostics test package SHA-256 remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; Foundation Demo remains `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.

### Iteration transparency

- CI #339 / run 52200899852 failed one newly added idempotency test because its changed report value (`degraded`) was already the base fixture value. This was a test-fixture defect, not a production-code failure; the fixture was changed to a distinct valid value and subsequent exact-head runs passed.
- CI #340–#350 all completed successfully on their respective exact commits. #350 is the final current-head evidence and supersedes earlier runs.
- Intermediate runs during the sequential fixture/validator/test commits are not substituted for #350.

## 4. Gate and safety boundary

This closes the identified Device 2 plugin-side D2-07/D2-08 follow-up. It does not change the draft contract, production API pin, host package profile, Android host source or runtime.

The Device 2 package remains a local test artifact with `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED` and `hostInstallable=false`. Device 1 still needs to accept the common contract/package profile and provide the real Diagnostics host method/provider, host report validation/storage/UI, trusted admission/consent and executable host test route. Matched Gate B remains **NOT READY** and SM-02 remains **HOLD**.

PR #4 remains **OPEN / DRAFT / UNMERGED**. No contract migration, key enrolment, signing, package installation, host integration, real provider call, publication, APK build, physical-device test, merge, release or deployment was performed.
