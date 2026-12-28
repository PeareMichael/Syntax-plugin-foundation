# Device 1 matched Gate B re-audit — 27 December 2026

**Purpose:** Recheck Device 1 for an explicitly accepted compatible Host API 1.1 contract, the Diagnostics host capability/provider/native UI, and actual device lifecycle/revocation evidence. This is a read-only cross-device audit; it does not authorise integration.

## Device 1 repository evidence

- PR #27 is open, draft and unmerged. Its current head is `1e3e5adffa6072162772dd98fc839c2554fc492c` on `device-1/personal-pms-browser-updater-followup-2026-12-27`.
- PR #20 (contract reconciliation) is open, draft and unmerged. Its body still records the production host baseline as `0.1.0-draft` / Host API `1.0.0`; the proposed `0.2.0-draft` / `1.1.0` snapshot is not owner-accepted.
- Exact PR #27 branch read-back of `contracts/host-contract.json`: descriptor `0.1.0-draft`, status `draft`, `hostApi.version=1.0.0`, capability catalogue `1.0.0-draft`. File blob: `7bd84c02b187a9d630e8c868b68c4be8d67f4e85`.
- Exact PR #27 branch read-back of `contracts/plugin-capabilities.json`: catalogue `1.0.0-draft`; it lists `ui.panel.present`, `storage.private`, and `health.summary.read`, but not `diagnostics.report.present`. File blob: `801743cb9babc85a8eec833cae999f2653a77db6`.
- Exact PR #27 branch read-back of `app/src/main/java/com/pearemichael/syntax/plugin/PluginHostHandlerRegistry.java`: registered handlers are `storage.get`, `storage.put`, `storage.delete`, `ui.panel.present`, and `health.summary.read`; there is no Diagnostics report handler/provider mapping. File blob: `f15ae731b177e6d3af0a7b030f00e2239689cd73`.
- Consequently, this branch does not expose the required `diagnostics.report.present@1` host broker/provider method or matching native report presentation path. The native panel presenter and privacy-filtered health summary are not substitutes for the Diagnostics report contract.

## New Device 1 build evidence — not device acceptance

- GitHub Actions run #52184480051 completed successfully on exact source commit `1e3e5adffa6072162772dd98fc839c2554fc492c`.
- Read-back of its only job shows every step succeeded, including JVM tests, signed APK assembly, APK metadata/alignment/signature/digest checks, signed updater-manifest generation/verification, short-lived artifact upload and temporary keystore cleanup.
- Artifact `syntax-personal-use-signed-validation-apk`, ID `18004898943`, was present at audit time; GitHub reports expiry `2026-12-28T22:57:46Z`. Artifact archive digest: `fd697aa2bb416991e98373d463dc659e89b2d750c3fcc239318c8864b8af2831`.
- Reported APK SHA-256: `9049c0c8b7b2026b77c7197d87b5d3f8dfdef0391e8fd23d10688f4cc2f00602`. Existing signing certificate SHA-256: `03:27:C1:6D:DF:E9:4A:05:F8:D9:07:CB:51:52:2E:DB:02:B1:12:EF:B5:48:0C:11:EE:EF:EB:08:17:E4:D3:BC`.
- This is a successful signed validation build and artifact handoff only. It is not evidence that the APK was installed, that the sandbox probe ran, or that any plugin lifecycle/revocation case executed on an Android device.
- The latest Device 1 PR discussion records the device inventory/runtime probe as blocked because the execution environment had no ADB executable or connected-device interface. No later physical-device evidence was found in the current PR record. Do not infer the user's phone is unavailable from this environment limitation.

## Device 2 evidence retained

