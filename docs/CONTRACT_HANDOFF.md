# SYNTAX Plugin Host Contract — Device 2 Handoff

**Owner approval:** received in ChatGPT conversation on 25 December 2026.  
**Acceptance scope:** canonical development handoff for the independent Device 2 workstream only.  
**Not accepted as:** production runtime approval, release approval, publisher trust approval, package installer approval or Android security/device acceptance.

## Immutable source pin

- Authority repository: `PeareMichael/Syntax`
- Source branch at handoff: `goal-minus-0.5/engineering-readiness`
- Exact source commit: `293baa3555d3292b93427fbc203b01d3415c805f`
- Contract ID/version: `syntax.plugin-host 0.2.0-draft`
- Protocol: `syntax.plugin/1`
- Manifest schema: v1 (JSON Schema Draft 2020-12)
- Package format: `syntax-plugin-zip/1`
- Host API: `1.1.0`
- Capability catalogue: `1.1.0-draft`
- Fixture set: `syntax.plugin-contract 0.2.0-draft`
- Host runtime identifier: `syntax-js-sandbox` (proposed/unverified)

All files under `contracts/`, `schemas/`, `docs/contracts/` and the copied validation tools in this repository are copied from that exact source commit. Do not edit these copies in place. Changes must be proposed to the authority repository, validated there, and adopted here only as a new explicit pinned snapshot with compatibility evidence.

## Source verification

The source commit's contract validation run [51708715008](https://github.com/PeareMichael/Syntax/actions/runs/51708715008) was running when the handoff began; its completion must be read back before claiming exact-source validation. Earlier strict-profile validation succeeded in [run 51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893), but it tested an earlier immutable snapshot. Device 2 runs the copied validators independently on this repository's exact snapshot.

## Normative boundaries

1. SYNTAX host repository owns admission, trust, permission grants, runtime, lifecycle, host UI and browser integration.
2. Device 2 owns plugin-side SDK consumption, package tooling, example plugin source, conformance tests and compatibility evidence.
3. Website JavaScript is not a plugin context and receives no plugin API.
4. Plugin code, manifests, packages and outputs are untrusted.
5. The catalogue is default-deny; a requested capability is not a grant.
6. The copied schemas and reference validators are contract/test assets, not production host enforcement.
7. The contract's draft status and all explicit production acceptance gates remain in force.

## Device 2 baseline rules

- This branch is the immutable contract snapshot branch: `contract/0.2.0-draft-snapshot`.
- Do not develop plugin runtime or a browser-side host in this repository.
- Create subsequent work branches from this snapshot and keep the pinned files unchanged.
- Every SDK/package change must pass the local schema, semantic, Ajv, JCS and hostile ZIP reference checks.
- Record the exact host commit, fixture-set version, fixture-set Git blob SHA and CI run for every compatibility claim.
- Do not create signing keys, sign packages, enrol publishers, publish releases or claim trusted plugin status.
- No APK build, installation or deployment is authorised by this handoff.

## Initial Device 2 exit criteria

- [x] Canonical source commit and draft version pinned.
- [x] Contract documents, schemas, machine-readable descriptor/catalogue and fixture set copied.
- [x] Validation scripts and ZIP reference probes copied.
- [x] Exact copied-file parity read-back completed: 45 contract/schema/fixture/tool files match the source Git blob SHA exactly; the sole common-path mismatch is the repository-specific root README.
- [x] Device 2 contract validation workflow passed: [run 51709281182](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51709281182), exact D2 commit `e584975dcbe44e81ef49da8e0a9e309dc39e5f20`; Python semantic checks, independent Ajv, JCS, hostile ZIP generation, Commons Compress structural probe and deferred package/streaming checks all passed.
- [ ] Host repository records owner acceptance and points to the final verified Device 2 branch/commit.
- [x] Paired repository compatibility evidence recorded in the host repository after final read-back.

