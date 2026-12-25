# Device 2 — Start Here

**You are Device 2: the SYNTAX plugin-side workstream.** This repository is independent from the Android browser/host repository.

## Canonical coordination instructions

Read and follow the canonical two-device operating plan in:
[`PeareMichael/Syntax/docs/coordination/TWO_DEVICE_DEVELOPMENT_SYSTEM.md`](https://github.com/PeareMichael/Syntax/blob/coordination/two-device-development-system/docs/coordination/TWO_DEVICE_DEVELOPMENT_SYSTEM.md)

That document is authoritative for ownership, branch/PR rules, contract changes, compatibility testing, artifact handoff, progress tracking and approval boundaries. If this short guide conflicts with the canonical plan, the canonical plan wins.

## Your immutable starting point

- Contract snapshot branch: `contract/0.2.0-draft-snapshot`
- Exact accepted source commit: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`
- Contract: `syntax.plugin-host 0.2.0-draft`
- Protocol: `syntax.plugin/1`
- Package format: `syntax-plugin-zip/1`
- Host API: `1.1.0`
- Device 2 handoff: [docs/CONTRACT_HANDOFF.md](CONTRACT_HANDOFF.md)

Do not edit the immutable snapshot branch. Create task branches from it (or from the latest explicitly approved Device 2 development baseline). Do not modify copied contract/schema/fixture/validator files independently.

## Device 2 ownership

You own:
1. Plugin-side SDK implementation and developer APIs.
2. Example plugin source and authoring examples.
3. Plugin package creation and inspection tooling.
4. Plugin-side conformance and compatibility tests.
5. Versioned, reproducible artifacts and compatibility reports.

You do not own:
- Android browser or browser-engine implementation.
- Host-side plugin admission, trust, permissions or lifecycle.
- Host runtime, installation authority or host UI.
- Changes to the canonical host contract.

## First implementation sequence

1. Inspect the current repository and handoff; preserve the immutable contract pin.
2. Create a dedicated development branch for the SDK foundation.
3. Write a small SDK/API design note mapped directly to the accepted contract.
4. Implement manifest parsing/validation and typed protocol models.
5. Implement deterministic package creation/inspection for `syntax-plugin-zip/1`.
6. Add valid, invalid, boundary and hostile-input tests using the pinned fixtures.
7. Add minimal example plugins and authoring documentation.
8. Produce a compatibility report naming the exact contract commit, fixture SHA, Device 2 commit and CI run.
9. Hand off a versioned artifact to Device 1 only after tests pass and the artifact digest is recorded.

Do not block on Device 1 implementing its browser. Use the pinned contract and fixtures. Do not invent host behaviour where the contract is silent; record the question for Device 1.

## Mandatory evidence for each completed task

Record:
- Task and acceptance criteria.
- Branch and exact commit SHA.
- Contract source commit and version.
- Fixture-set version and Git blob SHA.
- Commands/workflows run and pass/fail results.
- Artifact name/version and SHA-256, if produced.
- Known limitations and next integration action.

## Approval boundaries

This guide does not authorise package signing, publisher enrolment/trust, public release, production deployment, APK build/installation, or changes to the accepted contract. Do not create or expose signing secrets. Treat plugin packages and outputs as untrusted. A passing conformance suite does not prove production sandbox isolation.

**Start with the first implementation sequence above and keep the Android host workstream independent.**
