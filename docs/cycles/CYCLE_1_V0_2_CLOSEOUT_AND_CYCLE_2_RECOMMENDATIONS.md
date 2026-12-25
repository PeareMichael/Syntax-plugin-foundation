# Goal 1 — Cycle 1 Closeout: V0.2 Test, Comparison & V0.3 Recommendations

**Status:** Cycle 1 complete — V0.2 candidate tested; Cycle 2 recommendations recorded before V0.3 implementation.  
**Cycle:** 1 of 5 — Foundation quality.  
**V0.1 baseline:** `060ec2b5f173e8533af2fce7ec080cbe5fb88ab8`.  
**V0.2 tested commit:** `ab3e0eeb5019a9d22cef58bf9dffdd7841262bfd`.  
**CI run:** [51715059227](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715059227) — completed, success.  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`, `syntax.plugin-host 0.2.0-draft`.  
**Fixture-set blob:** `6cd090451842b570551f11acedbfa0e1605712de`.

This record is committed before Cycle 2/V0.3 implementation. No tag, release, package publication or merge is implied.

## 1. Selected V0.2 changes

Implemented the selected V0.2 recommendations:
- Strict protocol response-envelope checks and method-specific success-result validation for all six v1 methods.
- Exact lifecycle event shape/allowlist checks, lifecycle state gating, grant/revocation updates and pending-request rejection.
- Full health-summary shape, timestamp, status and unique-subsystem validation.
- Storage JSON validation including depth/member limits and the 16 KiB serialized UTF-8 ceiling.
- Manifest CLI negative regression coverage for duplicate JSON keys, unknown fields, invalid IDs, missing/extra payload files, symlinks and size/hash tampering.
- CLI argument validation, display-name validation, duplicate/unknown/missing option rejection, overwrite refusal and partial-output cleanup.
- CI trigger coverage for the CLI test directory.

The concrete Android host transport and plugin entrypoint remain an unconfirmed integration boundary; V0.2 does not claim host integration.

## 2. V0.2 test evidence

CI run [51715059227](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51715059227), exact head `ab3e0eeb5019a9d22cef58bf9dffdd7841262bfd`:

| Test area | Result |
|---|---|
| Python Draft 2020-12 + semantic/reference validator | PASS — 82 checks |
| Independent Ajv Draft 2020-12 validation | PASS |
| RFC 8785/JCS and cross-language checks | PASS |
| Deterministic hostile ZIP corpus generation | PASS — 44 cases |
| Commons Compress structural reference probe | PASS — 28 early rejects, 16 deferred |
| Package-stage reference checks | PASS — 16 rejects, including 2 streaming-stage rejects |
| SDK + CLI regression suite | **PASS — 32 tests, 0 failures** |
| Starter create → validate smoke test | PASS |
| Overall workflow | **SUCCESS** |

The ZIP and package checks are reference harnesses. They do not prove production extraction, signature verification, publisher trust, runtime isolation, host admission or Android installation.

## 3. V0.1 → V0.2 comparison

| Area | V0.1 | V0.2 |
|---|---|---|
| SDK tests | 11 | 20 |
| CLI/manifest tests | 0 | 12 |
| Total Node tests | 11 | 32 |
| Health-summary validation | Shallow | Exact shape, UTC timestamp, allowed/unique subsystem IDs |
| Storage validation | Key/depth/member checks | Adds serialized UTF-8 ceiling and strict JSON object checks |
| Lifecycle handling | Start/stop/revocation basics | Event allowlist, payload validation and active-session gating |
| Manifest CLI | Positive starter smoke | Negative schema, duplicate-key, inventory, symlink and integrity tests |
| CLI options | Basic parsing | Unknown/duplicate/missing option and display-name validation |
| Partial starter cleanup | Not handled | Cleanup on post-create failure |
| Contract pin | Same immutable draft | Same immutable draft |

The test count increased because the suite gained new protocol and CLI coverage; it is not a quality score by itself. The evidence is the passing test outcomes and the explicit scenarios listed above.

## 4. Remaining gaps after Cycle 1

1. The SDK transport is still a Device 2 proposal; Device 1 must confirm the actual bridge mapping before integration.
2. The contract does not define the concrete plugin entrypoint bootstrap; the starter remains adapter-neutral.
3. No deterministic ZIP package creation or package inspector exists yet.
4. The SDK TypeScript declaration file is shipped but is not yet checked by a TypeScript consumer compile.
5. No host simulator, test-install path or Android runtime is available in this repository. Real install/start/interact/stop/remove remains a Device 1 dependency.
6. The draft publisher signature/trust profile is not implemented. No signing key is created or accessed and no package is signed.

## 5. Ranked recommendations for Cycle 2 / V0.3

Cycle 2 is the planned Packaging Reliability cycle. Recommendations:

| Rank | ID / recommendation | Evidence and impact | Priority / effort | Owner / dependency | Acceptance test | Decision |
|---:|---|---|---|---|---|---|
| 1 | **C2-R1 — Deterministic package builder** | No package artifact exists. This is the missing next step after create/validate. | High / Medium | Device 2; exact pinned package specification. | Repeated builds from identical source produce byte-identical ZIP output and identical SHA-256; entries use canonical order and fixed metadata. | **Do now** |
| 2 | **C2-R2 — Strict package inspector** | Developers currently cannot inspect archive layout, manifest binding, inventory, sizes or digest. | High / Medium | Device 2; no host dependency for local inspection. | Inspector reports exact files, manifest identity/version, payload sizes/hashes, contract pin and package SHA; rejects malformed or undeclared content. | **Do now** |
| 3 | **C2-R3 — Archive boundary and negative tests** | Existing hostile corpus is reference test data, not yet exercised against Device 2's package builder/inspector. | High / Medium | Device 2; reuse pinned corpus/index without changing it. | Tests cover corrupt/truncated ZIP, duplicate paths, path traversal, unsupported entries, missing/extra files, size limits and inventory mismatch. | **Do now** |
| 4 | **C2-R4 — Package provenance and trust-state output** | The package spec includes publisher metadata and a detached signature, but production signing/trust is not approved or implemented. | High / Medium | Device 2; signing/trust remains a separate approval gate. | Inspector explicitly labels any test placeholder as untrusted and non-installable; no private key, signature creation or trust enrolment occurs. | **Do now, test-only boundary** |
| 5 | **C2-R5 — Type-check public declarations** | `.d.ts` remains unchecked by a TypeScript compiler. | Medium / Small | Device 2; no host dependency. | Minimal TS consumer type-checks public exports. | Defer to later quality cycle if it competes with package correctness. |

## 6. Selected V0.3 scope

V0.3 will implement C2-R1 through C2-R4 as a local development package/inspection workflow. It must not create signing keys, produce real signatures, enrol publishers, publish packages or claim host installability. If a test-only placeholder is used to exercise the archive layout, the package and inspector must mark it **UNTRUSTED / NOT HOST-INSTALLABLE**.

The existing package specification and fixture set remain immutable. Any contract gap discovered during implementation is recorded for Device 1 rather than silently patched in this repository.

## 7. Cycle 1 acceptance

- [x] V0.1 baseline tested and diagnosed.
- [x] Ranked V0.2 recommendations recorded before V0.2 implementation.
- [x] Selected V0.2 improvements implemented.
- [x] V0.2 retested against existing contract/reference checks.
- [x] SDK/CLI regression suite passed — 32 tests, 0 failures.
- [x] Starter smoke test passed.
- [x] Exact contract pin, fixture blob, source commit and CI run recorded.
- [x] V0.3 recommendations recorded before Cycle 2 implementation.
- [ ] Cycle 2 / V0.3 package reliability work remains next.

**Cycle 1 status: VERIFIED COMPLETE.**
