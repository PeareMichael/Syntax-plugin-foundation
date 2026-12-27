# SYNTAX Shared Contract Fixtures

**Fixture set:** `syntax.plugin-contract/0.2.0-draft`  
**Authority:** Browser repository.  
**Consumers:** Browser schema/host tests and independently maintained plugin contract tests.

These fixtures are language-neutral JSON test vectors. They are not installable packages and contain no executable plugin code or signing keys. Both repositories should consume the same pinned fixture commit or an immutable versioned export; do not copy and silently edit separate fixture sets.

## Layout and expected use

- `manifest.valid-minimal.json`: schema-valid minimal draft manifest. It is not a trusted/signed package.
- `manifest.invalid-unknown-field.json`: must fail strict schema validation.
- `protocol.request-panel.json`: valid protocol request shape; capability and session authorization are tested separately.
- `protocol.error-permission-denied.json`: stable permission error response.
- `package.rejection-cases.json`: normative hostile archive and inventory test case identifiers.

Test runners must distinguish schema validation, semantic validation, cryptographic trust, archive parsing, broker authorization and physical runtime tests. Passing a JSON fixture test does not prove ZIP parser safety, signature verification, sandbox isolation or Android behaviour.

## Required assertions

1. Valid manifest passes JSON Schema and semantic checks.
2. Unknown fields, unknown capability IDs/versions, duplicate capability IDs, duplicate/colliding paths, unsupported runtime and invalid API ranges fail closed.
3. Package payload inventory is exact; undeclared, missing, duplicate and tampered entries reject.
4. Hostile archive cases reject before execution and do not alter installed package/data.
5. Protocol messages reject malformed, oversized, duplicate-ID, unknown-method, cross-session and late-response cases.
6. Permission denial/revocation blocks broker operations immediately.
7. Plugin failure, timeout and resource exhaustion do not crash the browser or another plugin.
8. Both repositories report fixture-set version, fixture commit SHA, contract version and test result.

Fixture changes are contract changes: review compatibility impact, update version/changelog, add regression cases and cross-review both repositories.


Additional protocol and semantic vectors:
- `protocol.request-storage-put.json` — valid storage write request shape.
- `protocol.response-health-summary.json` — fixed privacy-filtered health summary response.
- `protocol.event-lifecycle-start-diagnostics.json` — host lifecycle start carrying the granted diagnostics-report capability.
- `protocol.event-permission-changed-diagnostics.json` — host grant/revocation event for the diagnostics-report capability.
- `manifest.invalid-duplicate-capability-id.json` — structurally valid but semantically invalid duplicate capability ID.
- `manifest.invalid-api-range.json` — structurally valid but semantically invalid reversed API range.
- `manifest.invalid-entry-not-in-inventory.json` — structurally valid but semantically invalid entry/inventory mismatch.
- `publisher-statement.invalid-non-utc.json` — invalid UTC timestamp shape.
- `package.rejection-cases.json` — 44 named archive rejection vectors; binary cases are generated transiently during CI and hash-compared; no persistent archive corpus is committed.

The protocol schema also defines method-specific success result shapes, strict storage key/value structures and the fixed health-summary result. In v1 panel actions must be empty and data-schema migration is unsupported.


Machine-readable index: `fixture-set.json`. It enumerates schema files, positive/negative fixtures, the 44-case hostile ZIP rejection index and the transiently generated CI binary vectors (not committed).


Draft 0.2.0 adds:
- `protocol.request-diagnostics-report.json` — user-initiated host-generated diagnostics report request; no report data is returned to the plugin.
- `protocol.response-diagnostics-report.json` — response contains only an opaque report ID and presentation status.

The diagnostics report field allowlist, privacy exclusions and host-owned Copy/Export controls are defined in `docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md`.


- `jcs-cross-language-vector.json` — RFC 8785 canonicalization vector shared by the Python and Node validation runners. It covers Unicode, control characters, nested key ordering and numeric edge values.


RFC 8785 conformance vectors:
- `jcs-reference-vectors.json` imports six input/output pairs verbatim from the cyberphone/json-canonicalization reference repository at commit `32a48195b9b20fe67b1795e39e4509f14d860b45` (RFC 8785 Appendix I development portal reference implementation).
- `jcs-number-serialization-vectors.json` contains the 26 finite/non-finite Appendix B number samples; NaN and Infinity are expected to be rejected.
- The reference suite's 100-million-number compressed dataset is over 3 GB and is intentionally not downloaded or included; the curated Appendix B edge values are used instead.


## Current Goal -1 consolidation note — 25 December 2026

The plugin contract remains `0.2.0-draft` and pending owner acceptance. The contract and validation assets are kept in the SYNTAX monorepo; independently packaged plugins do not require a separate repository. See [Goal -1 plugin contract audit](../GOAL_MINUS_1_PLUGIN_CONTRACT_AUDIT_2026-12-25.md) for identified schema, package-profile and test-harness inconsistencies that must be corrected before contract acceptance.


The positive fixture index now includes both diagnostics lifecycle events. The Python validator checks that the capability catalogue IDs match the protocol's lifecycle grant and permission-change allowlists exactly; the Ajv validator independently checks the event fixture schemas.


The hostile ZIP rejection index contains 44 deterministic cases. The strict v1 subset rejects explicit directory entries and the data-descriptor flag; only regular files with local-header CRC/sizes matching the central directory are accepted. The structural probe verifies that generated cases match the pinned fixture index and that local entry records cover the archive contiguously from byte zero to the central directory.


### Phase 1 candidate negative-fixture restoration

The 0.2.0-draft candidate-preparation branch restores the negative manifest coverage omitted during the 0.1.0 → 0.2.0 fixture transition:
- `manifest.invalid-runtime-pair.json` — schema-negative unsupported runtime pair.
- `manifest.invalid-path-trailing-slash.json`, `manifest.invalid-path-trailing-dot.json`, `manifest.invalid-path-reserved-device-name.json`, and `manifest.invalid-path-case-collision.json` — semantic path rejection.
- `manifest.invalid-host-api-incompatible.json` and `manifest.invalid-host-api-maximum-exclusive.json` — semantic host API range rejection against candidate Host API 1.1.0.
- `manifest.invalid-unknown-capability.json` and `manifest.invalid-unsupported-capability-version.json` — semantic capability rejection.

The host API fixtures are candidate-specific: the incompatible minimum is 1.2.0, and the exclusive maximum is exactly 1.1.0. Each vector must be schema-valid where semantic rejection is intended. This is draft candidate preparation only; the immutable contract snapshot and production pins are unchanged.
