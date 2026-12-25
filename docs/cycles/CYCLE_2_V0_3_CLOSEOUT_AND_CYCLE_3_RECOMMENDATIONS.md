# Goal 1 — Cycle 2 Closeout: V0.3 Test, Comparison & Cycle 3 Recommendations

**Status:** Cycle 2 complete — V0.3 local package workflow tested; Cycle 3 recommendations recorded before V0.4 implementation.  
**Cycle:** 2 of 5 — Packaging reliability.  
**V0.3 tested commit:** `bc7207f1c3fc4539a60ce60550a33a676062ae20`.  
**CI run:** [51715929455](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715929455) — completed, success.  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`, `syntax.plugin-host 0.2.0-draft`.  
**Fixture set:** `syntax.plugin-contract 0.2.0-draft`; blob `6cd090451842b570551f11acedbfa0e1605712de`.

This record is committed before Cycle 3/V0.4 implementation. No tag, merge, signing, release or host installation is implied.

## 1. V0.3 delivered scope

- Deterministic local ZIP package builder using fixed ZIP timestamps/metadata, sorted ASCII paths and stored entries.
- Package inspector that reads without extracting or executing plugin files.
- Manifest, publisher statement, inventory and payload digest binding.
- Archive size, entry count, per-file, total expanded size and expansion-ratio checks.
- Duplicate, traversal, directory, symlink, encryption, unsupported compression, data-descriptor, ZIP64, multi-disk, trailing-data and central-directory-boundary rejection.
- Explicit `--test-only-placeholder-signature` requirement.
- 64 zero-byte placeholder signature, fixed test-only publisher statement and visible untrusted/non-installable status.
- `package` and `inspect` CLI commands and regression coverage.
- Package build/inspection documentation and CI path coverage.

The package follows the draft archive layout for local testing. The placeholder is not a signature; no signing key is created, read or used.

## 2. V0.3 test evidence

CI run [51715929455](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715929455), exact head `bc7207f1c3fc4539a60ce60550a33a676062ae20`:

| Test area | Result |
|---|---|
| Python Draft 2020-12 + semantic/reference validator | PASS — 82 checks |
| Independent Ajv Draft 2020-12 validation | PASS |
| RFC 8785/JCS and cross-language checks | PASS |
| Deterministic 44-case hostile ZIP corpus generation | PASS |
| Commons Compress structural reference probe | PASS — 28 early rejects, 16 deferred |
| Python package-stage reference checks | PASS — 16 rejects, 2 streaming-stage rejects |
| SDK + CLI + package regression suite | **PASS — 44 tests, 0 failures** |
| Starter create → validate smoke test | PASS |
| Overall workflow | **SUCCESS** |

### Package-specific evidence

The tests prove:
- Two builds from identical source produce byte-identical ZIP files.
- The inspector confirms the package layout and digest binding without extraction.
- The placeholder signature is reported as `TEST_PLACEHOLDER_NOT_A_SIGNATURE`.
- Publisher trust is `NOT_EVALUATED`.
- `hostInstallable` is always `false`.
- Negative tests reject truncated/corrupt archives, undeclared entries, duplicate paths, traversal, payload tampering, ZIP64, multi-disk, trailing data, invalid central-directory bounds, encryption, data descriptors, unsupported compression, directory entries, symlinks, expansion bombs and oversized payloads.

The test suite is local tooling evidence only. It is not proof of a production ZIP parser, signature verifier, publisher trust system, host admission or Android runtime.

## 3. V0.2 → V0.3 comparison

| Area | V0.2 | V0.3 |
|---|---|---|
| Node regression tests | 32 | 44 |
| Deterministic package creation | Not present | PASS; byte-identical repeated builds |
| Package inspection | Not present | PASS; no extraction or execution |
| Manifest/publisher/inventory binding | Manifest and source payload only | Adds canonical publisher statement and digest binding |
| ZIP structural checks in Device 2 inspector | Not present | Adds EOCD/bounds, ZIP64, flags, path, entry and size checks |
| Archive negative tests | Manifest/source negatives | Adds hostile archive cases |
| Signing/trust | Not implemented | Still not implemented; placeholder explicitly untrusted |
| Host install | Not available | Still blocked; no claim made |

## 4. Diagnosis and remaining gaps

1. **The local create → validate → package → inspect loop now works.** Repeated builds are deterministic and the inspector reports stable package SHA-256.
2. **The inspector is not the production host parser.** It uses Python's `zipfile` API and does not extract files. It does not prove all local-header/central-directory consistency, overlapping-range or polyglot protections required of Device 1's installer. The separate Commons Compress probe is useful reference evidence, not a replacement for the host's own parser.
3. **No real publisher signature is present.** A 64-byte zero placeholder is only a test fixture. Signature verification, trust anchors, enrolment, revocation, rotation and rollback policy remain unimplemented and approval-gated.
4. **No package can be installed through SYNTAX yet.** The package tool deliberately returns `hostInstallable=false`.
5. **The SDK transport and plugin entrypoint remain unconfirmed.** The Device 2 transport is a proposal; Device 1 must review/map it to the actual host bridge.
6. **The current minimal example is a single panel demonstration.** It does not yet exercise a full lifecycle, health summary and private-storage round trip.

## 5. Device 1 host-path recheck

Latest relevant Device 1 references reviewed:
- Goal -1 consolidation branch: `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`.
- Goal -0.5 engineering-readiness branch: `PeareMichael/Syntax@87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.
- Device 1's `docs/GOAL_MINUS_1_PLUGIN_CONTRACT_AUDIT_2026-12-25.md` records no production plugin host/runtime, broker, installer, trust store or end-to-end install path.
- Device 1's `docs/architecture/REFERENCE_PLUGINS_AND_MASTER_TEMPLATE.md` describes canonical Universal Diagnostics and Plugin Sandbox Self-Test IDs, but explicitly marks those plugins/template as later work gated by host/runtime, trust and package-admission readiness.

