# SYNTAX Contract Validation Plan

Contract: syntax.plugin-host 0.1.0-draft
Protocol: syntax.plugin/1
Fixture set: syntax.plugin-contract/0.1.0-draft
Status: Draft validation plan; a Python/Ajv/ZIP-reference validation pipeline is implemented and CI-verified. Production package admission, publisher trust, broker/runtime isolation and Android device acceptance are not implemented or claimed.

This plan is normative for preparing contract acceptance evidence. The browser repository remains the single source of truth. A successful schema check is necessary but never sufficient for package admission or runtime trust.

## 1. Validation layers and order

1. Byte and JSON parsing: strict UTF-8; reject BOM; reject malformed JSON, duplicate object keys, invalid Unicode, excessive nesting and over-limit bytes before schema evaluation.
2. Schema conformance: validate all schemas against the official JSON Schema Draft 2020-12 meta-schema; validate every positive and negative fixture with a Draft 2020-12 validator. Enable format assertion explicitly for date-time; the format keyword must not be assumed to assert by default.
3. Semantic contract validation: apply cross-field and cross-file rules in §2.
4. Package/archive validation: validate raw ZIP structures and actual extracted byte inventory using the hostile corpus in §3.
5. Publisher trust: verify canonical statement, exact digest binding, signature bytes and trusted publisher state. Schema validity is not cryptographic trust.
6. Broker protocol: validate session binding, method/result correspondence, capability grant and revocation, request ordering, cancellation and deadlines.
7. Device/runtime: separately prove Android runtime availability, isolation, termination, quotas and recovery on each supported device class.

Each layer must fail closed and produce a bounded, non-sensitive diagnostic code. A later layer must never compensate for a failed earlier layer.

## 2. Semantic validation rules not expressible by schema alone

### 2.1 Manifest parsing and identity

- Input is strict UTF-8 JSON, no BOM, duplicate object keys rejected before object materialization.
- IDs are lowercase reverse-domain identifiers. Manifest id and publisher.id must exactly equal publisher statement pluginId and publisherId.
- Manifest version must exactly equal publisher statement pluginVersion.
- v1 SemVer is deliberately a strict three-number core subset: MAJOR.MINOR.PATCH, no leading zeroes except zero, no prerelease or build metadata. Compare numeric components, never lexicographically.
- Host API range is minimum-inclusive and maximum-exclusive; minimum MUST be numerically lower than maximum. Host API version must satisfy minimum <= host < maximumExclusive.
- The runtime name/version must be the exact supported draft pair. A matching string does not prove that runtime support exists on the device.

### 2.2 Capabilities

- Requested capability IDs are unique by ID, not merely by complete object equality.
- Each ID/version must exist in the pinned capability catalogue.
- Every method listed for a capability must map to exactly one capability; no method may be exposed by an undeclared capability.
- All v1 capabilities have defaultGrant:false. A request never implies a grant.
- Unknown IDs, unsupported versions, duplicate IDs and any attempt to request a catalogue item marked absent reject admission.

### 2.3 Inventory and paths

- files is sorted by ascending ASCII byte order of canonical path.
- Paths are ASCII, relative, forward-slash separated, start with plugin/, contain no empty, dot or dot-dot segments, and have no trailing slash, trailing dot/space segment, reserved device-name segment, colon, backslash, control or NUL.
- Reject duplicate paths after Unicode NFC normalization and case folding even though v1's accepted path alphabet is ASCII.
- entry exactly equals one declared inventory path.
- Actual archive payload paths equal the inventory exactly: no missing, extra or duplicate entries.
- Every file's streamed byte count and SHA-256 equals its inventory record. Per-file, aggregate and compression-ratio ceilings are enforced while streaming.
- dependencies must be empty in v1.

### 2.4 Publisher statement and signatures

- Publisher statement IDs/version exactly match manifest fields.
- createdAt is valid RFC 3339 UTC with trailing Z; enforce both date-time format assertion and the UTC-only rule.
- Manifest digest is SHA-256 over exact raw UTF-8 manifest bytes.
- Inventory digest is SHA-256 over RFC 8785 canonical JSON of manifest.files after canonical path sorting.
- Signature input is RFC 8785 canonical UTF-8 bytes of the exact publisher statement object. The detached signature is exactly 64 raw Ed25519 bytes.
- Reject duplicate JSON keys before canonicalization. Enforce I-JSON/JCS input constraints; reject values that cannot be represented canonically.
- Verify signature only against an enrolled, active, non-revoked publisher key and authenticated trust metadata. Enforce key purpose, plugin/publisher binding, validity, revocation and anti-rollback policy once that trust design is approved.

