# SYNTAX Plugin Host Contract

**Contract ID:** `syntax.plugin-host`  
**Draft version:** `0.2.0-draft`  
**Status:** Documentation baseline; pending owner acceptance, threat review and Android runtime proof.  
**Authority:** This document and its companion schemas/specifications in `PeareMichael/Syntax` are authoritative for SYNTAX host behaviour.  
**Scope:** First two SYNTAX goals only. This is not an EXTENZA contract.

> A matching version string is not proof of compatibility. A host must validate the package, publisher trust, API range, permissions and runtime requirements before activation.

## 1. Contract components and versioning

The contract is split into independently versioned surfaces:

| Surface | Authority | Version field |
|---|---|---|
| Manifest structure | `schemas/plugin-manifest.schema.json` | `manifestVersion` |
| Host protocol | This document and `PLUGIN_PROTOCOL.md` | `protocol` |
| Host API | This document | `hostApi` |
| Capabilities | `PLUGIN_CAPABILITY_CATALOGUE.md` | capability ID + version |
| Package/archive | `PLUGIN_PACKAGE_SPECIFICATION.md` | `packageFormat` |
| Plugin-owned data | Plugin manifest + host storage API | `dataSchemaVersion` |
| Coarse health summary | Protocol schema | `health.summary.read` |
| Host-generated diagnostics report | `DIAGNOSTICS_REPORT_SPECIFICATION.md` | `diagnostics.report.present` v1

Draft baseline uses manifest schema version 1, package format `syntax-plugin-zip/1`, protocol `syntax.plugin/1`, host API semantic version `1.1.0`, and runtime identifier `syntax-js-sandbox`. These identifiers are proposed contract values, not claims of an implemented runtime.

Breaking changes require a new incompatible major API or schema version and migration notes. Additive optional fields may be introduced only where the schema and unknown-field policy explicitly allow them. A plugin must declare a bounded host API range. The host must not infer compatibility from runtime version or package version.

## 2. Trust boundaries

1. The browser owns navigation, origin/site permissions, downloads, browser data, plugin installation, trust decisions, capability grants, plugin lifecycle, plugin UI chrome and recovery.
2. Plugin code and all package contents are untrusted, including publisher-supplied metadata and diagnostic output.
3. Website JavaScript has no plugin API. No general-purpose JavaScript bridge is exposed to arbitrary pages or frames.
4. Plugins execute in an isolated JavaScript runtime only after the host has established runtime support and resource controls. The intended adapter is AndroidX JavaScriptSandbox; its availability and isolation guarantees must be proven on supported devices before implementation is accepted.
5. Plugin requests cross a narrow, schema-validated host broker. The broker authenticates the active plugin session and checks the current grant on every privileged operation.
6. The plugin cannot self-grant, elevate, mint or persist host capabilities.
7. The host renders plugin UI contributions. Plugins cannot draw over, imitate or replace browser security, permission, address, update, installer or publisher-trust surfaces.

## 3. Identity and package admission

The immutable plugin ID is a reverse-domain identifier and is the storage namespace. It cannot change through an update. A publisher ID is a separate reverse-domain identity. Neither may be inferred from a display name or repository owner.

Admission order is mandatory:

1. Acquire bytes into a private staging area; do not execute during download.
2. Enforce compressed archive size limits before parsing.
3. Parse ZIP central directory and local headers defensively; reject malformed, encrypted, multi-disk, unsupported compression, duplicate or ambiguous names, symlinks and special files.
4. Reject absolute paths, drive prefixes, backslashes, NULs, dot segments, Unicode/case-fold collisions and paths escaping the staging root.
5. Enforce entry count, per-entry size, total expanded size and expansion-ratio limits before and during extraction.
6. Extract only into a fresh host-controlled staging directory using canonical path checks; never follow archive-created links.
7. Require exactly one root `manifest.json`, exactly the declared payload files, and the required detached publisher signature metadata. Reject undeclared files and missing files.
8. Validate manifest against the JSON Schema and semantic rules; verify every file length and SHA-256 digest.
9. Verify publisher signature against a trusted, non-revoked publisher key and authenticated release statement. A checksum alone is not publisher authentication.
10. Check host API range, runtime availability, capability policy and dependencies (v1 has none).
11. Present identity, publisher, version, requested capabilities, trust status and update impact to the user.
12. Obtain explicit consent for first installation and any new or expanded capability. Stage but do not activate until consent and admission succeed.

Any failure rejects the package atomically. No partial installation, execution or permission grant is allowed.

## 4. Capability and consent model

