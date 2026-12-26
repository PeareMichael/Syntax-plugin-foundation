# SYNTAX Contract Specifications

This directory contains the browser-owned draft host contract for the first two SYNTAX goals.

**Consolidated candidate draft:** `syntax.plugin-host 0.2.0-draft`  
**Main-branch baseline:** `syntax.plugin-host 0.1.0-draft`  
**Version reconciliation:** The 0.2.0-draft extension is the candidate on the isolated Goal -1 consolidation branch; it is not the accepted main-branch contract. It remains pending explicit owner acceptance and must not be described as promoted to main. See [Implementation Readiness and Contract Reconciliation](../IMPLEMENTATION_READINESS_GATE.md) before selecting or integrating a contract version.  
**Status:** Draft extension; pending owner acceptance, privacy/threat review, full validation, publisher trust and Android device evidence.

| Document | Purpose |
|---|---|
| [Host contract](PLUGIN_HOST_CONTRACT.md) | Trust boundaries, admission, lifecycle, storage, UI, updates and acceptance gates |
| [Protocol](PLUGIN_PROTOCOL.md) | Structured request/response/event messages and errors |
| [Capability catalogue](PLUGIN_CAPABILITY_CATALOGUE.md) | Closed allowlist, grants and privacy limits |
| [Package specification](PLUGIN_PACKAGE_SPECIFICATION.md) | ZIP layout, publisher statement proposal, archive safety and provenance |
| [Diagnostics report](DIAGNOSTICS_REPORT_SPECIFICATION.md) | Host-generated overview/detailed report, privacy allowlist, user-controlled copy/export |
| [Publisher trust and update security](PUBLISHER_TRUST_AND_UPDATE_SECURITY.md) | First trust, key rotation/revocation, anti-rollback and GitHub transport boundaries |
| [ZIP parser candidate/profile](ZIP_PARSER_CANDIDATE_AND_STRICT_PROFILE.md) | Commons Compress candidate, strict ZIP preflight and bounded streaming requirements |

Machine-readable companion files:
- `../../schemas/plugin-manifest.schema.json` — Draft 2020-12 manifest schema.
- `../../contracts/fixtures/` — shared JSON contract vectors and hostile-package rejection case IDs.

The SYNTAX monorepo is authoritative. Plugin packages and tools in this repository must consume these specifications and fixtures by pinned commit/version; do not maintain divergent copies in separate repositories.

These documents do not establish a working Android runtime, package installer, signature verifier, trusted publisher registry, physical-device compatibility or production security. The draft remains unaccepted until all gates in the host contract and master action plan are closed.



## Machine-readable contract files

- `../../contracts/host-contract.json` — draft contract descriptor and canonical file references.
- `schemas/plugin-manifest.schema.json` — manifest v1.
- `../../schemas/plugin-protocol.schema.json` — protocol v1 request/response/event envelope.
- `../../schemas/publisher-statement.schema.json` — publisher statement v1 shape; does not validate trust or signatures.
- `../../contracts/plugin-capabilities.json` — closed draft capability allowlist.

The JSON Schema files target JSON Schema Draft 2020-12. JSON syntax/read-back checks have been performed; independent JSON Schema conformance validation and semantic validation remain open gates. The host must additionally enforce rules that JSON Schema cannot express, including duplicate object keys, canonicalized path uniqueness, semantic version range ordering, exact ZIP inventory, cryptographic trust and safe extraction.


Additional shared vectors:
- `publisher-statement.shape-only.json` — publisher statement shape only; no signature or trust is implied.
- `protocol.invalid-unknown-method.json` — must fail the protocol schema because the method is not in the allowlist.


## Validation and capability schemas

- `../../schemas/plugin-capability-catalogue.schema.json` validates the machine-readable capability catalogue.
- `CONTRACT_VALIDATION_PLAN.md` defines strict parsing, Draft 2020-12 validation, semantic checks, protocol/storage/health assertions and the 44-case hostile ZIP corpus design.
- `../../contracts/fixtures/hostile-zip-corpus/README.md` specifies the future binary corpus. The 44 binary ZIP vectors are generated transiently in CI, twice with matching hashes; they are not committed as a persistent corpus.


