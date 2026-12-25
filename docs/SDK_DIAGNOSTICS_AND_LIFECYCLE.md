# SDK Diagnostics, Error Mapping & Lifecycle Boundary

**Status:** Device 2 SDK helper documentation.  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`; `syntax.plugin-host 0.2.0-draft`.

## 1. Safe diagnostic conversion

The SDK exports:

```js
import { toSafeDiagnostic } from "@syntax/plugin-sdk";

try {
  await client.getStorage("settings");
} catch (error) {
  const diagnostic = toSafeDiagnostic(error);
  // { code: "PERMISSION_DENIED", message: "The required capability is not granted." }
}
```

The helper:
- preserves only a recognised `SyntaxPluginError.code`;
- maps unknown or arbitrary thrown values to `INTERNAL_ERROR`;
- returns a fixed message from the SDK's allowlist;
- never returns the original error message, stack, arbitrary host text, request payload, storage value, report ID or session context.

This is a local presentation/diagnostic helper. It does not write logs, send telemetry or call a host logging API. The current protocol does not define a general-purpose plugin logging method; Device 2 must not invent one.

## 2. Stable error codes

The SDK preserves these protocol v1 codes:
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

Unknown host error codes are mapped to `INTERNAL_ERROR`. Do not display arbitrary error strings in plugin panels or diagnostic output.

## 3. Lifecycle events

The SDK accepts only the pinned protocol event set:
- `lifecycle.start`
- `lifecycle.stop`
- `lifecycle.permission_changed`
- `lifecycle.host_state_changed`
- `lifecycle.update_pending`

It validates the exact event payload shape, rejects unknown/malformed events, tracks local grants, blocks requests outside an active session, rejects pending requests on stop/revocation and supports listener unsubscription.

These checks improve plugin correctness. They are not a security boundary. Device 1's host remains authoritative for lifecycle ordering, session binding, grants, deadlines, resource quotas and privileged operation enforcement.

## 4. TypeScript declaration contract

The public declaration file is checked by a strict TypeScript consumer in CI. This validates the authoring API only; it does not introduce TypeScript into the plugin runtime. Runtime code remains dependency-free JavaScript ES modules with no Node or Android imports.

Run:

```sh
npm run typecheck:sdk
```

The CI workflow installs the pinned TypeScript compiler version before running the full SDK, package, contract and smoke suites.
