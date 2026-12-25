# SYNTAX Plugin Protocol

**Protocol:** `syntax.plugin/1`  
**Status:** Draft companion to `PLUGIN_HOST_CONTRACT.md` version `0.2.0-draft`.

## 1. Transport and framing

The transport is a host-mediated, structured message channel between one plugin runtime session and the native host broker. It is not a network protocol and is never exposed to website JavaScript. The concrete Android transport adapter remains an implementation detail, but it must preserve message ordering, bounded framing, cancellation and session isolation.

Messages are UTF-8 JSON objects. Reject invalid UTF-8, non-object roots, duplicate JSON keys, unknown message types, oversized messages, excessive nesting, invalid identifiers and malformed values. The host must parse into bounded typed structures before dispatch. Prototype-sensitive keys are treated as ordinary data and never merged into privileged objects.

## 2. Common envelope

Every message contains exactly the fields required by its type. Unknown top-level fields are rejected in protocol v1.

Request:
```json
{
  "protocol": "syntax.plugin/1",
  "type": "request",
  "id": "r-000001",
  "method": "ui.panel.present",
  "params": { "title": "Diagnostics", "body": "Checks completed.", "severity": "info", "actions": [] }
}
```

Response:
```json
{
  "protocol": "syntax.plugin/1",
  "type": "response",
  "id": "r-000001",
  "ok": true,
  "result": { "presentation": "accepted" }
}
```

Error response:
```json
{
  "protocol": "syntax.plugin/1",
  "type": "response",
  "id": "r-000001",
  "ok": false,
  "error": { "code": "PERMISSION_DENIED", "message": "The required capability is not granted." }
}
```

Host event:
```json
{
  "protocol": "syntax.plugin/1",
  "type": "event",
  "event": "lifecycle.stop",
  "params": { "reason": "user_disabled" }
}
```

Request IDs are unique within a session, bounded strings and never reused while outstanding. The host rejects duplicate outstanding IDs. A response must match an outstanding request and the same session. Late, unsolicited or cross-session responses are discarded and counted as protocol violations. A plugin cannot choose its own trusted plugin ID, publisher identity, grants or session identity in a message; the host binds these out-of-band to the runtime instance.

## 3. Request methods

The v1 draft allowlist is intentionally small:

| Method | Capability | Purpose |
|---|---|---|
| `ui.panel.present` | `ui.panel.present` v1 | Ask host to display a bounded declarative information panel |
| `storage.get` | `storage.private` v1 | Read own namespaced persisted value |
| `storage.put` | `storage.private` v1 | Write own namespaced persisted value |
| `storage.delete` | `storage.private` v1 | Delete own namespaced persisted value |
| `health.summary.read` | `health.summary.read` v1 | Read the coarse privacy-filtered host health summary |
| `diagnostics.report.present` | `diagnostics.report.present` v1 | Ask the host to display its own privacy-filtered diagnostics report; report data is not returned to the plugin |

A method is unavailable unless the manifest requests its corresponding capability and the user grants it. The broker checks the grant for every request. There is no generic filesystem, network, browser-history, cookie, DOM, arbitrary intent, shell, native-code, or reflection method in v1.

Storage is scoped to the authenticated plugin ID and declared schema version; caller-supplied namespace fields are forbidden. The host validates record size and schema on read and write.

## 4. Lifecycle events

Host-to-plugin events:

- `lifecycle.start`: includes host API version, plugin version, granted capability IDs/versions and a session-scoped opaque context.
- `lifecycle.stop`: includes a bounded reason; plugin must stop timers/tasks and release resources.
- `lifecycle.permission_changed`: reports grant/revocation changes; revoked methods are already blocked before delivery.
- Both `lifecycle.start.grantedCapabilities` and `lifecycle.permission_changed.capabilityId` carry the closed capability ID set, including `diagnostics.report.present` v1. The schema and capability catalogue must remain exactly aligned.
- `lifecycle.host_state_changed`: optional coarse state only; no browsing content.
- `lifecycle.update_pending`: informs the plugin that it is being stopped for staged update; it does not authorise update.

Events are ordered per session. The host may terminate a runtime after the stop deadline. Events are not proof that an operation succeeded; plugin code must use request responses.

