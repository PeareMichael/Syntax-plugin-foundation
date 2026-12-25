# Goal 1 — Cycle 1: V0.1 Test, Diagnosis & V0.2 Recommendations

**Status:** V0.1 tested; ranked recommendations recorded before V0.2 implementation.  
**Cycle:** 1 of 5 — Foundation quality.  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Branch:** `device-2/pf-0-baseline-sdk-foundation`  
**V0.1 source commit:** `060ec2b5f173e8533af2fce7ec080cbe5fb88ab8`  
**CI run:** [51714582275](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51714582275) — success.  
**Contract:** `syntax.plugin-host 0.2.0-draft`, source `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`.  
**Fixture set:** `syntax.plugin-contract 0.2.0-draft`; blob `6cd090451842b570551f11acedbfa0e1605712de`.

This record is intentionally committed before V0.2 code changes. V0.1 remains identifiable by the exact source commit above; no tag or release is implied.

## 1. V0.1 tested scope

V0.1 introduced:
- Dependency-free JavaScript ES module SDK runtime and TypeScript declaration file.
- Protocol v1 request helpers for panel presentation, storage get/put/delete, health summary and host-generated diagnostics presentation.
- Injected Device 2 transport proposal, local request/response correlation, capability-aware client guards, lifecycle stop/revocation handling and bounded outstanding requests.
- Minimal project template and local create/validate CLI.
- Strict manifest JSON parsing, pinned schema and semantic validation, exact declared payload path/size/SHA-256 verification.
- SDK unit tests and starter create → validate smoke test.
- CI integration of SDK/starter tests into the contract-conformance workflow.

The SDK transport interface is a Device 2 proposal only. The concrete Android host entrypoint and transport binding remain unconfirmed by Device 1.

## 2. Test evidence

CI run [51714582275](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51714582275), exact head commit `060ec2b5f173e8533af2fce7ec080cbe5fb88ab8`:

| Test area | Result |
|---|---|
| Python Draft 2020-12 + semantic/reference validator | PASS — 82 checks |
| Independent Ajv Draft 2020-12 validation | PASS |
| RFC 8785/JCS and cross-language checks | PASS |
| Deterministic 44-case hostile ZIP corpus generation | PASS |
| Commons Compress 1.28.0 structural reference probe | PASS — 28 early rejects; 16 deferred |
| Python package-stage reference checks | PASS — 16 rejects; 2 streaming-stage rejects |
| SDK unit tests | PASS — 11 tests, 0 failures |
| Starter create → validate smoke test | PASS |
| Overall workflow | **SUCCESS** |

The existing ZIP and package checks remain reference probes. Their passing result does not prove production extraction, real signature verification, publisher trust, host broker enforcement, runtime isolation or Android installation.

### SDK tests exercised

1. Client rejects requests before lifecycle start.
2. Panel request envelope and success response.
3. No implicit capability grant.
4. Storage key and nested JSON value validation.
5. Permission revocation blocks later requests and rejects pending work.
6. Method/result mismatch rejection.
7. Known and unknown host error mapping.
8. Lifecycle stop closes the session and rejects pending work.
9. Diagnostics presentation returns only an opaque report reference.
10. Outstanding request count is capped at 16.
11. Client disposal rejects pending work and closes the client.

### Starter smoke evidence

The CI smoke script created a fresh temporary starter project, ran local manifest/schema/semantic/payload validation, checked the successful result and removed the temporary directory. It did not create a ZIP, sign, install or execute a plugin in SYNTAX.

## 3. Diagnosis

### What is working

- The public runtime module has no Node or Android imports.
- The SDK uses the exact protocol method names and capability mapping from the pinned catalogue.
- Capability requests are not treated as grants; the local client waits for host lifecycle start and checks the grant state supplied in that event.
- Stop and revocation close or restrict local SDK behaviour.
- Request IDs and outstanding requests are bounded.
- The CLI generates a valid minimal manifest and the validator verifies strict JSON, schema, semantic rules and payload hashes.
- The first developer loop is repeatable in CI.

### Gaps found

