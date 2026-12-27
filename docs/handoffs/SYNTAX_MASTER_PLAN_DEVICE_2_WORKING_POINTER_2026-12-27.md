# SYNTAX Master Plan — Device 2 Working Pointer

**Authority:** The single source of truth for the SYNTAX Plugin Management System is the Device 1 master plan in `PeareMichael/Syntax`.

**Read and follow this document before using older Device 2 roadmap or handoff notes:**

[SYNTAX — Plugin Management System Master Plan and Single Source of Truth](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md)

## Device 2 ownership

Repository: `PeareMichael/Syntax-plugin-foundation`

Device 2 owns the universal plugin template, SDK, plugin-side tooling, package conventions and validation, minimal non-Diagnostics example, Universal Diagnostics reference plugin, local harness/fixtures/conformance tests, sanitised report schema, host-mediated publisher-interface contract/tests and reproducible package handoff.

Device 2 does not own the Android host, PMS installation authority, publisher trust decisions, host permissions, secure host installer/rollback, production runtime/broker enforcement, host report validation/storage or physical-device acceptance.

## Device 2 autonomous start point

1. Recover exact current repository branch, HEAD commit, relevant PRs and CI.
2. Audit the template, SDK, Diagnostics, fixtures, local harness, report schema and publisher interface.
3. Read the Device 1 master plan and recover the exact accepted host contract. Draft/candidate versions are not production-authoritative.
4. Reconcile actual implementation and executed tests; do not assume historical 100% local completion.
5. Create a gap matrix and autonomously complete Device 2-owned work in the master plan's phase order.

## Device 2 finish point

Device 2 is complete only when the universal template/SDK is reusable, a minimal non-Diagnostics example and Universal Diagnostics both conform, package generation/validation is deterministic, report/publisher contracts are versioned and tested, plugin-side CI/tests pass, and a reproducible integration handoff includes exact commit, accepted contract pin, package SHA-256, schema/fixture hashes, test evidence and limitations.

Local tests, simulations and mocks are plugin-side evidence only. Never claim they prove Device 1 host installation, trust, permissions, runtime execution or physical-device acceptance.

## Operating rule

The Device 1 master plan governs shared phases, dependencies, acceptance, approval boundaries and overall completion. This pointer is not a second roadmap. If a discrepancy appears, record it and follow the master plan until the owner resolves it.
