# Goal 1 — Cycle 3 Closeout: V0.4 Candidate Test, Host Blocker & Cycle 4 Recommendations

**Status:** Cycle 3 local work complete and tested; real-host install gate remains blocked. Cycle 4 recommendations recorded before V0.5 implementation.  
**Cycle:** 3 of 5 — First installable test plugin / host handoff.  
**V0.4 tested source commit:** `64a465f4005da85f63ad18f30801435febd755fa`.  
**CI run:** [51716699463](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51716699463) — completed, success.  
**Generic demo package SHA-256:** `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`, `syntax.plugin-host 0.2.0-draft`.  
**Fixture set:** `syntax.plugin-contract 0.2.0-draft`; blob `6cd090451842b570551f11acedbfa0e1605712de`.

This record is committed before Cycle 4/V0.5 implementation. The tested V0.4 source commit is distinct from later documentation-only commits on the same work branch.

## 1. V0.4 delivered scope

- Generic `foundation-demo` template with a non-canonical `org.example.*` identity.
- The demo exercises health summary, ephemeral private-storage write/read/delete and a host-rendered panel.
- A fake-transport test harness uses the real Device 2 SDK client to exercise lifecycle start/stop, capability denial, request/response mapping, cleanup success and cleanup failure.
- The demo displays only bounded status categories; arbitrary host exception text is not exposed.
- The CLI can create either the minimal panel template or generic foundation demo template.
- Package inspection/build output now binds source commit, exact contract source commit, contract version, host API, fixture-set version and Git blob SHA.
- Machine-readable compatibility report records package SHA-256, signature/trust state and host-test state.
- Device 2 host handoff document lists the exact host bridge, entrypoint, capability, test-install and lifecycle details required from Device 1.
- Compatibility matrix records the exact contract pin, fixture blob, CI evidence, package digest and host blocker.
- End-to-end local smoke test runs create → validate → package → inspect → compatibility report.

The generic demo is not a canonical reference plugin, and the fake transport is not a SYNTAX host.

## 2. V0.4 test evidence

CI run [51716699463](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51716699463), exact head `64a465f4005da85f63ad18f30801435febd755fa`:

| Test area | Result |
|---|---|
| Python Draft 2020-12 + semantic/reference validator | PASS — 82 checks |
| Independent Ajv Draft 2020-12 validation | PASS |
| RFC 8785/JCS and cross-language checks | PASS |
| Deterministic 44-case hostile ZIP corpus generation | PASS |
| Commons Compress structural reference probe | PASS — 28 early rejects, 16 deferred |
| Package-stage reference checks | PASS — 16 rejects, 2 streaming-stage rejects |
| SDK/CLI/package/example suite | **PASS — 51 tests, 0 failures** |
| Starter create → validate smoke | PASS |
| Foundation demo create → validate → package → inspect → compatibility report | PASS |
| Overall workflow | **SUCCESS** |

### Exact local package record

| Field | Value |
|---|---|
| Plugin ID | `org.example.syntax.foundation-demo` |
| Plugin version | `0.1.0` |
| Package SHA-256 | `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b` |
| Contract source | `293baa3555d3292b93427fbc203b01d3415c805f` |
| Fixture-set Git blob | `6cd090451842b570551f11acedbfa0e1605712de` |
| Signature status | `TEST_PLACEHOLDER_NOT_A_SIGNATURE` |
| Publisher trust | `NOT_EVALUATED` |
| Host test status | `BLOCKED` |
| Host installable | `false` |

The package was generated in a temporary CI directory. Its digest is recorded, but no signed package or installable artifact was created.

## 3. V0.3 → V0.4 comparison

| Area | V0.3 | V0.4 |
|---|---|---|
| Generic SDK example | Minimal panel starter | Adds health + private-storage + panel demo |
| Fake host transport flow | SDK unit tests | End-to-end example flow through SDK fake transport |
| Lifecycle visibility | SDK lifecycle tests | Example harness checks start/stop event delivery |
| Failure handling | SDK error mapping | Demo reports denied capability and cleanup failure without raw host text |
| Provenance | Package SHA and contract/fixture pin available | Compatibility report binds source commit, contract source, fixture blob and package digest |
| Host handoff | Blocker identified | Detailed Device 1 handoff and acceptance checklist |
| Compatibility matrix | Not consolidated | Exact V0.4 local evidence and host blocker recorded |
| Real SYNTAX install | Blocked | Still blocked; no simulated pass substituted |

