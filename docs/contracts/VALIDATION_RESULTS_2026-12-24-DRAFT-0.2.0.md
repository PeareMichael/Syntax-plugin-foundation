# SYNTAX Contract 0.2.0-draft Validation Results — 2026-12-24

**Latest status (25 December 2026):** the reconciled 0.2.0-draft contract snapshot passed 82 Python reference checks, four Draft 2020-12 schemas, 10 positive/3 negative Ajv fixtures, and 44 deterministic hostile ZIP vectors. The structural probe rejected 28 cases with asserted diagnostic codes and deferred 16 to package-stage checks; all 16 were rejected by the Python reference probe, including two streaming-stage cases. Earlier 80-check/42-vector runs remain historical evidence. This is not owner acceptance and does not establish production broker, package parser/extractor, publisher trust, runtime or device security.

## Reproducible inputs

- Latest full schema/JCS/ZIP structural + package-stage run: [51658834316](https://github.com/PeareMichael/Syntax/actions/runs/51658834316), runner/workflow commit `d2542e10716155457e422857b5708d22e3871903`.
- Previous ZIP structural + package-stage run: [51658121764](https://github.com/PeareMichael/Syntax/actions/runs/51658121764).
- Earlier structural-only run: [51657408249](https://github.com/PeareMichael/Syntax/actions/runs/51657408249).
- Parser probe: Apache Commons Compress `1.28.0`, Java 17, isolated under `tools/zip-parser-probe/`.

- Repository: `PeareMichael/Syntax`
- Draft branch: `contract/diagnostics-report-v1`
- Runner/workflow commit tested: `3f284fe335ea72e68bf94c021f4a7d9cbca5c119`
- Immutable contract/fixture snapshot: `6748b0c9f2f159388da0913f5f19c0be0290353b`
- GitHub Actions run: [51656770770](https://github.com/PeareMichael/Syntax/actions/runs/51656770770)
- Job: `schema-and-fixtures`
- Result: **success**

## Validators and generator

1. Python `jsonschema 4.26.0`, Draft202012Validator and FormatChecker.
2. Ajv `8.17.1` + `ajv-formats 3.0.1`, Draft 2020-12 strict mode.
3. Python JCS `rfc8785 0.1.4`.
4. Node JCS `canonicalize 5.1.0`.
5. Hostile ZIP generator `syntax-hostile-zip-generator/0.1.0`, Python standard library plus the pinned JCS dependency.
6. CI: Ubuntu 24.04, CPython 3.12.16 and Node.js 22.23.5.

## Results

### Schema, semantic and RFC 8785 validation

- 4/4 schemas passed Draft 2020-12 meta-schema validation in Python and Ajv.
- Capability catalogue passed schema validation and exact protocol-method parity; IDs/methods are unique and grants remain default-deny.
- 10/10 positive fixtures passed.
- 3/3 negative-schema fixtures were rejected as expected.
- 3/3 indexed semantic-negative manifest fixtures were rejected.
- Generated semantic vectors rejected unknown/absent capability categories, unsupported capability versions, path collisions and unsorted inventories.
- Strict parsing rejected duplicate keys, BOM, invalid UTF-8 and NaN.
- Publisher identity binding and exact raw-manifest/inventory digest checks passed; a tampered digest was rejected.
- Protocol capability declaration, storage depth/UTF-8 quota, health-summary uniqueness/UTC and broker-model correlation tests passed.
- Diagnostics report tests verified capability declaration, default-deny request gating, response shape and that no report data is returned to plugin code.
- Six imported reference pairs from `cyberphone/json-canonicalization` matched their canonical output exactly in both Python `rfc8785 0.1.4` and Node `canonicalize 5.1.0`.
- All 26 RFC 8785 Appendix B number samples matched in both implementations, including required NaN/Infinity rejection.
- The Python/Node shared Unicode/control-character/nested-order/numeric vector produced byte-identical canonical UTF-8 output.
- Primary Python suite: **80 checks passed**.
- Independent Ajv suite: all four schemas, eight positive fixtures, three negative-schema fixtures, six RFC 8785 reference pairs and 26 Appendix B number vectors passed.

### Hostile ZIP vector generation and reference admission probes

- All 42 indexed cases were generated as binary ZIP archives.
- Each archive was generated twice and its SHA-256 compared; all pairs matched.
- Positive-control ZIP SHA-256: `5a066e5ba90e25ee9e27e0c40f1c10b2db020e24495138369db79f7fea2fe98e`.
- Positive control opened with the standard-library ZIP reader and passed its CRC check.
- Cases cover path traversal/normalization, duplicate entries, symlink/special files, encryption/compression, local/central mismatch, overlapping offsets, missing/undeclared/tampered/oversized payloads, expansion ratio, publisher trust states, API/capability mismatch, ZIP64/multi-disk/truncation/out-of-bounds, CRC/UTF-8/flags/trailing data, reserved names, inventory ambiguity, data-schema change and publisher statement/signature errors.
- The generated manifest records every case ID, expected rejection phase, mutation description, context and archive digest.
- Commons Compress `1.28.0` structural preflight accepted the positive control and rejected all 26 cases expected before extraction.
- The Python package-stage reference probe accepted the positive package shape only under a test signature-verifier stub and rejected all 16 later-stage cases at their expected phase. This included missing/undeclared/tampered inventory, size/ratio, trust-state, API/capability, CRC, entry point, inventory order, data-schema migration, publisher digest, signature length and UTC timestamp checks.
- Payloads were read in bounded in-memory streams; no archive-controlled path was extracted to disk.

**Important:** the ZIPs existed only in the GitHub runner's temporary directory. They were not uploaded or committed. The generator does not parse/extract the hostile archives and does not execute plugin code.

## Interpretation and remaining limitations

**Proven:** the four schemas in immutable snapshot `6748b0c9f2f159388da0913f5f19c0be0290353b` pass two independent Draft 2020-12 implementations; indexed fixtures behave as expected; JCS implementations match for the shared vector; all 42 binary ZIP vectors generate reproducibly; and the two reference probes reject all 42 at their expected phase.

**Not proven:**
- The Commons Compress and Python package harnesses are disposable reference probes, not production package admission code. The 16 deferred cases are covered by a test model, not a production broker/extractor.
- Semantic/broker tests are reference validation only, not production host code.
- The imported six reference pairs and Appendix B number samples are not the entire 100-million-number upstream dataset (over 3 GB); the full random-number corpus was intentionally not downloaded.
- No cryptographic publisher signature verification, real key lifecycle, trust/revocation or anti-rollback implementation exists.
- No Android host app, plugin runtime, isolation/resource enforcement, install/update, emulator or physical-device test exists.
- The diagnostics report is a specification only; its host UI, privacy filtering and user-triggered copy/export are not implemented or device-tested.
- Signature bytes in corpus packages are zero-filled placeholders; unknown/revoked trust cases use test-context stubs. No real key or signature was created.

## Safety boundary

No signing, key creation/change, publisher enrolment, publication, deployment, merge, release, spending or destructive action occurred. CI has read-only repository permission and no signing or publication secrets. No generated ZIP was published or persisted. The draft branch is not merged.

## Key files

- Schemas: `schemas/plugin-protocol.schema.json`, `schemas/plugin-capability-catalogue.schema.json`
- Catalogue/descriptor: `contracts/plugin-capabilities.json`, `contracts/host-contract.json`
- Fixtures: `contracts/fixtures/fixture-set.json`, diagnostics request/response fixtures and `jcs-cross-language-vector.json`
- ZIP case index: `contracts/fixtures/package.rejection-cases.json`
- ZIP generator: `tools/generate_hostile_zip_corpus.py`
- ZIP structural probe: `tools/zip-parser-probe/`
- Package-stage reference probe: `tools/validate_generated_packages.py`
- Diagnostics spec: `docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md`
- Publisher trust design: `docs/contracts/PUBLISHER_TRUST_AND_UPDATE_SECURITY.md`
- Plugin design: `docs/architecture/REFERENCE_PLUGINS_AND_MASTER_TEMPLATE.md`
- Update flow: `docs/architecture/BROWSER_AND_PLUGIN_UPDATE_FLOW.md`
- Validators/workflow: `tools/validate_contracts.py`, `tools/validate_contracts-ajv.mjs`, `.github/workflows/contract-validation.yml`


## Latest re-run — 25 December 2026

The corrected Goal -1 contract snapshot was validated again by GitHub Actions run [51695506772](https://github.com/PeareMichael/Syntax/actions/runs/51695506772), job `159804077345`, exact runner commit `2761df407b6421a30122c534b452e9158e804b03`, pinned contract snapshot `e92f3f44001f524fb1ce3f40ef75e1f4d90d0784`, conclusion **success**.

- Python semantic/reference validator: **82 checks passed**.
- Four Draft 2020-12 schemas passed.
- Ajv independently validated **10 positive fixtures** and **3 expected-rejection fixtures**.
- The two new diagnostics lifecycle event fixtures passed.
- 42 hostile ZIP vectors were generated twice and hash-compared.
- Commons Compress structural probe: 26 early rejections; 16 deferred to package-stage reference checks.
- Python package-stage reference checks passed, including the two streaming-stage cases.

This run verifies the diagnostics lifecycle capability ID parity correction. It still does not prove production ZIP parsing/extraction, real signature verification, production publisher trust, broker/runtime isolation, plugin execution or Android device acceptance.


### Re-run after browser source integration — 25 December 2026

A further contract-validation run [51696193081](https://github.com/PeareMichael/Syntax/actions/runs/51696193081) succeeded on the Goal -1 integration branch. It retained the same validated contract snapshot and results: 82 Python checks, four schemas, 10 positive/3 negative Ajv fixtures, 42 deterministic ZIP vectors, 26 structural rejections and 16 package-stage checks. This confirms the browser source integration did not disturb the contract-validation suite.


## 11. Reconciled 44-case strict-profile validation — 25 December 2026

GitHub Actions run [51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893), job `159824454939`, completed successfully on runner commit `97cb3b4c86028097bead6dfc16b08e2dff4d7f81` against immutable contract snapshot `d2ad1276fc4633f06011c1a1e254c1870d80bc8d`.

- Python semantic/reference validator: **82 checks passed**.
- Four Draft 2020-12 schemas passed.
- Independent Ajv validation passed 10 positive and 3 expected-rejection fixtures.
- **44 hostile ZIP vectors** were generated twice and hash-compared.
- Commons Compress structural probe: **28 early rejections**, with every expected diagnostic code asserted; **16 deferred** to package-stage checks.
- The Python package-stage reference probe rejected all 16 deferred cases, including **2 streaming-stage** cases.
- The new directory-entry and data-descriptor-flag vectors passed their exact structural rejection assertions.
- The Java probe now checks the pinned fixture index, rejects preambles/gaps/unreferenced bytes, uses a narrowed I/O exception catch and asserts expected structural diagnostics.
- Resource ceilings and root-entry size limits are aligned across package specification, manifest schema, parser profile and Python reference probe.

This remains disposable JVM/Python reference validation. No production archive parser, extraction-to-disk transaction, real signature verification, publisher trust store, plugin runtime, Android package installer or device acceptance is established.
