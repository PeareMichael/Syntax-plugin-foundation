# SYNTAX Device 1 ↔ Device 2 Contract Reconciliation Matrix

**Date:** 27 December 2026  
**Status:** Evidence-backed comparison for Phase 1 review; no production contract migration accepted  
**Authority:** SYNTAX PMS Master Plan and Source of Truth, Device 1 branch `milestone/device-1-host-autonomous-remaining-work-2026-12-26`, plan commit `2201116c7d39984f50c73fb5fcf5e6bb1b815098`  
**Device 2 branch:** `device-2/universal-plugin-foundation-2026-12-26`  
**Purpose:** Give Device 1 and the owner a precise delta inventory before selecting one compatible production contract.

## 1. Executive result

The current Device 1 host baseline and Device 2 candidate are **not interchangeable**. They share several major identifiers (protocol major 1, package format major 1, manifest schema version 1), but have meaningful semantic and compatibility differences.

- Device 1 current descriptor: `syntax.plugin-host 0.1.0-draft`, Host API `1.0.0`, capability catalogue `1.0.0-draft`, fixture set `0.1.0-draft`.
- Device 2 candidate: `syntax.plugin-host 0.2.0-draft`, Host API `1.1.0`, capability catalogue `1.1.0-draft`, fixture set `0.2.0-draft`.
- Device 1 PR #20 contains a contract reconciliation proposal and a package/manifest delta addendum. That PR is draft and does not constitute owner acceptance or production migration.
- This matrix is a comparison only. It does not change either repository's contract, schemas, fixtures, validators or implementation.

## 2. Exact source pins and blob identities

| Artifact | Device 1 host baseline | Device 2 candidate |
|---|---|---|
| Repository/ref | `PeareMichael/Syntax` / `milestone/device-1-host-autonomous-remaining-work-2026-12-26` | `PeareMichael/Syntax-plugin-foundation` / `device-2/universal-plugin-foundation-2026-12-26` |
| Host source/contract pin | Current host milestone branch | `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` |
| Descriptor | `0.1.0-draft`; blob `7bd84c02b187a9d630e8c868b68c4be8d67f4e85` | `0.2.0-draft`; blob `c51570073d5c203ca487093b20516d99e6742e97` |
| Capability catalogue | `1.0.0-draft`; blob `801743cb9babc85a8eec833cae999f2653a77db6` | `1.1.0-draft`; blob `e19afc4901904523f428f039ab697fdc62e4c095` |
| Manifest schema | blob `4be4bcb9272d2075a752eaebd40ebccddaac428e` | blob `b840bf6d00a87a78e21b5163f8fd1096f1254233` |
| Package specification | blob `4981dbd19a8843ad4f44fc05f0da230c112d0785` | blob `b303e15d68973fdad138a969632daa814d510599` |
| Protocol specification | blob `0d78adc7923827e0ce3002c09487d01af06aeafd` | blob `02acb2a7c0588854c23c7da0c797ce40e0941f8b` |
| Diagnostics report schema | Not present in this baseline | Device 2 draft blob `88673b2d2ea34ca598b5c73837d7874bb7d58350` |

The Device 2 immutable candidate source is `293baa3555d3292b93427fbc203b01d3415c805f`; fixture-set blob `6cd090451842b570551f11acedbfa0e1605712de`. Device 2 has not changed this pin.

## 3. Normative differences requiring a decision

### 3.1 Contract and capability versions

| Surface | Device 1 | Device 2 | Impact |
|---|---|---|---|
| Host contract | 0.1.0-draft | 0.2.0-draft | Different draft contract version |
| Host API | 1.0.0 | 1.1.0 | Device 2 declares a newer API surface |
| Capability catalogue | 1.0.0-draft | 1.1.0-draft | Device 2 adds a capability |
| Fixture set | 0.1.0-draft | 0.2.0-draft | Fixture/semantic conformance sets differ |
| Protocol identifier | syntax.plugin/1 | syntax.plugin/1 | Same major identifier does not prove method parity |
| Package identifier | syntax-plugin-zip/1 | syntax-plugin-zip/1 | Same format label does not prove identical acceptance profile |

### 3.2 Diagnostics request and capability

Device 1's protocol method table contains:
- `ui.panel.present`
- `storage.get`, `storage.put`, `storage.delete`
- `health.summary.read`

Device 2 adds:
- Capability `diagnostics.report.present` v1, default grant false.
- Method `diagnostics.report.present`, accepting exactly `detailLevel: "overview" | "detailed"`.

The Device 2 draft requires a foreground, user-initiated plugin launch, at most one report request per explicit launch, dispatch-time capability checking and revocation enforcement. The host generates and renders its own native privacy-filtered report. The plugin receives only an opaque `reportId` and `presentation: "accepted"`; report data is never returned to plugin code.