## Contract validation plan

See [Contract Validation Plan](CONTRACT_VALIDATION_PLAN.md) for schema/semantic validation, storage and health-summary rules, protocol result matching, hostile ZIP corpus design and acceptance criteria. The machine-readable fixture-set index is `../../contracts/fixtures/fixture-set.json`.


## Draft 0.2.0 diagnostics extension

Draft 0.2.0 adds the default-deny `diagnostics.report.present` capability and host-generated report request. The host renders an overview or detailed privacy-filtered report; no report data is returned to plugin code. The exact field allowlist and Copy/Export interaction are defined in [Diagnostics Report Specification](DIAGNOSTICS_REPORT_SPECIFICATION.md). Host API version is 1.1.0; protocol major remains `syntax.plugin/1`.


## Draft 0.2.0 validation evidence

The later validation workflow run [51658834316](https://github.com/PeareMichael/Syntax/actions/runs/51658834316), job `159682779451`, tested runner commit `d2542e10716155457e422857b5708d22e3871903` against immutable contract snapshot `6748b0c9f2f159388da0913f5f19c0be0290353b` and passed 80 Python reference checks, independent schema/fixture checks, JCS vectors and the generated hostile ZIP probes. This is reference/contract evidence only, not owner acceptance, production publisher trust, production extraction, broker/runtime isolation or device acceptance.


## Current Goal -1 consolidation note — 25 December 2026

The plugin contract remains `0.2.0-draft` and pending owner acceptance. The contract and validation assets are kept in the SYNTAX monorepo; independently packaged plugins do not require a separate repository. See [Goal -1 plugin contract audit](../GOAL_MINUS_1_PLUGIN_CONTRACT_AUDIT_2026-12-25.md) for the corrected draft-profile inconsistencies and the remaining production-level acceptance gates.


### Latest validation evidence — 25 December 2026

Run [51695506772](https://github.com/PeareMichael/Syntax/actions/runs/51695506772), job `159804077345`, tested runner commit `2761df407b6421a30122c534b452e9158e804b03` against pinned snapshot `e92f3f44001f524fb1ce3f40ef75e1f4d90d0784` and passed 82 Python reference checks, four schemas, 10 positive/3 negative Ajv fixtures, the 42-vector deterministic ZIP corpus and the package-stage reference probes. This supersedes run 51658834316 as the latest evidence. It remains reference validation, not production plugin implementation.


The same 82-check contract suite was re-run successfully on the Goal -1 integration branch in run [51696193081](https://github.com/PeareMichael/Syntax/actions/runs/51696193081). It confirms the browser source integration did not disturb the draft contract tests; production implementation remains unproven.


### Latest strict-profile validation — 25 December 2026

Run [51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893), job `159824454939`, runner commit `97cb3b4c86028097bead6dfc16b08e2dff4d7f81`, pinned snapshot `d2ad1276fc4633f06011c1a1e254c1870d80bc8d`: 82 Python reference checks, four schemas, 10 positive/3 negative Ajv fixtures, 44 deterministic ZIP vectors, 28 exact-code structural rejections and 16 deferred package-stage rejects (2 streaming). This is test-harness evidence only; no production plugin parser, extractor, signature trust, runtime or device behaviour is proven.


## Diagnostics report

- `DIAGNOSTICS_REPORT_SPECIFICATION.md` — user-facing report contents, privacy exclusions and host behaviour proposal.
- `diagnostics-report-v1.schema.json` — closed host-generated report envelope and field allowlist.
- `GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md` — canonical host-only publisher port, consent receipts, destination allowlisting and idempotency.
- `DIAGNOSTICS_REPORT_PUBLISHER_INTERFACE.md` — compatibility pointer to the canonical v1 document.
- `fixtures/diagnostics-report-v1/` — positive and privacy/consistency negative fixtures.
- `../../tools/validate_diagnostics_report.py` — Draft 2020-12 and cross-field fixture verifier.

All report/publisher additions are Device 2 proposals pending Device 1 acceptance. They do not extend the plugin protocol or return report data to plugin code.
