# Device 2 SDK/API Design — PF-1 Implementation Boundary

**Status:** Design baseline for PF-1; not a host API amendment.  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` — `syntax.plugin-host 0.2.0-draft`.  
**Fixture-set blob:** `6cd090451842b570551f11acedbfa0e1605712de`.

## 1. Design objective

Provide one small, reusable JavaScript-facing SDK for plugins targeting the pinned `syntax-js-sandbox` runtime, plus developer tooling that can create and validate plugin projects. Keep the plugin runtime API independent of Node.js and Android APIs. Device 2 owns this SDK surface; Device 1 continues to own the concrete host transport, broker, capability grants, lifecycle authority and runtime.

## 2. Language and packaging decision

- Author the public SDK runtime in dependency-free standard JavaScript ES modules and ship a matching TypeScript declaration file (`.d.ts`).
- Target standard ECMAScript features and avoid Node-specific APIs in the runtime SDK.
- Use Node.js 22 only for the local developer CLI and tests; no SDK transpilation step is required.
- Keep SDK runtime code free of Node built-ins, filesystem access, network access, native bindings and ambient browser APIs.
- Keep validation/build dependencies out of plugin runtime packages. The plugin receives only the SDK runtime modules it imports.
- Pin all direct build/test dependencies. Add a committed lockfile before declaring developer-toolchain reproducibility complete.

Rationale: the contract explicitly names `syntax-js-sandbox` version 1, the existing CI already exercises Node 22, and declarations provide a typed authoring surface while keeping the runtime module small and independent of Node.

## 3. Package layout

Initial implementation target:

```text
packages/
  sdk/
    src/
      index.ts
      protocol/
        types.ts
        errors.ts
        client.ts
    test/
  create-plugin/
    src/
  validate-plugin/
    src/
examples/
  minimal-panel/
templates/
  minimal/
tools/
  smoke/
```

Keep the first vertical slice smaller if the implementation does not yet justify separate packages. The public entry point is the only supported import surface in V0.1; internal module paths are not stable API.

## 4. Initial public API

The initial SDK surface is deliberately limited to contract-defined operations:

- `SYNTAX_PROTOCOL_VERSION`: literal `syntax.plugin/1`.
- Typed request, response, error and lifecycle event envelopes.
- `SyntaxPluginClient`: a small client over an injected transport adapter.
- `presentPanel({title, body, severity})`.
- `getHealthSummary()`.
- `getStorage(key)`, `putStorage(key, value)`, `deleteStorage(key)`.
- `presentDiagnosticsReport(detailLevel)`.

Methods are exposed only as capability-aware request helpers. A helper never grants a capability. The host remains authoritative and can reject every call. Diagnostics presentation returns only the contract's opaque report ID and accepted status; the SDK must not expose report contents.

The client generates bounded request IDs, correlates responses to outstanding requests in one local session and maps protocol error codes to typed errors. The exact request-ID format, transport callbacks, cancellation and timeout wiring are Device 2 adapter design details and must be reviewed against Device 1's concrete host transport before integration. The SDK must not claim that local correlation authenticates a host session.

## 5. Transport boundary

Define a minimal injected `PluginTransport` interface so the SDK does not depend on AndroidX, WebView, a particular JS engine provider or Node. The first interface is a Device 2 proposal only. Device 1 must confirm the actual bridge shape before the two implementations are called integrated.

The SDK must:
- Serialize only contract-shaped messages.
- Reject unsupported methods and malformed local arguments before transport.
- Match each response to the originating request and method.
- Reject duplicate outstanding IDs and unknown response IDs.
- Deliver lifecycle events to plugin code without granting authority.
- Stop accepting new requests after stop/revocation notification.
- Avoid logging payload contents, storage values, report data or session context.

The host must independently repeat schema, session, grant, deadline, quota and output checks. SDK checks are usability and correctness measures, never a security boundary.

## 6. Contract mapping

| SDK operation | Protocol method | Capability |
|---|---|---|
| `presentPanel` | `ui.panel.present` | `ui.panel.present` v1 |
| `getStorage` | `storage.get` | `storage.private` v1 |
| `putStorage` | `storage.put` | `storage.private` v1 |
| `deleteStorage` | `storage.delete` | `storage.private` v1 |
| `getHealthSummary` | `health.summary.read` | `health.summary.read` v1 |
| `presentDiagnosticsReport` | `diagnostics.report.present` | `diagnostics.report.present` v1 |

All capabilities are default-deny. The manifest declares requests only. The SDK cannot read or change grants.

## 7. Error handling

Expose stable error codes from the contract:
`INVALID_MESSAGE`, `UNSUPPORTED_PROTOCOL`, `UNKNOWN_METHOD`, `INVALID_PARAMS`, `PERMISSION_DENIED`, `PLUGIN_DISABLED`, `SESSION_CLOSED`, `REQUEST_TIMEOUT`, `RESOURCE_LIMIT`, `STORAGE_QUOTA_EXCEEDED`, `SCHEMA_MISMATCH`, `HOST_UNAVAILABLE`, `INTERNAL_ERROR`.

Errors preserve the stable code and a bounded safe message. The SDK exports `toSafeDiagnostic(error)`, which returns a recognised error code plus a fixed allowlisted message; unknown errors map to `INTERNAL_ERROR`. It never returns stack traces, secrets, storage values, report data or arbitrary host exception text. The current protocol has no general-purpose plugin logging method, so this helper does not send logs or telemetry.

## 8. Manifest and authoring tools

The manifest model follows the pinned schema exactly. Validation loads the copied pinned schema and applies the existing semantic rules; it must not maintain a second hand-edited schema. Validation reports file/field, stable local diagnostic code and correction hint. It distinguishes local structural/semantic validation from host admission and publisher trust.

The starter generator creates only source files and an unsigned local project. It does not create signing keys, publisher trust, signatures, releases or external repositories.

## 9. Explicit non-goals

Not part of PF-1:
- Android host, runtime, broker, installer or permission UI.
- Production package extraction, signature verification or publisher trust.
- Network, filesystem, browser data, DOM, cookies, shell, native code or arbitrary intents.
- Background execution, cross-plugin messaging or automatic repair.
- Marketplace, remote catalogue, auto-update or multi-runtime support.
- Any change to the pinned contract, schemas, fixtures or copied validators.

## 10. Acceptance tests

PF-1 must prove:
1. A developer can create a minimal plugin project from the template.
2. The manifest is validated against the exact pinned schema and semantic rules.
3. Invalid identity, version, entry, capability and unknown fields produce actionable errors.
4. The SDK serializes a valid request for each supported operation and decodes valid success/error responses.
5. Unknown methods, malformed envelopes, unknown response IDs and method/result mismatches are rejected locally.
6. Lifecycle stop/revocation prevents new SDK requests.
7. SDK runtime imports do not require Node.js or Android APIs.
8. Starter smoke flow creates and validates the sample reproducibly.

No host-install claim is made until Device 1 provides and tests the actual host route.


## 11. Lifecycle event delivery immutability

The SDK validates each host lifecycle event before applying its state transition. It then creates a detached, frozen snapshot for plugin listeners. The snapshot copies the validated protocol fields and, for `lifecycle.start`, copies and freezes each granted-capability entry and the containing array. Listener code therefore cannot mutate the host-supplied event object, alter what later listeners observe, or make listener order affect the event contents. A listener that attempts mutation is isolated as a listener error; remaining listeners still receive the same unchanged snapshot.

This is an SDK delivery/correctness guarantee only. It does not authenticate the host, change capability authority, or replace Device 1 validation. The TypeScript declaration marks lifecycle event properties and the parameter record readonly.
