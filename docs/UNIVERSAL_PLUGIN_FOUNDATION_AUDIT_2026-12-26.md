# Universal Plugin Foundation — implementation audit and next slice

**Date:** 26 December 2026  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Working branch:** `device-2/universal-plugin-foundation-2026-12-26`  
**Audit basis:** live GitHub read-back of the Device 2 SDK baseline, CLI, starter templates, Diagnostics candidate, manifest validator, package tooling, closeout and Device 1 contract/runtime records.

## Executive finding

Device 2 already has a substantial reusable foundation: a typed SDK, manifest and package validation, deterministic test-only packaging/inspection, a CLI, a minimal starter and a separate Foundation Demo. Universal Diagnostics also already uses the shared SDK and has a useful, narrowly scoped local candidate.

The gap is not that the work must be restarted. The gap is that the Diagnostics candidate is maintained as a separately authored manifest/project and the current CLI cannot generate a plugin with caller-supplied entry source and an arbitrary contract-catalogue capability set. Therefore the repository does not yet demonstrate that Diagnostics is generated from the same canonical starter foundation that future plugins will use.

## Live implementation audit

| Area | Existing evidence | Finding |
|---|---|---|
| SDK/API | `packages/sdk/src/index.d.ts`, shared client implementation and SDK regression suite | Reusable SDK surface exists. Transport remains explicitly proposed and is not an accepted host bridge. |
| Universal starter | `templates/minimal/`, `tools/syntax-plugin.mjs` | A minimal starter exists, but the CLI calls it `minimal`; the canonical reusable-template role is not explicit in the authoring interface. |
| Example plugin | `templates/foundation-demo/` | A second, non-Diagnostics example already exercises shared SDK methods. It remains a local/fake-transport demonstration, not a host reference plugin. |
| Manifest generation | `tools/syntax-plugin.mjs` | Common manifest fields and payload inventory are generated, but capability declarations are hard-coded per template. |
| Source reuse | `tools/syntax-plugin.mjs` | The CLI always copies the selected template's own `plugin/main.js`; it cannot scaffold a new plugin around a supplied entry source. |
| Validation | `tools/validate_manifest.py`, pinned Draft 2020-12 schema and capability catalogue | Strong local structural, semantic and exact-payload validation exists. This is not host admission or trust enforcement. |
| Packaging | `tools/package_plugin.py` and package smoke tests | Deterministic test-only ZIP generation and inspection exist. The placeholder signature is explicitly untrusted and non-installable. |
| Universal Diagnostics | `plugins/universal-diagnostics/manifest.json`, `plugin/main.js`, focused tests and smoke script | The plugin is intentionally minimal, uses only `diagnostics.report.present@1`, returns only opaque acknowledgement data and has nine simulated/local tests. Its manifest is separately authored rather than emitted by the shared generator. |
| Evidence | PR #1 and closeout at `fd6046f8bc61c5bd690c96117f9f627fb7547edb`, workflow run 52001716871 | Historical exact-commit CI recorded 68 suite tests and 9 Diagnostics simulated/local tests passing. This is not a current-branch test result and does not prove host behaviour. |
| Device 1 integration | Device 1 PR #20 and contract/runtime reconciliation records | Host contract compatibility, production bootstrap/bridge, trusted admission/consent and executable install/lifecycle test route remain unaccepted or unavailable. Keep real-host acceptance BLOCKED. |

## Selected smallest safe improvement

Make the existing minimal starter the explicit **Universal Plugin Foundation Template** without breaking its existing name or generated output:

1. Add `--template universal` as the canonical name; retain `minimal` as a backward-compatible alias.
2. Add an optional entry-source override so a plugin's own implementation can be scaffolded using the common manifest, metadata, inventory and packaging conventions.
3. Add an optional JSON capability declaration argument. Validate each declaration against the immutable local capability catalogue, including exact ID/version, unique IDs and bounded non-empty reasons. Do not allow unknown capabilities.
4. Change the Diagnostics packaging smoke to generate its project from the universal template, injecting the existing Diagnostics source and its single declared capability. This makes template reuse an executable regression check rather than a documentation claim.
5. Add focused tests for the universal alias, source injection, capability validation and generated-project manifest validation.

This is a Device 2-only tooling improvement. It does not alter the immutable contract snapshot, invent a host API, add a Diagnostics capability, change the plugin's runtime behaviour, or grant any capability.

## Deferred foundation work

- Versioned template release/upgrade metadata and migration tooling.
- Full conformance suite covering lifecycle, capability denial/revocation, messaging/session limits, package, errors and compatibility for every generated plugin.
- Additional generated non-Diagnostics plugin conformance fixture beyond the existing Foundation Demo.
- Structured test-result/report schema and privacy/redaction/publisher interface contracts required by the current handoff.
- Device 1 host adapter and real vertical-slice tests; these remain blocked until the host publishes an accepted compatible contract and executable test path.

## Approval and evidence boundaries

- Preserve all existing branches, commits, SDK work and Diagnostics source.
- Do not edit copied contract schemas, fixtures or validators as contract changes.
- No signing, trust enrolment, credentials, APK build, Android installation, merge, release, publication or deployment.
- Local generator tests and fake-transport tests must remain clearly distinguished from host-verified evidence.
- Do not mark the cross-device end-to-end milestone complete while Device 1 acceptance is blocked.
