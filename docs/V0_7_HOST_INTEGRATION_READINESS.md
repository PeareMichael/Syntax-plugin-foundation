# V0.7 — Host Integration Readiness Recommendations

**Baseline:** V0.6 candidate, source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`.
**Development branch:** `device-2/v0.7-host-integration-prep`.
**Status:** PLANNED — implementation is gated on fresh Device 1 host evidence.
**Purpose:** Move from a locally verified plugin foundation to a real SYNTAX host integration without inventing host APIs or weakening approval boundaries.

## 1. V0.6 baseline assessment

V0.6 completed the five planned local improve-and-test cycles. The local SDK, package tooling, example, verification and handoff evidence are recorded as passing. Goal 1 is still incomplete because the real host install/lifecycle acceptance gate has not passed. The generic sample archive is explicitly non-installable: its signature entry is a 64-byte zero placeholder and publisher trust is not evaluated.

## 2. Ranked V0.7 recommendations

| Rank | ID | Recommendation | Why it matters | Owner / dependency | Decision |
|---:|---|---|---|---|---|
| 1 | V07-R1 | Reconcile Device 1's current host implementation and freeze the exact accepted entrypoint, runtime and bridge mapping in a versioned integration note. | Prevents Device 2 from coding against stale or imagined interfaces. | Joint; Device 1 must supply current branch/commit and concrete API. | **Do first; BLOCKED on Device 1 evidence.** |
| 2 | V07-R2 | Implement the smallest SDK transport/lifecycle adapter against the confirmed host API, preserving the existing public SDK surface where possible. | Connects the already-tested SDK to the real host without changing ownership. | Device 2; depends on V07-R1 and compatibility review. | **Approved in principle; do only after API confirmation.** |
| 3 | V07-R3 | Add host-backed integration tests for session binding, request/response correlation, lifecycle ordering, capability denial/revocation, timeouts and cleanup. | Fake transport tests cannot prove host behaviour. | Joint; requires Device 1 test bridge or host harness. | **Blocked on Device 1 test path.** |
| 4 | V07-R4 | Complete the real test-install lifecycle with a properly trusted test package: admission, explicit consent, start, interaction, diagnostics, stop and removal. | This is the outstanding Goal 1 acceptance criterion. | Device 1 host; Device 2 package support; user approval for gated build/install/signing actions. | **Critical; blocked on host and approvals.** |
| 5 | V07-R5 | Implement canonical Universal Diagnostics and Plugin Sandbox Self-Test examples against confirmed host APIs. | Converts the generic demo into useful SYNTAX reference plugins. | Joint; requires host diagnostics, panel and sandbox contracts. | **Defer until V07-R1 to R4 pass.** |
| 6 | V07-R6 | Add production signing/publisher trust/release workflow only when the trust model and key custody are explicitly approved. | A placeholder signature cannot be used for installation. | Device 1 + user approval; security-sensitive. | **Not authorised; approval required.** |

## 3. V0.7 execution sequence and gates

1. Recheck Device 1's latest repository state and obtain exact host branch/commit, runtime, entrypoint, bridge, capability/lifecycle mapping and test-install route.
2. Record unresolved mismatches against the immutable contract. Do not edit copied contract/schema/fixture files independently.
3. Obtain compatibility review for any proposed contract clarification or public SDK change.
4. Implement the smallest host adapter on this branch, with tests tied to the confirmed host API.
5. Run all existing V0.6 local verification plus new host-backed tests.
6. Only after explicit approval, use the approved test-signing/trust and host installation process.
7. Record actual host install/start/interact/diagnose/stop/remove evidence and update Goal 1 status only if every required step passes.

## 4. What may be done while Device 1 is unfinished

- Preserve V0.6 and this V0.7 plan.
- Review newly supplied Device 1 evidence and map it to the existing contract.
- Prepare questions and a compatibility-difference report.
- Improve documentation that does not prescribe or simulate host behaviour.

Do not invent a runtime, entrypoint, bridge, installer, trust store, capability grant UI or host lifecycle. Do not label fake-transport tests as host integration. Do not generate a supposedly installable placeholder package.

## 5. Acceptance criteria

- [ ] Device 1 current branch and exact commit independently rechecked.
- [ ] Host runtime, entrypoint and bridge API confirmed by Device 1.
- [ ] Capability and lifecycle mappings documented.
- [ ] Contract compatibility reviewed; immutable snapshot preserved unless formally revised.
- [ ] SDK adapter implemented against confirmed host API.
- [ ] Host-backed integration tests pass.
- [ ] Properly trusted test package accepted through the real host.
- [ ] Actual install, start, interaction, diagnostics, stop and removal all pass.
- [ ] Exact source commits, CI runs, package digest and host build/device evidence recorded.

**V0.7 status:** PLANNED / BLOCKED ON DEVICE 1 HOST EVIDENCE. This plan does not mark Goal 1 complete, authorise signing, or authorise a release or installation.