# SYNTAX Phase 1 — Device 2 Consumer Response



## Device 2 consumer disposition for Device 1 Phase 1 matrix — 27 December 2026

**Reviewed source:** Device 1 matrix commit \`4c680bb66b497541f79a1411904512464ae5b03e\`, blob \`dbab522a9b31a2efb00c2886faa3977df2beabd0\`. This is a Device 2 consumer-side technical response only; it is not owner acceptance, a production pin, or permission to migrate.

### Consumer disposition

1. **Protocol and Diagnostics:** The 0.2.0-draft addition of \`diagnostics.report.present@1\` is a narrow additive protocol method, but it is not compatible with a 0.1.0 host that does not allowlist it. Old hosts must reject it. The capability remains default-deny; host dispatch-time grant/revocation checks, foreground user initiation, one request per launch, native report generation and no report-content return to plugin code are mandatory. Device 2 plugin/SDK tests are not host enforcement evidence.
2. **Package profile:** Device 2's pinned 0.2.0-draft toolchain enforces the candidate's 61 payload / 64 ZIP entry / 25 MiB expanded limits, 5 MiB per-file limit, no explicit directory entries, no data-descriptor flag, strict local/central metadata, and rejects unreferenced ZIP local-area bytes. Exact boundary and hostile archive evidence is plugin-side only.
3. **Fixture regression:** The nine omitted 0.1.0 negative cases now have equivalent named rejection subtests in \`tools/test/manifest-cli.test.js\`: runtime pair (schema), trailing slash, trailing dot, reserved device name, case-fold collision, incompatible host API minimum, exclusive maximum boundary, unknown capability, and unsupported capability version. CI #310 validates these tests. The immutable candidate fixture index and all immutable contract blobs remain unchanged; the old fixture files were not re-added to the snapshot.
4. **Device 1 source mapping and parser alignment:** Device 1 must still reconcile its 200/205/50 MiB limits against the candidate 61/64/25 MiB limits, align data-descriptor rejection and directory-entry policy, reconcile the descriptor's 50 MiB limit with the inspector's 25 MiB cap, and define the host-only \`packageName\` mapping. Device 2 does not invent a manifest field or conflate \`packageName\`, plugin ID and publisher ID. These are Device 1-owned implementation/documentation actions.
5. **Trust/runtime/device acceptance:** Identical publisher schema and passing candidate validators do not establish signature verification, publisher trust, production broker enforcement, atomic install/rollback, sandbox isolation, native Diagnostics storage/publication or physical-device acceptance.

### Exact Device 2 evidence

- Source/test head: \`4f3fd5c9b13fdf7d6fa85cbff5b1fb68fc99c219\`.
- CI #310 [52053151834](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52053151834): **SUCCESS — 154 passed, 0 failed, 0 skipped**.
- D2-05 strict ZIP local-area gap rejection and exact package boundaries; D2-07/D2-08 opaque \`javascript:\` and \`data:\` URI rejection in validator and simulated publisher; nine negative manifest cases; D2-09 provenance records and unchanged reproducible package digests.
- Current implementation branch / PR #4 head: \`e3510addf535f24ccbf06615f3d145d9f458dd73\`, open/draft/unmerged. Compare from tested source/test head to current PR head contains documentation/provenance updates only.
- Immutable contract candidate remains \`0.2.0-draft\`, Host API \`1.1.0\`, owner acceptance false, production pin false.

### Decision and blockers

**Device 2 consumer review disposition: TECHNICAL RESPONSE SUPPLIED; MATCHED READINESS NOT READY.** Device 1's latest coordination ledger still records the consumer review and explicit owner acceptance as pending. Device 1 must read back and reconcile this response. No contract migration, production pin, Device 1 source edit, merge, signing, trust enrolment, APK build/install, release or deployment is performed. Keep the Device 1 0.1.0-draft baseline unchanged until the owner explicitly accepts a reconciled immutable candidate and both devices complete exact-pin cross-consumer tests.