**Cycle 3 real-host install status: BLOCKED — Device 1 host test-install path/runtime/admission gates are not ready.** Device 2 may prepare generic local examples, fake-transport tests, compatibility evidence and the handoff. It must not claim a real host test or implement the canonical reference plugins as if their host gates had passed.

## 6. Ranked recommendations for Cycle 3 / V0.4

| Rank | ID / recommendation | Evidence and impact | Priority / effort | Owner / dependency | Acceptance test | Decision |
|---:|---|---|---|---|---|---|
| 1 | **C3-R1 — Produce a precise Device 1 host handoff** | Host entrypoint and transport remain unconfirmed; no real test-install path exists. | Critical / Small | Shared; Device 1 must supply host bridge/install details. | Handoff identifies exact contract pin, proposed transport mapping, required host APIs, test steps and explicit blocked state; no host behaviour is invented. | **Do now** |
| 2 | **C3-R2 — Add a compatibility/provenance report** | Package digest is available, but one concise report should bind source commit, contract pin, fixture blob, SDK/package versions and host-test status. | High / Small–Medium | Device 2; pinned contract and package tool. | Machine-readable report includes exact source commit, contract source commit, fixture version/blob SHA, package SHA-256, signature/trust status and host result (blocked/skipped/pass). | **Do now** |
| 3 | **C3-R3 — Improve the generic sample and fake-transport lifecycle test** | Current example proves panel presentation only; lifecycle, health and storage success paths need an integrated plugin-side demonstration. | High / Medium | Device 2; no real host dependency. | A generic example exercises panel, health and private storage using an explicitly fake transport/harness; tests prove cleanup and revocation. Clearly labelled simulated. | **Do now** |
| 4 | **C3-R4 — Add host test instructions and failure reporting** | The real host test is blocked; when Device 1 provides the path, the same exact package should have a repeatable install/start/interact/stop/remove checklist. | High / Small | Shared; Device 1 path required for execution. | Checklist captures host build, package digest, install consent, lifecycle, interaction, diagnostics, stop/remove and result. | **Do now** |
| 5 | **C3-R5 — Implement canonical reference plugins** | Device 1's architecture explicitly gates Universal Diagnostics/Sandbox Self-Test on host/runtime, trust and admission readiness. | High / Large | Device 1 gates and explicit compatibility review. | Canonical plugin IDs and capability sets match Device 1's accepted architecture; real host lifecycle passes. | **Defer — gates not met** |

## 7. Selected V0.4 scope

V0.4 will implement C3-R1 through C3-R4:
- Host handoff and blocker record.
- Machine-readable compatibility/provenance report.
- One generic sample and fake-transport test harness, clearly marked simulated.
- Repeatable real-host test instructions ready for Device 1.

It will **not** implement the canonical Universal Diagnostics or Plugin Sandbox Self-Test plugins, alter the host contract, create trust/signing infrastructure or claim host installability. The real install/start/interact/diagnose/stop/remove test remains blocked until Device 1 provides the route and the relevant approvals.

## 8. Cycle 2 acceptance

- [x] V0.2 candidate tested and carried forward.
- [x] Ranked packaging recommendations recorded before V0.3 implementation.
- [x] Deterministic package builder implemented.
- [x] Non-extracting package inspector implemented.
- [x] Package and archive negative tests added.
- [x] Placeholder signature visibly marked untrusted/non-installable.
- [x] V0.3 full contract/reference and 44-test workflow passed.
- [x] Exact commit, run, contract pin and fixture blob recorded.
- [x] Device 1 host-install blocker rechecked and recorded.
- [x] V0.4 recommendations recorded before Cycle 3 implementation.

**Cycle 2 status: VERIFIED COMPLETE.**  
**Goal 1 remains in progress; real host install is still a required later acceptance gate.**