## 5. Error model

The error object has exactly `code` and `message`; messages are bounded and must not contain secrets or stack traces. Stable codes:

- `INVALID_MESSAGE`
- `UNSUPPORTED_PROTOCOL`
- `UNKNOWN_METHOD`
- `INVALID_PARAMS`
- `PERMISSION_DENIED`
- `PLUGIN_DISABLED`
- `SESSION_CLOSED`
- `REQUEST_TIMEOUT`
- `RESOURCE_LIMIT`
- `STORAGE_QUOTA_EXCEEDED`
- `SCHEMA_MISMATCH`
- `HOST_UNAVAILABLE`
- `INTERNAL_ERROR`

Clients branch on codes, never message text. Unknown error codes are treated as `INTERNAL_ERROR`. Do not expose internal exception details.

## 6. Declarative panel shape

`ui.panel.present` accepts only:
```json
{
  "title": "Diagnostics",
  "body": "Four checks completed.",
  "severity": "info",
  "actions": []
}
```
Allowed severity values: `info`, `success`, `warning`, `error`. In protocol v1, `actions` MUST be an empty array. Interactive panel actions are deferred until a future protocol defines a callback event and cancellation semantics. No HTML, URL, script, style, arbitrary native view or executable callback is accepted. The host escapes all text and owns rendering, accessibility and dismissal.

## 7. Cancellation, deadlines and limits

Every request is bounded by host-defined message/output limits and a deadline. Lifecycle stop and permission revocation cancel pending requests. The host drops late responses. The initial proposed limits are in `PLUGIN_PACKAGE_SPECIFICATION.md`; actual enforcement must be demonstrated on target devices.

## 8. Compatibility rules

A plugin must negotiate the protocol version declared by its manifest and host API compatibility range. Unsupported major protocol versions reject activation. Minor additive changes are permitted only through explicit schema evolution rules. Unknown methods and fields fail closed. No implicit fallback to an EXTENZA bridge or undocumented host API is permitted.


## 9. Machine-readable envelope schema

The draft JSON Schema for request, success response, error response and lifecycle event envelopes is `../../schemas/plugin-protocol.schema.json`. Method-specific parameters are constrained where defined. Session binding, request/response correlation, deadlines, capability authorization and ordering remain runtime broker checks and cannot be proven by validating one JSON message in isolation.

The schema is a draft and must pass independent Draft 2020-12 validation before it is treated as an executable contract.


## 10. Typed lifecycle payloads

The protocol schema now constrains the required payload fields for each v1 lifecycle event:
- `lifecycle.start`: host API version, plugin version, granted capability IDs/versions and opaque session context.
- `lifecycle.stop`: enumerated stop reason.
- `lifecycle.permission_changed`: capability ID, version and grant state.
- `lifecycle.host_state_changed`: coarse host state only.
- `lifecycle.update_pending`: target plugin version.

The host must still authenticate session binding and lifecycle ordering outside JSON Schema. The schema is at `../../schemas/plugin-protocol.schema.json`; it is a draft contract and requires independent conformance validation.


## 11. Method result contracts and session safety

Successful response result objects are method-specific and constrained by `schemas/plugin-protocol.schema.json`:

- `ui.panel.present`: `{panelId, presentation:"accepted"}`. Panel actions are not supported in v1; `actions` must be empty.
- `storage.get`: either `{found:false}` or `{found:true,value}`.
- `storage.put`: `{stored:true}`.
- `storage.delete`: `{deleted:boolean}`.
- `health.summary.read`: the fixed coarse health-summary object described below.
- `diagnostics.report.present`: `{reportId, presentation:"accepted"}`; the host generates and renders the report, and returns no report data to plugin code.

The host binds every pending request ID to its method and runtime session. A response must match both. The schema validates the union of result shapes; the broker additionally checks the response against the specific pending method. It rejects mismatches, duplicates, late replies and cross-session messages.

### 11.1 Storage v1

Keys are 1–128 ASCII characters matching `^[a-z0-9][a-z0-9._-]*$`. Values are JSON values only, with a 16 KiB UTF-8 serialized per-value ceiling. The per-plugin store is limited to 256 KiB serialized total and 512 keys. Values are limited to 16 nesting levels and 256 immediate members per object/array. Host enforcement measures serialized bytes and nesting while parsing; schema character counts do not replace byte accounting.