1. **Protocol validation is not yet comprehensive.** Only panel and diagnostics have successful response round trips. Storage success variants, health-summary response semantics, malformed lifecycle payloads, unknown events, unknown/late responses and all exact envelope fields need direct tests.
2. **Some SDK response validation is intentionally shallow.** The health summary validator currently checks only a subset of the schema. The host must validate independently, but the SDK should still reject malformed results and surface actionable local errors.
3. **Manifest CLI negative coverage is thin.** The starter smoke is positive-only. Duplicate keys, unknown fields, malformed identities, missing/extra payload files and size/hash tampering need direct CLI tests.
4. **Starter packaging/integration is not complete.** The template accepts a client supplied by an adapter because the draft contract does not define the concrete entrypoint bootstrap or transport. This is honest but needs clearer developer guidance and must not be confused with a host-runnable plugin.
5. **Transport proposal has not been cross-reviewed by Device 1.** It is a narrow abstraction, not evidence of a working Android bridge or authenticated host session.
6. **No package create/inspect path exists yet.** This is the next planned packaging milestone, not a V0.1 failure; keep it in Cycle 2/PF-2 rather than expanding Cycle 1.

## 4. Ranked recommendations for V0.2

| Rank | ID / recommendation | Evidence and impact | Priority / effort | Owner / dependency | Acceptance test | Decision |
|---:|---|---|---|---|---|---|
| 1 | **C1-R1 — Complete protocol boundary checks** | V0.1 has only two successful method round trips; shallow health result checks and limited malformed-message coverage leave avoidable SDK defects. | High / Medium | Device 2; no host dependency for local tests. | Positive round trips for every v1 method/result; invalid result, unknown method/event, malformed lifecycle event, unknown response ID, duplicate ID and revocation cases reject safely. | **Do now** |
| 2 | **C1-R2 — Add manifest/CLI negative regression tests** | Current starter smoke proves only a valid generated project. A regression in duplicate-key, schema, path or payload-hash handling could go unnoticed. | High / Small–Medium | Device 2; pinned schema/validator only. | Tests reject duplicate JSON keys, unknown fields, invalid ID/API range, missing/extra payload, symlink, size mismatch and SHA-256 mismatch with stable error codes. | **Do now** |
| 3 | **C1-R3 — Improve starter and CLI failure handling** | The generated starter is intentionally adapter-neutral; create/validate messages and partial-output cleanup should be predictable for first-time authors. | Medium / Small | Device 2; host bootstrap remains undefined. | CLI help and invalid arguments are clear; failed creation cleans its partial output; starter docs explain the injected client and explicitly state host entrypoint is not yet defined. | **Do now** |
| 4 | **C1-R4 — Type-check public declarations and document compatibility boundary** | The declaration file is shipped but was not type-checked in V0.1; method contracts should stay aligned with runtime exports. | Medium / Small–Medium | Device 2; pinned protocol types. | A small TS consumer type-checks all exported methods/results and fails on a deliberate mismatch. | Defer until R1/R2 land; then do if it remains low-cost. |
| 5 | **C1-R5 — Add package/inspect commands** | V0.1 has no package artifact workflow. | Medium / Large | Device 2; contract package spec. | Deterministic package creation and inspection with archive-negative tests. | Defer to Cycle 2/PF-2, where packaging is the planned focus. |

## 5. Selected V0.2 improvement set

V0.2 will implement **C1-R1, C1-R2 and C1-R3** only. This keeps the version bounded and focused on foundation quality. C1-R4 is deferred unless it can be added without diluting the selected work. C1-R5 remains Cycle 2.

No host-side behaviour will be invented. The Device 1 transport/entrypoint question will remain a recorded integration dependency.

## 6. V0.2 acceptance gate

- [ ] Existing pinned contract/schema/Ajv/JCS/ZIP reference checks remain green.
- [ ] All six protocol method wrappers have positive and negative local tests.
- [ ] Malformed response, event, ID, correlation and capability-revocation cases are covered.
- [ ] Manifest CLI positive, negative and payload-integrity tests pass.
- [ ] Starter generation and validation smoke remains green.
- [ ] CLI failure paths produce stable, actionable diagnostics and clean partial output.
- [ ] No SDK runtime dependency on Node or Android APIs is introduced.
- [ ] CI records the exact V0.2 commit and all results.
- [ ] Recommendations for the next version are recorded before any subsequent version implementation.

**Cycle 1 rule:** This recommendation record precedes V0.2 implementation. The next code changes must remain within the selected improvement set unless new test evidence justifies a documented adjustment.