## 4. Device 1 host gate — still blocked

The latest reviewed Device 1 branches remain:
- Goal -1 consolidation: `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`.
- Goal -0.5 readiness: `PeareMichael/Syntax@87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.

The reviewed Device 1 audit records no production plugin host/runtime, broker, installer, trust store or end-to-end test-install path. Its reference-plugin architecture says canonical Universal Diagnostics and Plugin Sandbox Self-Test work is gated on host/runtime, trust and package-admission readiness.

**Real host test result: BLOCKED — Device 1 dependency.** No real install, start, interaction, host diagnostics, stop or uninstall test was performed. The current package is intentionally untrusted and must not be installed.

Device 2 has prepared the host handoff and compatibility record. Device 1 must supply/confirm the entrypoint, transport bridge, test-install path and runtime proof. Any APK build or Android/device installation remains subject to explicit approval.

## 5. Ranked recommendations for Cycle 4 / V0.5

| Rank | ID / recommendation | Evidence and impact | Priority / effort | Owner / dependency | Acceptance test | Decision |
|---:|---|---|---|---|---|---|
| 1 | **C4-R1 — Add safe structured diagnostic mapping** | The SDK maps stable error codes, but plugin authors still need a standard safe representation that never forwards arbitrary host text, stack traces or payload data. | High / Small–Medium | Device 2; no new host logging API may be assumed. | `toSafeDiagnostic` maps known codes to fixed messages, maps unknown errors to INTERNAL_ERROR and excludes seeded fake secrets/stack/payload. | **Do now** |
| 2 | **C4-R2 — Type-check the public SDK declarations** | The `.d.ts` is shipped but has not yet been compiled against a TypeScript consumer. | High / Small | Device 2; pinned TypeScript toolchain. | Strict TypeScript consumer compiles all public methods, result types, transport and error exports; a deliberately invalid call fails. | **Do now** |
| 3 | **C4-R3 — Improve SDK lifecycle and diagnostic ergonomics** | The fake example proves basic lifecycle and error paths; API ergonomics and diagnostic event ordering can be made clearer. | Medium / Medium | Device 2; contract-defined events only. | Tests cover listener registration/unsubscription, start/permission/host-state/update/stop events, safe state transitions and disposal. | **Do now** |
| 4 | **C4-R4 — Keep two examples aligned to one SDK** | The minimal panel and foundation demo now provide two distinct generic templates. | Medium / Small | Device 2; no host dependency. | Both templates create/validate/package; both use the same SDK public surface and remain non-canonical examples. | **Do now** |
| 5 | **C4-R5 — Concrete host bridge and install proof** | The real-host test remains blocked despite local evidence. | Critical / External dependency | Device 1 must provide host transport/entrypoint/runtime/test-install route; user approval remains required for gated installation. | Exact package passes host admission, user confirmation, start, interaction, diagnostics, stop and removal on the actual SYNTAX host. | **Blocked; Device 1 action required** |

## 6. Selected V0.5 scope

V0.5 will implement C4-R1 through C4-R4:
- safe structured diagnostic conversion with fixed messages and redaction tests;
- strict TypeScript consumer compilation for the public SDK declarations;
- lifecycle listener/state tests using only contract-defined events;
- regression tests and documentation keeping the two generic templates on one SDK.

It will not invent a host logging method, modify the contract, implement canonical reference plugins, sign packages, enrol publishers or claim host installability. C4-R5 remains blocked until Device 1 supplies the real host route.

## 7. Cycle 3 acceptance

- [x] V0.3 candidate tested and Cycle 3 recommendations recorded before V0.4 implementation.
- [x] Generic foundation demo and fake-transport lifecycle flow implemented.
- [x] Capability denial and storage cleanup failure are explicitly reported.
- [x] Compatibility/provenance report includes exact source/contract/fixture/package identifiers.
- [x] Device 1 host handoff and test procedure recorded.
- [x] Compatibility matrix updated with exact package digest and CI evidence.
- [x] V0.4 full contract/reference suite passed.
- [x] 51 tests passed with 0 failures.
- [x] Full local create → validate → package → inspect → report smoke passed.
- [x] Real host install status recorded as blocked, not passed.
- [x] V0.5 recommendations recorded before Cycle 4 implementation.

**Cycle 3 status: VERIFIED LOCAL WORK COMPLETE; REAL HOST INSTALL GATE BLOCKED.**  
**Goal 1 remains incomplete until the real host test-install lifecycle is evidenced.**
