# Device 2 — Plugin Management Completion Handoff

**Status:** Ready for independent implementation  
**Workstream:** SYNTAX plugin-side management, SDK and package tooling  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Working branch:** `work/device-2-plugin-management-completion`  
**Immutable contract snapshot:** `contract/0.2.0-draft-snapshot` at `1f9d3233befd44851fcf4e8e934891b8f6a022ea`

## 1. Mission

Complete the **Device 2 / plugin-side portion** of SYNTAX plugin management so that plugin authors can build, validate, package and test contract-conformant plugins, with clear compatibility evidence for the SYNTAX host.

This is a parallel workstream. Device 1 continues its installer/UI milestone and host-side security/runtime work in `PeareMichael/Syntax`. Device 2 must not modify Device 1 branches, pull requests, or host production code.

The goal is to deliver a tested plugin-side implementation and a clean handoff for later compatibility integration—not to claim that the whole Android plugin system is production-ready.

## 2. Authority and pinned compatibility baseline

- Host authority repository: `PeareMichael/Syntax`.
- Canonical host contract source commit: `293baa3555d3292b93427fbc203b01d3415c805f`.
- Contract: `syntax.plugin-host 0.2.0-draft`.
- Protocol: `syntax.plugin/1`.
- Package format: `syntax-plugin-zip/1`.
- Manifest schema: JSON Schema Draft 2020-12, v1.
- Host API: `1.1.0` (draft).
- Capability catalogue: `1.1.0-draft`.
- Fixture set: `syntax.plugin-contract 0.2.0-draft`.
- Device 2 immutable snapshot commit: `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.

The contract snapshot branch is immutable. Do all implementation work on `work/device-2-plugin-management-completion`. Do not edit copied `contracts/`, `schemas/`, `docs/contracts/`, fixtures or pinned validation tools in place. If a contract defect is discovered, document a minimal proposed change for Device 1 to review upstream; do not silently fork the contract.

**Production compatibility remains on host contract 0.1.0 / API 1.0.0 until the owner explicitly accepts a migration.** Device 2's 0.2.0-draft work is not that acceptance.

## 3. Responsibility split — avoid conflicts

### Device 2 owns

1. Plugin-side SDK / developer-facing contract consumption.
2. Typed or otherwise well-defined plugin API wrappers that faithfully reflect the pinned protocol and capability catalogue.
3. Minimal example plugins demonstrating supported, denied and invalid capability requests.
4. Package authoring and deterministic ZIP packaging tooling.
5. Manifest construction and local validation against the pinned schema and semantic rules.
6. Developer-facing package inspection/diagnostic output.
7. Positive, negative, malformed-input and compatibility conformance tests.
8. Reproducible build/test instructions and compatibility evidence.

### Device 1 / host repository owns

1. Browser host and host UI, including the two locked approved layouts.
2. Host permissions, user consent, publisher trust and key enrolment/revocation.
3. ZIP admission and extraction enforcement in the Android host.
4. Installer/updater lifecycle, package persistence and runtime revalidation.
5. Plugin runtime isolation/sandbox, broker, storage boundary and host API dispatch.
6. Android integration and final host acceptance.

Device 2 may provide test vectors, sample packages and interface feedback for host components. It must not implement a competing browser host, Android runtime, permission authority or trust store in this repository.

## 4. Implementation sequence

Proceed autonomously in dependency order; make routine implementation choices without asking the owner.

### A. Audit and plan
- Inventory the current repository and identify existing SDK, examples, package scripts, tests and gaps.
- Record a short component checklist with current status and dependencies.
- Preserve existing working functionality; avoid broad rewrites.

### B. SDK and API conformance
- Implement the smallest complete plugin-side SDK surface supported by the pinned contract.
- Keep host-provided capabilities distinct from plugin-requested capabilities.
- Make unavailable APIs fail closed with stable, documented errors.
- Do not provide a website JavaScript integration or a way for ordinary web pages to obtain plugin APIs.
- Do not imply that an SDK wrapper itself grants permissions.

### C. Examples and authoring
- Add small, readable example plugins for permitted use, missing capability, unknown capability and invalid manifest cases.
- Keep examples inert and demonstrative; no network, filesystem, credential or device access unless explicitly part of the contract and safely mocked.
- Provide a reproducible package command and package inspection command.

### D. Package tooling
- Produce deterministic package archives where feasible (stable entry order, normalized metadata and reproducible output).
- Validate identifiers, versions, entry points, capability requests, paths, file inventory, sizes, hashes and required manifest fields.
- Reject traversal, absolute paths, duplicate paths, malformed encodings, unsupported entries, symlinks and resource-limit violations.
- Never execute plugin code during packaging or validation.
- Keep the ZIP reference corpus and the package authoring tool separate: reference validators are not automatically production security enforcement.

### E. Test and compatibility gate
- Run the pinned Python semantic validator, independent Ajv validator, RFC 8785/JCS vectors and hostile ZIP corpus checks.
- Add SDK/API unit tests, package determinism tests, manifest/schema tests, negative/security tests and example-plugin conformance tests.
- Test cross-platform determinism where the repository's CI can support it.
- Compare generated package metadata against the exact pinned schema and fixtures.
- Record exact commit SHA, dependency versions, commands, test totals, CI run URLs and known limitations.

### F. Handoff
- Update this document with completed items and exact evidence.
- Provide a concise Device 1 integration note: public API surface, package outputs, compatibility assumptions, test fixtures and any host-side gaps.
- Leave work on this branch and submit a draft PR only if the repository supports it cleanly. Do not merge it.

## 5. Security and approval boundaries

- Treat plugin source, manifests, archives, metadata and outputs as untrusted.
- Default-deny unknown capabilities and invalid or absent grants.
- Do not create or store production publisher private keys.
- Do not sign, publish, distribute or claim trusted status for packages.
- Do not change the host's production contract baseline.
- Do not alter Device 1's PR #19 or PR #20, or its experimental host runtime branch.
- No APK build/assembly, signing, emulator/device testing, installation, merge, release, publication or deployment is authorised by this handoff.
- Never claim production sandboxing, cryptographic trust, Android enforcement or end-to-end runtime acceptance from SDK/reference tests alone.

## 6. Device 1 parallel work — coordination snapshot

At handoff creation, Device 1 is continuing independently in `PeareMichael/Syntax`:

- PR #19 installer/UI work: branch `fix/installer-retained-state-lifecycle`; verified head at handoff `2cc32f25a5a29110fa36a311f963846854227901`.
- PR #20 contract reconciliation: branch `device-1/plugin-contract-reconciliation-2026-12-26`; head `5ef25e1e18a6ead6b0c655224e769b55f52dd94b`.
- Experimental host runtime isolation branch: `work/syntax-android-plugin-runtime-isolation-v0.1`; security-hardening test checkpoint `719b7a63dee753a28fc62eedc24fbc1372286c9a`.

These are coordination references only, not instructions to check out, alter or integrate those branches. Re-read live GitHub state before relying on any of these heads.

## 7. Definition of done

- [ ] SDK surface is complete for the pinned draft contract and documented.
- [ ] Example plugins cover success, denied/missing capability and malformed requests.
- [ ] Deterministic package authoring and inspection tools are available.
- [ ] Schema and semantic validation reject invalid packages before output is treated as conformant.
- [ ] Positive and negative tests cover manifest, archive, inventory, path and capability cases.
- [ ] Pinned Python, Ajv, JCS and hostile ZIP reference checks pass.
- [ ] CI runs the complete Device 2 test suite on this working branch.
- [ ] Documentation includes reproducible commands, exact evidence and limitations.
- [ ] Device 1 receives a concise integration handoff with exact branch/commit and no implicit migration or merge.
- [ ] No immutable snapshot files or Device 1 branches/PRs were modified.

## 8. First action

Start with the repository audit and a gap checklist, then proceed through sections 4A–4F. Continue independently through all safe, dependency-ready tasks. If a task requires a host-side decision or owner approval, record the blocker and keep progressing on independent Device 2 work.

## 9. Development controls

Use the two DEVELOPMENT controls as the standard entry points for this workstream:

### DEVELOPMENT — normal autonomous execution
Recover the latest GitHub state for this repository and branch, read this handoff and the pinned contract, choose the highest-priority dependency-ready task, implement it, run relevant tests, document evidence and verify the committed result. Preserve the Device 1 / Device 2 boundary and all approval restrictions.

### SPEED DEVELOPMENT — accelerated autonomous execution
Perform the same recovery and governance checks, then work through all safe, authorised, dependency-ready Device 2 tasks in sequence. Batch independent tasks, run the complete available test suite, repair failures, update the checklist and evidence, and continue around blockers until no safe task remains. Do not stop for routine technical or sequencing questions.

Both controls must:
- Work only on `work/device-2-plugin-management-completion` (or a clearly documented follow-up branch created from its verified head).
- Re-read this handoff and current GitHub state before each substantial work session.
- Never edit the immutable snapshot branch or Device 1 branches/PRs.
- Never treat either control as approval for production migration, package signing, publisher enrolment, APK build, merge, release, publication, deployment or device installation.
- Leave a verified summary of completed work, test evidence, blockers and exact next action.

## 10. Active Device 2 milestone — Universal Diagnostics candidate

The currently authorised focused deliverable is tracked separately on `device-2/diagnostics-test-prep` and its draft PR:
https://github.com/PeareMichael/Syntax-plugin-foundation/pull/1

The candidate source and manifest are under `plugins/universal-diagnostics/`; its requested capability is only `diagnostics.report.present` v1. Its progress record is `docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_PROGRESS.md`, and the compatibility matrix records the current checkpoint.

At the latest recorded checkpoint (`7e452c004c7d8db23fcb14c99b60ce6625ea9dc4)):
- Plugin source, placeholder manifest, README and nine simulated/local tests have been added.
- Node syntax and preliminary manifest schema-shape checks passed.
- Nine focused simulated/local candidate tests passed (9/9) using the exact committed plugin source, test file and fetched SDK implementation in an isolated workspace. Draft 2020-12 manifest schema and local capability/API-range/inventory checks also passed. `npm run verify:goal1` and deterministic test-only packaging remain pending; the local environment lacks `rfc8785==0.1.4`, and no CI pass is claimed.
- Device 1 host runtime, bridge, admission/trust and real install/lifecycle acceptance remain blocked.
- Keep the task PR in draft and do not merge. No signing, publisher enrolment, device installation, release, publication or deployment is authorised.

This task branch is an explicitly authorised implementation workstream beneath this overall handoff. Continue it without changing the immutable contract snapshot or Device 1 branches.


## 11. Live status supersession — 26 December 2026

The historical Universal Diagnostics checkpoint in §10 is retained as a record of the earlier state. Its pending-verification statements are superseded by the current live evidence and branch separation recorded in [Device 2 Plugin Management live status](DEVICE_2_PLUGIN_MANAGEMENT_STATUS_2026-12-26.md). That status record distinguishes the diagnostics CI run (68 passed) from the separate SDK regression CI run (71 passed), records the corrected draft PR #1 description, and documents that this handoff branch itself still contains no runnable SDK/package test project. Do not infer that either other branch's CI was run on this branch. Host integration remains blocked pending Device 1's accepted compatible production API and controlled test-install evidence.