Device 2 also defines a separate Diagnostics Report v1 schema and a host-only publisher interface. Both are draft proposals pending Device 1 and owner review. The publisher is not a plugin capability; no plugin-held GitHub credentials or direct network/publication authority are introduced.

**Decision required:** accept, revise or defer the Diagnostics capability/method, its consent and foreground semantics, report schema/privacy policy and host-owned rendering contract.

### 3.3 Manifest inventory bound

The manifest schema remains Draft 2020-12 and schema version 1, but the payload inventory upper bound changes:

- Device 1: `files.maxItems = 200`.
- Device 2: `files.maxItems = 61`.

This is a compatibility restriction for packages declaring more than 61 payload files. It is not an additive-only schema change.

### 3.4 ZIP/package acceptance profile

| Rule | Device 1 0.1.0-draft | Device 2 0.2.0-draft | Compatibility effect |
|---|---|---|---|
| Explicit directory entries | Optional; safe, non-colliding markers ignored | Forbidden | Existing archives with directory entries are rejected by Device 2 profile |
| Payload file count | 200 | 61 max (64 total ZIP entries including three required metadata files) | Lower maximum |
| Total expanded payload | 50 MiB | 25 MiB | Lower maximum |
| Data descriptors | Allowed if local/central metadata and streamed CRC/size agree | Forbidden; flag must be clear and local-header CRC/size must match central directory | Stricter rejection |
| Compressed package | 25 MiB | 25 MiB | Same |
| Individual expanded file | 5 MiB | 5 MiB | Same |
| Expansion ratio | 100:1 | 100:1 | Same |
| Manifest | 64 KiB | 64 KiB | Same |
| Publisher statement | 16 KiB | 16 KiB | Same |
| Protocol message | 64 KiB | 64 KiB | Same |
| Outstanding requests | 16 | 16 | Same |

The stricter Device 2 profile is represented in its package rejection cases and hostile-archive conformance checks. A host at the Device 1 baseline must not claim Device 2 package-profile conformance solely because both say `syntax-plugin-zip/1`.

### 3.5 Runtime and host authority

Both descriptors still identify `syntax-js-sandbox` as proposed/unverified. Neither draft descriptor proves a production Android runtime, isolation, termination or resource enforcement. Device 2 SDK/fake-transport tests do not establish host capability enforcement, package trust, installation or lifecycle execution.

## 4. Evidence boundaries and current implementation state

- Device 2 exact source/test head: `1661af0de574235a757463f89d5e76b34f7ff16d`; CI [52031339059](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031339059) passed 97 tests. This is Device 2 contract, schema, SDK/plugin-local, package-tool and simulated-adapter evidence.
- Device 2 Diagnostics test package digest: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`; signature status `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, `hostInstallable=false`.
- Device 1 PMS metadata integration PR #22 and strict package preflight PR #23 are draft host-side work. Package preflight is not a complete install/admission transaction; a signature verification result is not user consent or installation permission. Instrumentation-source compilation is not executed instrumentation testing.
- Device 1 PR #20 is a draft contract reconciliation proposal; no production migration or common accepted contract pin is recorded.

## 5. Decisions and sequence required to close Phase 1

1. **Owner acceptance:** choose whether to retain Device 1's 0.1.0/API 1.0.0 baseline, accept the Device 2 0.2.0/API 1.1.0 candidate, or approve a separately documented reconciled version. Do not infer acceptance from an open PR or CI result.
2. **Package compatibility:** explicitly decide the payload-count, expanded-size, directory-entry and data-descriptor policy. If adopting the stricter profile, document migration/rejection impact for packages built to the older profile.
3. **Diagnostics contract:** review the new capability/method, foreground/user-action policy, one-request-per-launch limit, host-generated report fields, privacy exclusions, response shape and failure semantics.
4. **Host interfaces:** Device 1 must specify its actual runtime entrypoint, transport/bridge, session/correlation/deadline behavior, capability enforcement/revocation, report presentation/storage and executable host-test route. Device 2 must not invent these.
5. **Immutable pin:** after acceptance, Device 1 publishes the authoritative descriptor/schema/fixture commit; Device 2 consumes that exact pin. Both sides record matching blob hashes and run cross-repository conformance checks.
6. **Implementation and evidence:** only after the common pin and actual interfaces are accepted should contract-dependent host adapters and real integration tests begin.

## 6. Current status

**Phase 1 — contract reconciliation: BLOCKED / owner decision pending.**  
**Device 2 independent foundation work: may continue.**  
**Device 1 real host integration: separate workstream; not proven complete.**  
**Overall end-to-end PMS milestone: NOT COMPLETE.**

No contract snapshot, production host API, trust root, credentials or signing material was changed by this matrix. No APK build/install, signing, trust enrolment, merge, external publication, deployment or release was performed or authorised.