### 2.5 Protocol and broker

- Request IDs are unique while outstanding and scoped to one authenticated runtime session.
- Pending request state binds request ID to method, session and deadline. A response must match all three.
- Successful result shape must match the originating method: panel result, storage get/put/delete result, health summary or diagnostics-report presentation.
- Every privileged method checks current capability grant at dispatch time. Revocation blocks calls before notification delivery.
- Reject unknown methods, fields, events, error codes, duplicate keys, late replies, cross-session messages, duplicate responses and invalid lifecycle ordering.
- Lifecycle start context is a non-authorizing correlation nonce, never a bearer token.
- Protocol v1 panel actions are always empty. No action callback exists in v1.
- Protocol v1 has no storage migration event. A data-schema version change on update rejects with SCHEMA_MISMATCH.

### 2.6 Storage and privacy

- Enforce actual UTF-8 serialized value bytes: 16 KiB per value, 256 KiB per plugin, 512 keys.
- Enforce maximum nesting depth 16 and 256 immediate members for each array/object.
- Put is atomic. Quota/validation failure preserves old value. Get/delete missing-key responses are deterministic.
- Health summary subsystem IDs are unique and limited to the five schema enum values. No free-form text or browsing/session data is permitted.
- Verify that diagnostic outputs, logs and errors do not contain URLs, origins, tab titles, cookies, download names, filesystem paths, account identifiers, stack traces or private-session content.

## 3. Hostile ZIP corpus design

The case index is `contracts/fixtures/package.rejection-cases.json`. It defines 44 named rejection vectors. Workflow run `51658834316` generated all 44 binary vectors transiently, generated each twice and hash-compared them. The archives are not committed as a persistent binary corpus. This supersedes the earlier pre-generation status.

For each case:
1. Start from a minimal deterministic valid ZIP fixture with fixed timestamps, permissions, file order and compression settings.
2. Apply exactly one mutation named by the case ID.
3. Record generator version, source fixture digest, mutation parameters, resulting archive SHA-256, expected rejection phase and diagnostic class.
4. Assert no code execution, no package/data mutation, no permission grant and safe staging cleanup.
5. Include a positive control for the unmodified archive and ensure each mutation is independently rejected.

Test archive parser edge cases including EOCD/ZIP64/multi-disk, local/central metadata disagreement, duplicate offsets, overlapping ranges, CRC mismatch, unsupported flags/compression, invalid UTF-8 names, path traversal/collisions, file-directory collisions, encrypted entries, symlinks/special files, truncated structures, trailing polyglot data, expansion bombs and inventory/signature mismatches.

Do not create real signed packages or use real publisher keys while the trust design and operation-specific approval remain open. Signature fixtures are shape-only and use fake key IDs.

## 4. Required schema and fixture checks

Schemas to validate:
- schemas/plugin-manifest.schema.json
- schemas/plugin-protocol.schema.json
- schemas/publisher-statement.schema.json
- schemas/plugin-capability-catalogue.schema.json

Catalogue instance:
- contracts/plugin-capabilities.json

Positive fixtures:
- manifest.valid-minimal.json
- protocol.request-panel.json
- protocol.request-storage-put.json
- protocol.response-health-summary.json
- protocol.error-permission-denied.json
- publisher-statement.shape-only.json (shape only; no signature/trust)

Negative schema fixtures:
- manifest.invalid-unknown-field.json
- protocol.invalid-unknown-method.json
- publisher-statement.invalid-non-utc.json

Negative semantic fixtures (expected to pass structural schema where noted, then fail semantic validation):
- manifest.invalid-duplicate-capability-id.json
- manifest.invalid-api-range.json
- manifest.invalid-entry-not-in-inventory.json

The test runner must record separately: schema pass/fail, semantic pass/fail, package parser result, cryptographic trust result, broker result and device/runtime result. Never collapse them into one "valid" flag.

## 5. Validator reproducibility and evidence