- Device 2 PR #4 remains open, draft and unmerged. Current PR head before this documentation-only audit: `2efb45b0d29cb6eb4caa59c728002722244dba11`.
- SDK source at the implementation branch read-back contains `MAX_QUEUED_MESSAGES = 64`; the capability/method map still requires `diagnostics.report.present@1`. SDK source blob: `36b9a982d7f534d2d31dc0cc56b936a3b628c6fd`.
- Provenance record pins source/test commit `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`, CI #328 / run `52190239832`, and `159 passed, 0 failed, 0 skipped`. Provenance blob: `d1a7f7b2c0c5cfac246ad1e77b29b376d7144549`.
- Device 2 contract pin remains `syntax.plugin-host 0.2.0-draft` / Host API `1.1.0`, with `ownerAccepted=false` and `productionPinned=false`.
- Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; signature is `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust is `NOT_EVALUATED`, host test is `BLOCKED`, and `hostInstallable=false`.

## Gate B decision

| Requirement | Current evidence | Disposition |
|---|---|---|
| Explicitly accepted common Host API 1.1.0 contract and package profile | PR #20 remains draft; Device 1 branch descriptor/catalogue are API 1.0.0 | **BLOCKED** |
| Device 1 Diagnostics capability, broker handler/provider and native report UI | Catalogue and handler registry omit `diagnostics.report.present@1` | **BLOCKED** |
| Actual runtime lifecycle, permission revocation and in-flight cancellation on device | Source/JVM evidence exists; no physical-device execution evidence | **BLOCKED** |
| Trusted host install → start → interact → diagnose → stop → remove | Signed validation APK build exists, but no device installation or plugin execution evidence | **BLOCKED** |
| Device 2 plugin-side local qualification | CI #328 exact-head success; local Gate B preparation already closed | **PASS — plugin-side only** |

**Disposition:** matched Gate B remains **NOT READY**; SM-02 joint integration remains **HOLD**. Do not implement an adapter, integrate, downgrade API requirements, substitute `health.summary.read`, relax the package profile, or infer owner acceptance from CI or a signed build. Re-audit when Device 1 publishes a new explicitly accepted contract, matching Diagnostics host implementation, or actual device evidence.

**Approval boundary:** no Device 1 source changes, no cross-repository contract mutation, no signing or installation by Device 2, no trust enrolment, no plugin execution, no publication, merge, release or deployment was performed by this audit. PR #4 remains draft.


## Latest recheck — 28 December 2026

- Live PR metadata read-back: Device 1 PR #27 remains open/draft/unmerged at head `1e3e5adffa6072162772dd98fc839c2554fc492c`; PR #20 remains open/draft/unmerged at `7edd3331473f76f55c4aa02b848b81b4951a19e8`. Device 2 PR #4 remains open/draft/unmerged.
- PR #27's description currently claims its current head is `381df6c7ee2587a4f5a7184a41254aa1ab324575`, but live PR metadata resolves to `1e3e5adffa6072162772dd98fc839c2554fc492c`. The former commit exists and its diff is a documentation-only updater manifest guide correction; it is not the PR head. Treat live PR metadata and branch file read-back as authoritative, and reconcile the stale PR description before using its stated head as evidence.
- Latest PR #27 discussion records successful signed validation build #52184480051 on exact source head `1e3e5adffa6072162772dd98fc839c2554fc492c`. The discussion explicitly says the build does not establish device installation or physical-device acceptance.
- The latest remaining-work checklist in PR #27 still leaves actual device inventory, sandbox probe, runtime/lifecycle tests and physical install/run/revoke/remove acceptance unchecked. No new device-executed evidence or accepted API 1.1.0 migration was found.
- Exact branch contract, capability catalogue and `PluginHostHandlerRegistry` remain as recorded above: API 1.0.0; no `diagnostics.report.present@1` capability, handler or provider.
- Device 2 exact source/test head is now `70c4064a2ad36a1df673a92a314aa363391e504a`; CI #329 / run `52193021102` succeeded with **160 passed, 0 failed, 0 skipped**. Added a test-only synchronous-subscription queue-overflow regression. Diagnostics package digest and blocked trust/install status are unchanged.
- **Gate B decision unchanged:** matched Gate B NOT READY; SM-02 HOLD. No integration or contract weakening.


## Device 2 inbound-boundary hardening — 28 December 2026

- Device 2 extended the bounded queue with pre-dispatch message snapshots, strict structural validation, a 64 KiB / 2,048-node / depth-20 bound, early oversized-string/key rejection, and fail-closed handling for hostile accessors/Proxy traps.
- Exact Device 2 source/test head: `6d7e2d6fa4e38102c44038a261e0b815b92b2fac`.
- Exact-head CI #335 / run `52193280360`: **SUCCESS — 163 passed, 0 failed, 0 skipped**. Earlier iterative runs #330–#334 failed during refinement and are documented in the Device 2 queue-hardening audit/provenance; #335 is the passing final revision.
- The Diagnostics package digest is unchanged and remains placeholder-signed, untrusted, blocked and not host-installable.
- This improves the plugin-side message boundary but does not close Device 1 host contract, broker/provider/native UI, or physical-device gates. Matched Gate B remains NOT READY.

## Device 2 inbound transport hardening — exact-head CI #335 — 28 December 2026

- Source commit: 5b4a9f9e30959222f342ffe6579c24f3f7282654; test commit / exact tested head: 6d7e2d6fa4e38102c44038a261e0b815b92b2fac.
- CI #335 / run 52193280360: SUCCESS — 163 passed, 0 failed, 0 skipped; full Goal 1 verification, Python/Diagnostics schema/privacy, independent Ajv, hostile ZIP, Commons Compress, deferred package/streaming and package/template smoke/reproduction all passed.
- SDK now snapshots inbound messages before processing/queueing with 64 KiB, 2,048-node, depth-20 and 256-member/item limits. Accessors and hostile Proxy structural traps are not invoked; invalid structures fail closed. Queue messages cannot be changed by host mutation after enqueue. Existing 64-message re-entrant queue bound remains.
- Added tests for mutation-after-enqueue, oversized response, hostile accessor and throwing Proxy structural trap. Earlier #331/#332 failures were corrected and are not counted as passing.
- Diagnostics package digest remains 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c; placeholder signature and untrusted/non-installable state unchanged.
- Device 1 remains API 1.0.0 and lacks the Diagnostics host method; accepted common API 1.1.0 and device lifecycle evidence remain absent. Matched Gate B and SM-02 remain HOLD.


## Device 2 latest exact-head verification — 28 December 2026

- Added a prototype-safe inbound snapshot regression: an enumerable own `__proto__` field remains inert data, is rejected by the exact method-result schema, and cannot mutate object prototypes.
- Exact Device 2 source/test head: `59eb7e139423a59e6227df21a5bf116bbe206313`.
- Exact-head CI #336 / run `52193478068`: **SUCCESS — 164 passed, 0 failed, 0 skipped**. This supersedes CI #335's 163-test checkpoint; the full Goal 1 suite and all package/contract checks passed.
- Device 1 contract and host handler findings above remain unchanged. Matched Gate B is still NOT READY; no integration or contract weakening.


## Fresh Device 1 contract/runtime compatibility recheck — 28 December 2026

- Live Device 1 PR #27 remains OPEN / DRAFT / UNMERGED at head `7f8829b195a70118e632b445119d135b4aa9c6b8`; PR #20 remains OPEN / DRAFT / UNMERGED at `7edd3331473f76f55c4aa02b848b81b4951a19e8`.
- Exact PR #27 branch read-back: `contracts/host-contract.json` blob `7bd84c02b187a9d630e8c868b68c4be8d67f4e85`, descriptor `0.1.0-draft`, Host API `1.0.0`; capability catalogue blob `801743cb9babc85a8eec833cae999f2653a77db6`, version `1.0.0-draft`; handler registry blob `f15ae731b177e6d3af0a7b030f00e2239689cd73`. Neither catalogue nor handler registry contains `diagnostics.report.present@1`.
- PR #27 description still carries an older head reference (`381df6c7...`); live PR metadata above is authoritative. Its remaining checklist still requires actual device inventory/sandbox probe, device-executed hostile-input/lifecycle/revocation acceptance and real install/run/diagnose/stop/remove evidence. Instrumentation-source compilation and signed validation build are not device execution.
- PR #20 remains a draft contract proposal. No explicit owner acceptance of API 1.1.0 or the Device 2 package profile was found.
- **Matched Gate B remains NOT READY; SM-02 remains HOLD.** No API downgrade, capability substitution, speculative adapter, package-profile relaxation or integration.
