# SYNTAX Plugin Capability Catalogue

**Catalogue version:** `1.1.0-draft`  
**Authority:** SYNTAX browser repository.  
**Status:** Closed draft allowlist for the first plugin contract; not an implemented permission system.

A capability is a versioned permission to invoke one narrow host operation family. A plugin's requested capabilities are declarations, not grants. The host owns consent, persistence, revocation and runtime enforcement. Unknown IDs or versions are rejected. The host must re-check grants on every request.

## 1. Initial allowlist

| Capability ID | Version | Methods | User-facing meaning | Default |
|---|---:|---|---|---|
| `ui.panel.present` | 1 | `ui.panel.present` | Let this plugin show a host-rendered information panel | Not granted |
| `storage.private` | 1 | `storage.get`, `storage.put`, `storage.delete` | Let this plugin save its own data | Not granted |
| `health.summary.read` | 1 | `health.summary.read` | Let this plugin read a coarse privacy-safe browser health summary | Not granted |
| `diagnostics.report.present` | 1 | `diagnostics.report.present` | Let this plugin ask the host to display a detailed privacy-filtered diagnostics report; the report data is not returned to the plugin | Not granted |

No capability is pre-granted in this draft. A product UX may explain low-risk requests, but must not silently grant them. The user can deny or revoke each grant. Revocation takes effect before the next brokered operation.

## 2. Capability request object

Each manifest entry contains exactly:

```json
{
  "id": "ui.panel.present",
  "version": 1,
  "reason": "Show a concise summary of completed diagnostic checks."
}
```

Reason is a plain-text explanation, 1–160 Unicode characters after trimming. Duplicate IDs, unsupported versions, unknown fields, empty reasons and excessive requests are rejected. A plugin cannot request a wildcard, optional unknown capability or capability alias.

## 3. Enforcement requirements

- Grant records are host-owned and keyed by immutable plugin ID + capability ID + version.
- The broker verifies active plugin identity, current session, enabled state and grant on every method call.
- Capability grants never transfer between plugins, publishers, package IDs or restored backups.
- Permission expansion on update requires explicit new consent before activation.
- Revocation blocks the method immediately, cancels pending operations and informs the plugin afterward.
- A denied or unavailable capability produces a structured error; the plugin must not report the dependent feature as passed.
- UI capability grants do not permit overlays, address-bar access, security prompts or arbitrary native UI.
- Storage capability does not expose browser storage, filesystem paths or other plugins' namespaces.
- Health summary exposes only coarse, explicitly enumerated fields; never page content, URL history, cookies, credentials or private-session details.
- Diagnostics report capability triggers a host-generated, read-only native report; the plugin receives only a report handle, not the report model. It is foreground/user-initiated, rate-limited and default-deny. Copy/export remain host-owned user actions.

## 4. Explicitly absent in v1

No general network, filesystem, downloads, tabs, browsing history, cookies, page DOM, clipboard, contacts, location, camera, microphone, notifications, arbitrary Android intents, shell, native code loading, background execution, cross-plugin messaging or automatic repair capability is defined. Any future addition requires a threat review, concrete use case, narrow method design, user-facing consent wording, tests and a separately reviewed catalogue change.

## 5. Health summary field allowlist (draft)

The first version may expose only coarse host-operational fields when available:

- browser application version and declared host API version;
- coarse engine availability/status (not site-specific data);
- plugin runtime availability/status;
- plugin package manager operational status;
- last update-check outcome category and timestamp rounded to a coarse interval;
- storage health category only. No numeric quota, storage values or other plugin's storage metadata is exposed by the v1 health summary.

No exact visited URL, title, search query, page text, account identity, credential, cookie, private session, raw filesystem path or other plugin's data is allowed. Fields unavailable on a device are omitted, not fabricated.

## 6. Change control

Capability IDs are permanent and never repurposed. Breaking semantics require a new capability version; removed capabilities remain reserved and are rejected by new hosts. A catalogue change must update the manifest schema where needed, protocol method table, shared fixtures, security review and plugin compatibility plan. This catalogue is a draft until owner acceptance.


## 7. Machine-readable catalogue schema and method mapping

The authoritative JSON catalogue is `../../contracts/plugin-capabilities.json`; its structural schema is `../../schemas/plugin-capability-catalogue.schema.json`. The protocol schema repeats the closed capability ID set where lifecycle grant events need it. Contract validation must compare the two sources and fail if IDs, versions, methods or default-grant values differ.

The catalogue is still draft. A schema-valid catalogue does not create grants or prove that the host implements any method.


## 8. Universal Diagnostics report capability

The machine-readable catalogue adds `diagnostics.report.present` v1. It is deliberately not a general diagnostics data-read capability. It allows only a foreground, user-initiated plugin session to ask the host to display its own privacy-filtered report. The host returns an opaque report ID and accepted status; no report content is exposed to plugin code. The host renders overview and detailed views, including user-controlled Copy and Android document-picker Export actions. See `DIAGNOSTICS_REPORT_SPECIFICATION.md` for the field allowlist and privacy boundaries.
