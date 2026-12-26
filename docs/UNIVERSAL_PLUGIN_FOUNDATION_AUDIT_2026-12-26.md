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


## Verified execution evidence — 26 December 2026

- CI workflow run **52024886690** completed successfully against exact source commit `ab959460b830e5e7c1f451158f35c0b8642567a3`.
- The complete Goal 1 verification suite reported **71 tests, 71 passed, 0 failed**.
- Independent Python Draft 2020-12 semantic checks and Ajv conformance checks passed; deterministic hostile ZIP corpus and Commons Compress structural checks passed; package and streaming boundary checks passed.
- The Universal Diagnostics generator smoke passed: create → validate → package → inspect → compatibility report, with byte-for-byte reproducibility across two separate output directories.
- Diagnostics package SHA-256: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`.
- Manifest SHA-256: `9e680808b670add3182d99c1f8f85158b89460de5e4e1a56e5d94426eafd6767`.
- Payload inventory SHA-256: `1888b966fec584dcf1b147a3397026ff42153b39372044f536ce08c067991545`.
- Artifact signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`; publisher trust is `NOT_EVALUATED`; host test is `BLOCKED`; host-installable is `false`.
- After that successful run, a new focused regression test was added to generate the independent non-Diagnostics Foundation Demo through the universal template. This is the latest unverified change and requires the next CI run before it can be counted as passing.

## Updated immediate sequence

1. Verify the newly added non-Diagnostics template-generation test in CI.
2. Extend conformance checks for lifecycle/session and permission-denial/revocation using local SDK adapters only, without describing them as host tests.
3. Define and test a versioned, structured Diagnostics report request/result contract and redaction boundaries for host mediation; do not add GitHub credentials or network access to the plugin.
4. Reconcile Device 1's accepted host interface before attempting real host install/runtime integration.

## Verified lifecycle and capability conformance expansion — 26 December 2026

- Added three SDK-local adapter tests in `packages/sdk/test/sdk.test.js`:
  - duplicate `lifecycle.start` cannot replace an active session's grant set;
  - revoking one capability rejects its in-flight and subsequent requests without disabling unrelated grants;
  - client disposal is idempotent and removes the transport subscription.
- The test harness now exposes its local subscriber count solely to verify disposal cleanup.
- Exact source commit: `d072ddc5cc0b85e26e42a6ce1d28df0823557351`.
- GitHub Actions run **52025316063** (run #111) completed successfully.
- Complete Goal 1 verification suite: **75 tests, 75 passed, 0 failed**.
- Python Draft 2020-12 and independent Ajv conformance, hostile ZIP structural checks, deferred package/streaming checks, SDK typecheck, starter/package/Diagnostics smoke checks all completed successfully.
- These are local SDK-adapter and CI checks only. They do not establish Device 1 host lifecycle execution, host permission enforcement, installation, signing or trust.
- PR #4 remains open, draft and unmerged.

## Updated next sequence

1. ~~Verify the newly added non-Diagnostics template-generation test in CI.~~ **Complete:** run #110 succeeded before the lifecycle expansion.
2. ~~Extend local SDK conformance checks for lifecycle/session and permission denial/revocation.~~ **Complete:** run #111 passed 75/75.
3. Define and test the versioned structured Diagnostics report contract and host-side redaction boundaries, without adding report contents, credentials or network authority to the plugin.
4. Reconcile Device 1's accepted host interface before attempting real host install/runtime integration.