The namespace is the authenticated plugin ID. There is no caller-supplied namespace. Put is atomic; quota/validation failure preserves the previous value. Get and delete use the result shapes above. Missing keys return `found:false` or `deleted:false`, not an error.

In protocol v1, `dataSchemaVersion` must remain unchanged across updates. A version change is rejected with `SCHEMA_MISMATCH`. There is no plugin-authored migration callback or `lifecycle.storage_migration` event in v1. A future migration design must specify staged old/new stores, bounded execution, commit/rollback and fixtures before introduction.

### 11.2 Health summary v1

`health.summary.read` takes an empty params object and returns:
```json
{
  "schemaVersion": 1,
  "checkedAt": "2026-12-24T12:00:00Z",
  "overallStatus": "ok",
  "subsystems": [
    {"id": "browser", "status": "ok"},
    {"id": "update", "status": "unknown"},
    {"id": "plugin_runtime", "status": "ok"},
    {"id": "plugin_storage", "status": "ok"},
    {"id": "network", "status": "degraded"}
  ]
}
```
Subsystem IDs are unique and drawn only from `browser`, `update`, `plugin_runtime`, `plugin_storage` and `network`. Status values are `ok`, `degraded`, `unavailable` and `unknown`. No free-form diagnostics, browsing data, URLs, origins, tab titles, cookies, download names, file paths, account identifiers, endpoint addresses, stack traces or private-session information is exposed. The schema shape is defined in the protocol schema; uniqueness and timestamp UTC/format enforcement are semantic checks.

The summary is read-only and cannot trigger repair or change settings, permissions or packages.

## 12. Lifecycle event boundary

Protocol v1 supports `lifecycle.start`, `lifecycle.stop`, `lifecycle.permission_changed`, `lifecycle.host_state_changed` and `lifecycle.update_pending`. The previously described `lifecycle.storage_migration` event is removed from v1 because no safe, complete migration transaction was specified. Data-schema changes are rejected until a later protocol defines migration end-to-end.

The `sessionContext` in `lifecycle.start` is an opaque, non-authorizing correlation nonce only. It is not a bearer token, credential, capability grant or proof of identity. The broker binds identity and grants out-of-band to the runtime session.


## 13. Host-generated Universal Diagnostics report

The additional `diagnostics.report.present` request accepts exactly `{ "detailLevel": "overview" | "detailed" }`. It is a host UI request, not a data-read API. The host generates the report from its own authoritative state, renders it in native SYNTAX UI, and returns only an opaque `reportId` and `presentation:"accepted"`. No diagnostic records, plugin inventory, permission state, update metadata or error data are returned to the plugin runtime.

The request is available only to a plugin that declares and receives the default-deny `diagnostics.report.present` v1 capability. The broker also requires a foreground, user-initiated plugin launch; no background, scheduled or repeated report generation is allowed. The host rate-limits to one report per explicit launch. Capability revocation blocks subsequent requests.

The host report supports:
- **Overview:** overall status, browser/engine status, Android compatibility, update state, plugin runtime state and aggregate plugin/permission/error counts.
- **Detailed:** the overview plus per-plugin install/compatibility state, capability grant states, publisher trust category, bounded update verification status and recent error categories/counters/timestamps.

The report must not contain visited URLs, page content, search queries, tab titles, browsing history, cookies, credentials, download names, filesystem paths, account identifiers, hardware serials, precise network endpoints, raw logs, exception text, stack traces, publisher private material or signing keys. Error details use fixed host-owned codes and bounded counters only. Unknown/unavailable fields are labelled as such, never fabricated.

The report is read-only. It cannot repair, change settings, grant/revoke permissions, install/uninstall plugins or alter update state. Copy and export controls are rendered and executed by the host only after a separate user tap. Export uses the Android system document picker; the plugin cannot choose a path or write a file. The plugin cannot access the copied/exported content, clipboard or report model.

The full field allowlist, consent wording and negative privacy vectors are specified in `DIAGNOSTICS_REPORT_SPECIFICATION.md`. This is a draft contract addition and remains subject to owner acceptance and privacy/security review.