The catalogue in `PLUGIN_CAPABILITY_CATALOGUE.md` is a closed allowlist. Unknown capability IDs or versions reject admission. Requested capabilities are not granted capabilities. Grants are host-owned, per-plugin and revocable. A request is denied unless the user explicitly grants it; denial must not be converted into a success result.

The host checks grants at operation time, not only at installation. Revocation invalidates the session's authority before the next operation. Updates that add or increase capabilities require renewed consent. Removing a capability does not silently preserve an obsolete grant.

## 5. Runtime and lifecycle

The host owns a state machine:

`DISCOVERED → DOWNLOADED → STAGED → VALIDATED → AWAITING_CONSENT → INSTALLED_DISABLED → STARTING → ACTIVE`

Failure paths enter `REJECTED`, `DISABLED` or `RECOVERY_REQUIRED` as appropriate. Uninstall ends in `UNINSTALLED`. Only the host may transition installation state.

A plugin receives a bounded start event after validation, consent and runtime creation. It may register only declared, granted functionality. Stop, disable, permission revocation, update, uninstall, host shutdown and runtime failure trigger cancellation and cleanup. No plugin background work is permitted after stop acknowledgement; the host forcibly terminates a non-cooperative runtime after its deadline.

A plugin crash, timeout, invalid message or resource-limit breach must not crash the browser or another plugin. v1 runs one active plugin runtime session at a time until device testing proves safe concurrency. The host serialises lifecycle transitions for a given plugin.

## 6. Storage

The host provides plugin-owned key/value or document storage only through the broker. The namespace is derived from immutable plugin ID and cannot be selected by plugin input. A plugin cannot read another plugin's data or browser-private data.

Every persisted record is validated against the plugin's declared data schema version. Protocol v1 updates must retain the same `dataSchemaVersion`; a change is rejected with `SCHEMA_MISMATCH`. Plugin-authored migrations are not supported in v1. A future migration protocol must define deterministic, bounded, staged and atomic migration before activation. Backup/restore re-runs package, publisher, compatibility and permission validation; restoring data never restores trust or grants.

Clear-data, uninstall retention/deletion and backup inclusion must be explicit host UI decisions. No hidden retention after uninstall.

## 7. Host-owned UI

v1 plugin UI contributions are declarative, bounded panels/cards rendered by the browser. No arbitrary HTML, CSS, native view, overlay, navigation chrome or security prompt is supplied by a plugin. All strings, action identifiers and output sizes are validated. The host owns accessibility, focus, theme, layout, dismissal and lifecycle.

## 8. Updates and rollback

An update is a new immutable package version with verified publisher provenance. The host stages and validates it without replacing the active version. Capability expansion requires consent. In v1, updates must retain the same `dataSchemaVersion`; changed data schemas are rejected. Activation is a transaction: if startup or health validation fails, restore the previous package and data and keep the update disabled. Rollback does not bypass current revocation, trust or compatibility policy.

## 9. Resource and failure policy

The host must enforce limits for archive bytes, expanded bytes, file count, individual file size, message bytes, output bytes, execution time, memory/CPU where the platform exposes enforceable controls, storage quota and outstanding requests. Initial numeric ceilings are specified as draft policy in the package specification and must be confirmed against device tests. A limit that cannot be enforced must not be represented as a security guarantee.

All asynchronous requests are cancellable and have deadlines. Errors are structured, bounded and privacy-safe. No raw stack trace, credential, cookie, page content or private browsing data is exposed to plugin output.

## 10. Diagnostics and privacy

Universal Diagnostics remains an untrusted, non-administrator plugin. It receives no direct browser-internal data access. It may request the narrow, default-deny `diagnostics.report.present` capability, which causes the host to generate and display a privacy-filtered native report. The report data is not returned to plugin code. The host may show aggregate and per-plugin operational metadata only within the field allowlist in `DIAGNOSTICS_REPORT_SPECIFICATION.md`; it must never expose browsing content, credentials, cookies, private-session data, raw logs or other plugins' storage. The report is read-only; copy/export are user-initiated host UI actions. No telemetry or automatic repair is enabled by default. Any recovery operation that changes settings, packages, permissions or user data remains host-owned and requires separate user confirmation.

## 11. Acceptance gates

This draft is not implementation approval. Acceptance requires:
- [ ] Owner review of this contract and companion specifications.
- [ ] Threat-model review of package parsing, runtime isolation, broker, publisher trust and update rollback.
- [ ] Schema validation and shared fixtures in CI.
- [ ] Hostile ZIP corpus and parser fuzzing plan.
- [ ] Android device proof for runtime support, isolation, termination, resource controls and recovery.
- [ ] Publisher trust enrolment, rotation, revocation and recovery design.
- [ ] Cross-repository contract test plan and exact version/commit evidence.
- [ ] Confirmation that all numeric limits are feasible and enforced.
- [ ] Plugin compatibility plan updated to this exact contract version.

