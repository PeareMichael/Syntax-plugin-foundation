# Device 2 → Device 1 Handoff: Diagnostics Report v1 and Optional Host Publisher

**Status:** Complete Device 2 contract/test handoff; pending Device 1 review and acceptance.  
**Prepared:** 26 December 2026.  
**Owner split:** Device 2 owns the plugin foundation, report contract proposal, fixtures and reference conformance tests. Device 1 owns all SYNTAX host implementation, storage, native UI, consent, credential and provider integration.  
**This document is a handoff, not approval to implement or publish.**

## 1. Immutable Device 2 evidence and contract pins

| Item | Exact identity |
|---|---|
| Device 2 repository | `PeareMichael/Syntax-plugin-foundation` |
| Device 2 branch | `device-2/universal-plugin-foundation-2026-12-26` |
| Branch head at handoff | `93bfa3bede64cffff57ae6e5f7be6ab81a7f667c` |
| PR | [#4 — draft, open, unmerged](https://github.com/PeareMichael/Syntax-plugin-foundation/pull/4) |
| Pinned Device 1 contract source | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Pinned contract | `syntax.plugin-host 0.2.0-draft` |
| Protocol / package / host API | `syntax.plugin/1` / `syntax-plugin-zip/1` / `1.1.0` (draft pin only) |
| Report schema | `docs/contracts/diagnostics-report-v1.schema.json` — blob `88673b2d2ea34ca598b5c73837d7874bb7d58350` |
| Report behaviour specification | `docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md` — blob `74af5e0bd80797049fb4c5bc7c760790eb4b3606` |
| Publisher interface | `docs/contracts/GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md` — blob `4ec3b86347cd4e7d04f873c0d5a59e93ab68036d` |
| Schema/fixtures | `docs/contracts/fixtures/diagnostics-report-v1/` |
| Local semantic/privacy verifier | `python3 tools/validate_diagnostics_report.py` |
| Publisher fake conformance | `node --test tools/test/report-publisher-contract.test.js` |

The schema and report specification are additive Device 2 proposals. They do not independently amend the immutable Device 1 contract snapshot or constitute Device 1 acceptance. Any contract migration requires Device 1 owner review, an accepted new immutable pin and compatibility evidence.

## 2. What Device 2 has delivered

### Diagnostics Report v1

- Draft JSON Schema Draft 2020-12, closed to unknown fields, with bounded overview and detailed report variants.
- Explicit redaction claims: `applied=true`, raw logs excluded, raw exception text excluded and personal data excluded.
- Overview mode excludes detailed plugin/error records; detailed mode is constrained to allowlisted metadata and fixed categories.
- Valid overview and detailed fixtures.
- Structural/privacy negative fixtures: raw log, unknown field, overview detail leakage and false redaction claims.
- Semantic/privacy negative fixtures: aggregate count mismatch, unverified update version and sensitive display-name text.
- Python schema/semantic/privacy verifier and independent Ajv structural validation in CI.
- The plugin-facing Diagnostics request remains `diagnostics.report.present` with only `detailLevel`; the plugin receives only an opaque report ID and accepted acknowledgement. It never receives report contents.

### Host-mediated publisher interface v1

- A host-internal port only; not a plugin capability, SDK API or plugin transport method.
- Local-first: the sanitised report is stored locally before optional publication.
- Read-only preview followed by explicit per-report and per-destination user confirmation.
- Host-configured destination aliases only; no plugin-supplied URLs, repository coordinates, branch names or arbitrary GitHub operations.
- Host-owned credential retrieval; credentials never enter interface arguments, results, plugin messages, logs or diagnostics.
- Approval receipt binds exact report digest and destination; short-lived and single-purpose.
- Host-derived idempotency key; bounded provider errors; local report remains available after publication failure.
- Only the configured report create/update operation is in scope. Search, arbitrary commits, branch writes, PR mutation, releases and deployment are out of scope.

## 3. Verified Device 2 test evidence

The last complete CI run before the additional independent fake-adapter edge-case tests was [run #149](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026160896), tested against exact source commit `d8fd173304a10064203224dccf08a85c7aa48895`:

- Python contract validator: 82 checks passed.
- Diagnostics report verifier: 2 valid fixtures accepted, 4 structural/privacy negative fixtures rejected, 3 semantic/privacy negative fixtures rejected.
- Independent Ajv Draft 2020-12 validation passed.
- Complete Goal 1 suite: 85 passed, 0 failed.
- Starter, Diagnostics packaging, deterministic package reproduction and blocked compatibility-report smoke checks passed.

Later documentation-only changes advanced the branch to `93bfa3bede64cffff57ae6e5f7be6ab81a7f667c`. The publisher fake model is now being strengthened independently for single-use receipt binding, concurrent idempotency and retry behaviour; the next CI result must be recorded separately and must not be inferred from run #149.

These are Device 2 schema, fixture, SDK/plugin-local and simulated fake-adapter results only. They do not prove a Device 1 report generator, Android UI, secure storage, publisher, runtime, install or physical-device acceptance.

## 4. Device 1 review and implementation decisions requested

Device 1 must accept, reject or propose changes to each item below before host implementation. Device 2 will not invent missing host APIs.

### A. Report source and lifecycle

1. Identify the authoritative host-owned source for every report field: app/build identity, runtime status, installed/enabled/failed plugin aggregates, capability grant states, update verification state and grouped error summaries.
2. Define unknown/unavailable handling, snapshot consistency and collection deadlines.
3. Confirm the foreground/user-initiated request rule, grant check, revocation handling, rate limit and one-report-per-launch semantics.
4. Confirm report generation is read-only and does not expose raw logs, stack traces, page content, account identifiers, device identifiers, paths, URLs or credentials.
5. Confirm the plugin continues to receive only the opaque report ID and accepted acknowledgement.

### B. Local persistence and native UI

1. Identify the actual host-owned report storage interface, retention policy, access control, deletion behaviour and process-death semantics.
2. Map overview/detailed schema fields to the native UI and accessibility behaviour.
3. Define explicit user actions for Copy and Export; export must use the host-controlled document picker and confirmation.
4. Define safe behaviour when report collection or persistence fails.

### C. Publisher authority and secure boundary

1. Identify the host integration location and actual secure credential-store interface.
2. Define how destination aliases are configured, reviewed, changed and allowlisted, including provider-origin restrictions.
3. Identify which host component issues approval receipts and how expiry, single-use binding, revocation and audit are enforced.
4. Confirm the canonical report digest algorithm (RFC 8785/JCS) and atomic idempotency behaviour under concurrent requests/retries.
5. Define provider timeout, retry/rate-limit policy, bounded failure mapping and the host-owned publication metadata/audit record.
6. Confirm publication cannot change or delete the locally stored report and cannot be triggered from plugin code or background work.

### D. Actual integration/test evidence

For every accepted interface, provide the Device 1 repository path/symbol, exact branch and commit, supported runtime/build identity, and executable test command/result. Provide a host-backed test route for report generation, storage, native display, explicit consent, credential isolation, allowlisted publication adapter behaviour, provider failure and local report preservation.

No roadmap, simulator, guessed API, test-only JVM consumer or CI compilation is production host implementation evidence.

## 5. Known Device 1 state at handoff read-back

The relevant Device 1 contract-reconciliation PR read back during this handoff is [PeareMichael/Syntax PR #20](https://github.com/PeareMichael/Syntax/pull/20):

- Branch: `device-1/plugin-contract-reconciliation-2026-12-26`.
- Head: `7edd3331473f76f55c4aa02b848b81b4951a19e8`.
- State: open, draft and unmerged.
- Its stated production baseline remains host contract `0.1.0-draft` / API `1.0.0`; the `0.2.0-draft` / API `1.1.0` candidate is a test/contract-consumer proposal, not accepted production migration.
- The PR adds a test-only JVM contract consumer and parity gate. It does not supply the production Android host runtime, report storage, consent UI, secure credential store or publisher implementation requested above.

This is a bounded snapshot of PR #20, not a claim that no other Device 1 work exists. Device 1 remains authoritative for its repository and production APIs.

## 6. Acceptance checklist — keep blocked until evidenced

| Acceptance item | Owner | Status |
|---|---|---|
| Review Diagnostics Report v1 schema and privacy rules | Device 1 | BLOCKED — review pending |
| Accept immutable contract/version migration if required | Device 1 | BLOCKED — owner decision |
| Map authoritative report data sources | Device 1 | BLOCKED — no accepted host mapping |
| Implement host report aggregation/redaction/schema validation | Device 1 | BLOCKED — no implementation evidence |
| Implement protected local report storage and native UI | Device 1 | BLOCKED — no implementation evidence |
| Define foreground/grant/revocation and Copy/Export consent | Device 1 | BLOCKED — no accepted host API |
| Accept publisher boundary and credential-store ownership | Device 1 | BLOCKED — review pending |
| Implement allowlist, receipt authority and atomic idempotency | Device 1 | BLOCKED — no implementation evidence |
| Implement real provider adapter and audit mapping | Device 1 | BLOCKED — no implementation evidence |
| Host-backed integration tests and device acceptance | Device 1 + approved tester | BLOCKED — no executable host route |

## 7. Approval and project boundaries

This handoff authorises no Device 1 source edits, production dependency changes, contract migration, credentials, key generation/use, signing, publisher enrolment, APK build/signing, plugin installation, real GitHub/provider calls, publication, deployment, merge, release or spending.

Device 2 may continue only independent SDK, template, schema, fixture, test, documentation and fake-adapter quality work on its own branch. PR #4 must remain draft, open and unmerged. Any future host adapter work waits for Device 1's accepted concrete interface and separate user approval wherever a gated action is required.

**Decision rule:** if an integration detail is not present in an accepted Device 1 source/API, it remains an explicit question or blocker; do not infer or implement it.

## Device 2 publisher privacy regression closeout — 26 December 2026

- Regression CI run 52026700465 exposed one failing fake-publisher privacy test: Windows drive-path metadata was not rejected (90 passed, 1 failed).
- Device 2 repaired the matcher in `tools/test/report-publisher-contract.test.js`; repair commit `3c3ba6b72905b9e1c9156ccc46f3bd97d83518c2`.
- Exact repair commit CI run [52026998105](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026998105) passed: **91 tests, 91 passed, 0 failed**; Python schema/semantic checks, independent Ajv, hostile ZIP structural and deferred streaming/package checks, SDK typecheck and smoke flows passed.
- This remains Device 2-only local and simulated evidence. It does not imply Device 1 acceptance or a production publisher/credential store/provider integration. All host-side checklist items above remain blocked pending Device 1's explicit review and concrete source/API/test evidence.
