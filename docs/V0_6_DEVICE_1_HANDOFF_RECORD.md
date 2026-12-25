# V0.6 Candidate Handoff Record

**Purpose:** Preserve the completed Device 2 local foundation as the exact starting point for Device 1 host integration.
**Status:** CHECKPOINT SAVED; HOST INSTALLATION BLOCKED.

## Immutable checkpoint

- Repository: `PeareMichael/Syntax-plugin-foundation`
- Checkpoint branch: `release/v0.6-candidate`
- Tested source commit: `4918b54dc024c48250e81c5383cb6094b2c3faa4`
- Contract source pin: `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`
- Fixture-set Git blob: `6cd090451842b570551f11acedbfa0e1605712de`
- Generic Foundation Demo test archive SHA-256: `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`
- Final recorded full verification: GitHub Actions run [51717618818](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717618818), source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`; recorded successful completion.
- Local acceptance: strict TypeScript, 59 tests (0 failures), starter/package smoke, deterministic package reproduction, cleanup fault-injection and local handoff verification all recorded PASS.

## Device 1 handoff requirements

Device 1 owns the Android host/runtime and must provide:
1. Accepted plugin entrypoint and runtime bootstrap.
2. Concrete host bridge/transport API and protocol mapping.
3. Capability grant/revocation and lifecycle event mapping.
4. Host-side package admission, trust verification and approved test-install path.
5. Exact host branch/commit, build/runtime identity and test-device configuration.
6. Evidence for install, start, interaction, diagnostics, stop and removal.

Device 2 must adapt to the actual host API after it is supplied; do not invent host interfaces or modify the immutable contract snapshot independently.

## Non-installable status — do not install

The recorded sample package uses a 64-byte all-zero test placeholder, not a cryptographic signature. Publisher trust is NOT EVALUATED and hostInstallable is false. The recorded archive digest is provenance for that test-only artifact, not an installable release.

No production signing key was created/read/used, no publisher was enrolled, and no package was published, installed or executed in the real SYNTAX host.

## Restart procedure

1. Read this record and `docs/DEVICE_2_HOST_HANDOFF.md`.
2. Recheck Device 1's current host branch and evidence; do not rely on stale branch snapshots.
3. Confirm the accepted host API and test-install route.
4. Create a compatibility adapter only against the confirmed API.
5. Obtain required approvals before signing, publisher trust changes, gated APK/device build or installation, release, merge or publication.
6. Run local verification and the real host lifecycle acceptance sequence; record exact commits, package digest and test evidence.

**Completion rule:** Goal 1 remains INCOMPLETE until the actual SYNTAX host accepts a properly trusted package and the full lifecycle test passes.