Until those gates pass, `0.2.0-draft` is a design baseline only. No runtime, API, package installer or SYNTAX plugin is claimed to exist.


## 12. Machine-readable companion registry

The canonical draft descriptor is `../../contracts/host-contract.json`. It points to the manifest, protocol and publisher-statement schemas, capability catalogue, package specification and fixture set. The protocol envelope schema is `../../schemas/plugin-protocol.schema.json`; the machine-readable capability allowlist is `../../contracts/plugin-capabilities.json`.

The descriptor and schemas are versioned draft artefacts. Hosts must validate both schema shape and additional semantic/security rules. JSON Schema does not establish publisher trust, signature validity, archive safety, session identity, current grants or runtime isolation. Those checks remain host responsibilities and acceptance gates.


## 13. Normative v1 storage and migration contract

### 13.1 Storage records

The v1 broker exposes only `storage.get`, `storage.put` and `storage.delete`. The host derives the namespace from the authenticated plugin ID; no namespace, path or database name is accepted from plugin input.

- Key: 1–128 ASCII characters matching `^[a-z0-9][a-z0-9._-]*$`.
- Value: one JSON value (null, boolean, finite number, string, array or object). No binary values, executable objects, references or host-native types.
- Per-value limit: 16 KiB after UTF-8 JSON serialization.
- Per-plugin quota: 256 KiB total serialized values and 512 keys.
- Nested values: maximum 16 levels; arrays and objects have at most 256 immediate members each.
- Put is atomic: a failed quota or serialization check leaves the previous value unchanged.
- Get returns `{found:false}` or `{found:true,value:...}`; delete returns `{deleted:boolean}`. Missing keys are not errors.
- Keys and values are treated as untrusted data. No object is merged into privileged host configuration. Prototype-sensitive property names remain ordinary data keys and must not affect host objects.

These are draft product limits. The host must enforce actual UTF-8 byte counts and depth while parsing/serializing; JSON Schema length/count keywords are not substitutes for byte quotas.

### 13.2 Data schema version and update policy

The manifest's positive integer `dataSchemaVersion` identifies the plugin's persisted value format. In v1, an update MUST keep the same data schema version. If an update changes it, the host rejects the update as `SCHEMA_MISMATCH`; it must not guess or attempt an undocumented migration.

Plugin-authored migration code and the `lifecycle.storage_migration` event are not part of protocol v1. A future migration protocol must define a staged copy, old/new store isolation, bounded migration execution, atomic commit/rollback and fixtures before being added. The host retains the old package and data until a same-schema update has passed activation checks.

Uninstall, clear-data, backup and restore are separate host-owned operations. Restore never restores publisher trust or capability grants. The host must clearly disclose whether plugin data is retained or erased before uninstall.

## 14. Privacy-filtered health summary v1

`health.summary.read` returns a fixed-shape summary only:

- `schemaVersion`: integer constant 1.
- `checkedAt`: UTC RFC 3339 timestamp.
- `overallStatus`: `ok`, `degraded`, `unavailable` or `unknown`.
- `subsystems`: up to five entries, each with a fixed `id` (`browser`, `update`, `plugin_runtime`, `plugin_storage`, `network`) and `status` from the same status set.

Each subsystem ID appears at most once. No free-form message, stack trace, URL, origin, tab title, browsing history, cookie, download name, filesystem path, profile/account identifier, precise network endpoint or private-session information is returned. The host may omit a subsystem only when it is not applicable; it must not fabricate a status. A plugin must not infer a detailed cause from a coarse status.

The health summary is informational and read-only. It does not authorize repair, settings changes, permission changes or package operations. Those remain host-owned and require separate explicit user confirmation.

## 15. Protocol response and panel action decisions

Every successful response has a method-specific result shape defined in `schemas/plugin-protocol.schema.json`. A pending request table binds response ID to its originating method and authenticated session; the broker rejects a result shape that does not match that method.

The v1 panel is display-only. Its `actions` array MUST be empty. Action buttons are deferred until a future protocol version defines action registration, host-to-plugin action events, lifecycle and cancellation semantics. This avoids presenting controls that have no defined callback path.


## 16. Host-generated diagnostics report capability

The draft host API includes the explicit default-deny `diagnostics.report.present` capability and `diagnostics.report.present` request. It is a narrow request to show a host-generated native report; it does not grant a plugin access to the report data. The request is foreground-only and requires a user-initiated launch. See `DIAGNOSTICS_REPORT_SPECIFICATION.md` for exact data allowlists, privacy exclusions, copy/export rules and tests.