Before acceptance, choose and pin:
- one primary Draft 2020-12 validator and exact version;
- an independent second validator for cross-checking;
- format assertion configuration and supported format registry;
- strict duplicate-key JSON parser configuration;
- semantic validator version;
- ZIP parser implementation/version and fuzz corpus revision.

CI must validate schema files themselves, positive/negative fixtures, capability mapping and semantic vectors. CI validation jobs receive no publisher keys, signing secrets or publication credentials. Store reports with schema/fixture commit SHAs and tool versions. The report must clearly say "schema validated" rather than implying package trust or runtime security.

## 6. Acceptance criteria

- All schemas pass the official Draft 2020-12 meta-schema and independent validator checks.
- All positive fixtures pass their intended layers; all negative fixtures fail at the expected layer.
- No schema/document/catalogue method or capability mismatch remains.
- All 44 hostile ZIP case definitions have reproducible binary test vectors before parser implementation is accepted.
- Storage, health summary, panel and response semantics match the protocol schema exactly.
- Browser and plugin repositories consume the same immutable contract/fixture snapshot and record the same fixture-set SHA.
- Owner explicitly accepts the contract version; target-device, trust and archive evidence gates remain separate.


## Diagnostics capability lifecycle parity — added 25 December 2026

The capability catalogue contains `diagnostics.report.present` v1. The protocol schema must expose that same closed capability ID in both:
- `lifecycle.start.params.grantedCapabilities[].id`
- `lifecycle.permission_changed.params.capabilityId`

The schema and two positive event fixtures now cover these lifecycle forms. The Python semantic validator also compares both lifecycle ID allowlists exactly with the catalogue capability IDs, in addition to checking the method allowlist. The v1 health summary is status-only; it does not expose numeric plugin storage quota or storage values.

This draft-contract correction passed exact validation in run [51695506772](https://github.com/PeareMichael/Syntax/actions/runs/51695506772), job `159804077345`, on runner commit `2761df407b6421a30122c534b452e9158e804b03` and pinned snapshot `e92f3f44001f524fb1ce3f40ef75e1f4d90d0784`. The run reported 82 Python checks and 10 positive/3 negative Ajv fixtures.


### Re-run after browser source integration

Run [51696193081](https://github.com/PeareMichael/Syntax/actions/runs/51696193081) succeeded on the Goal -1 integration branch with the same pinned contract snapshot and 82-check/10-positive-fixture results. No APK build or Android test was part of this workflow.


## Strict ZIP profile reconciliation — 25 December 2026

The v1 admission subset now has one aligned initial ceiling set: 25 MiB compressed archive, 64 total ZIP entries (including the three required metadata files), at most 61 payload files, 5 MiB per expanded payload file, 25 MiB total expanded payload, 100:1 maximum expansion ratio, 1 MiB central directory and 240-byte ASCII paths. Manifest and publisher statement limits are 64 KiB and 16 KiB respectively; detached Ed25519 signature is exactly 64 raw bytes.

Directory entries and data-descriptor-based entries are rejected. Local headers must carry CRC and size values matching the central directory. Local entry records must begin at byte zero, be contiguous and end at the central-directory offset. The Python package-stage reference probe now applies the same root-file and payload limits.

The hostile ZIP corpus adds explicit directory-entry and data-descriptor-flag cases. The Java structural probe compares generated case IDs/phases and expected rejection codes against the pinned fixture index, catches only the expected library I/O rejection, and rejects archive preambles/gaps. These corrections passed run [51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893): 82 Python checks, four schemas, 10 positive/3 negative Ajv fixtures, 44 vectors, 28 exact-code structural rejections and 16 package-stage checks.


## Latest exact validation — 25 December 2026

Run [51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893), job `159824454939`, runner commit `97cb3b4c86028097bead6dfc16b08e2dff4d7f81`, pinned contract snapshot `d2ad1276fc4633f06011c1a1e254c1870d80bc8d`, conclusion **success**.

The run passed 82 Python checks, four schemas, 10 positive/3 negative Ajv fixtures, 44 deterministic ZIP vectors, 28 structural rejections with exact diagnostic assertions and 16 package-stage rejects (including two streaming cases). The reference probes remain non-production and do not perform extraction to disk or real signature verification.
