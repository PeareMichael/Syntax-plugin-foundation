# SYNTAX Device 2 plugin-ready handoff — H-0005

**Date:** 28 December 2026 (UTC)  
**Workstream:** SM-01 / Device 2 universal plugin foundation and Universal Diagnostics  
**Producer:** Device 2  
**Consumer:** Device 1 / project owner  
**Status:** EVIDENCE ADDENDUM — awaiting consumer acknowledgement and explicit owner decision; not acceptance.

## 1. Exact Device 2 checkpoint

- Repository: `PeareMichael/Syntax-plugin-foundation`
- Implementation branch: `device-2/universal-plugin-foundation-2026-12-26`
- Exact source/test head: `52e9c9e27738492019c20918807de096bb0ce168`
- Exact-head CI #350: [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704) — **SUCCESS, 169 passed, 0 failed, 0 skipped**.
- Current PR #4 head after documentation/provenance-only updates: `c50873187d3100d4b48b048fe856d2c5425ea0d7`; PR remains **OPEN / DRAFT / UNMERGED**.
- Follow-up audit: [REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md](https://github.com/PeareMichael/Syntax-plugin-foundation/blob/device-2/universal-plugin-foundation-2026-12-26/docs/audits/REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md).
- Updated artifact provenance: `docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json`.
- Updated matched readiness record: `docs/audits/DEVICE2_MATCHED_READINESS_2026-12-27.json`.

## 2. New plugin-side evidence since H-0004

### D2-07 — Diagnostics report aggregate consistency
- Detailed-report aggregate plugin-state and permission counts cannot undercount visible plugin/capability records.
- Aggregate counts may exceed visible counts because detailed inventory can be truncated.
- `not-requested` capability grant state maps to aggregate field `notRequested`.
- Added schema-valid negative fixtures for plugin-state count mismatch, permission count mismatch and not-requested count mismatch.
- Python semantic/privacy validator and independent Ajv passed all fixtures on exact-head CI #350.

### D2-08 — publisher operation/receipt binding
- The simulated host publisher retains idempotency key → report digest + destination binding after provider failure.
- Same exact operation may retry; reuse of the same key with a different report or destination is rejected.
- Each approval receipt is bound to the idempotency key, report digest and destination alias.
- Replayed receipts across report/destination changes are rejected before provider invocation.
- Reference-model tests use no credentials and never call a real provider.

## 3. Package evidence and limitations

- Foundation Demo SHA-256: `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.
- Universal Diagnostics SHA-256: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`.
- Diagnostics signature: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`.
- Publisher trust: `NOT_EVALUATED`.
- Host test: `BLOCKED`.
- `hostInstallable=false`.
- Contract remains `syntax.plugin-host@0.2.0-draft`, Host API `1.1.0`; `ownerAccepted=false`, `productionPinned=false`.

No package-profile promotion, signing, host trust/admission, installation or device acceptance is claimed.

## 4. Matched Gate B status

**Device 2 local/plugin-side preparation: COMPLETE and exact-head CI verified.**  
**Matched Device 1 + Device 2 Gate B: NOT READY. SM-02: HOLD.**

The latest Device 1 Diagnostics host review matrix remains on the existing Host API 1.0.0 contract and records that the Diagnostics method/capability, host report provider/repository/native UI and physical-device acceptance are not yet implemented or accepted. Device 1's production package profile and the packageName/host identity mapping also remain unresolved. The Device 2 proposal must not be integrated speculatively or weakened to match an unaccepted host baseline.

## 5. Consumer decision requested

Device 1 / owner to:
1. Read back the exact Device 2 source/test head and CI #350 evidence.
2. Acknowledge or request changes to H-0005.
3. Decide explicitly whether to accept, reject or request a reconciled candidate for Host API 1.1.0 and the 0.2.0-draft package profile.
4. Supply the accepted immutable host API/package pins and an executable host test route before paired integration begins.

Until then, keep PR #4 draft/open/unmerged and matched Gate B on HOLD.

## 6. Actions not performed

No Device 1 production source changes, contract migration, package-profile relaxation, signing/key creation/enrolment, APK build, installation, plugin execution, real publisher/provider call, credentials access, public publication, merge, release or deployment.


## 7. Fresh Device 1 host contract read-back — 28 December 2026

A read-only re-audit of the live Device 1 PR #27 head `13510f5343a0b4947dfcd2e1f3163f64126e5e84` confirms the host remains on `syntax.plugin-host 0.1.0-draft` / Host API `1.0.0`. The current contract/capability catalogue and production broker/handler registry contain no `diagnostics.report.present` method or capability. Exact file blob pins and findings are recorded in `docs/audits/DEVICE1_HOST_CONTRACT_REAUDIT_2026-12-28.md` in the Device 2 repository.

Device 1 has added a data-source inventory and owner-decision options, but explicitly leaves the Diagnostics method, report provider/repository/native UI, report-safe source gaps and production contract migration unresolved. PR #27 and PR #20 remain open/draft/unmerged. This fresh read-back confirms the matched Gate B blocker; it does not imply a rejection of the Device 2 proposal.
