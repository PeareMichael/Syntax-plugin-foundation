# Device 1 host contract re-audit — 28 December 2026

**Review type:** Read-only Device 2 consumer re-audit of the live Device 1 PR #27 branch.  
**Device 1 repository:** `PeareMichael/Syntax`  
**Exact Device 1 PR #27 head:** `13510f5343a0b4947dfcd2e1f3163f64126e5e84`  
**Device 1 PR #20:** `7edd3331473f76f55c4aa02b848b81b4951a19e8` (open/draft/unmerged)  
**Device 2 PR #4:** `9d05c091a7a617624388aaffd86a37423b2f1894` (open/draft/unmerged; documentation-only commits after source/test head `52e9c9e27738492019c20918807de096bb0ce168`, CI #350).

## 1. Outcome

**Matched Gate B remains NOT READY; SM-02 remains HOLD.**

The live Device 1 branch has advanced and includes additional PMS/runtime, lifecycle/permission hardening and a Diagnostics host data-source inventory/review. However, the exact current source read-back still shows the production host contract at `syntax.plugin-host 0.1.0-draft` / Host API `1.0.0`, with no Diagnostics method or capability. The new inventory and review documents explicitly leave the Diagnostics contract migration, report provider/repository/native UI and owner decision pending.

## 2. Exact source read-back

At Device 1 PR #27 head `13510f5343a0b4947dfcd2e1f3163f64126e5e84`, these files were fetched and inspected:

| Device 1 path | Git blob | Result |
|---|---|---|
| `contracts/plugin-capabilities.json` | `801743cb9babc85a8eec833cae999f2653a77db6` | Host API 1.0.0; no Diagnostics capability |
| `docs/contracts/PLUGIN_HOST_CONTRACT.md` | `e4442b50ce3bb82914d82b1185fcd47a2fc88952` | Host contract 0.1.0-draft / API 1.0.0; no Diagnostics method |
| `docs/contracts/PLUGIN_CAPABILITY_CATALOGUE.md` | `3975c395f16e9177cc5d0bf4e0c3b440ead0eccb` | Catalogue 1.0.0; only current supported capabilities |
| `app/src/main/java/com/pearemichael/syntax/plugin/PluginHostOperationBroker.java` | `1dc07379cc8ca0465339f50451c4bc3df1743594` | Closed broker allowlist includes `health.summary.read`; no `diagnostics.report.present` |
| `app/src/main/java/com/pearemichael/syntax/plugin/PluginHostOperationRegistry.java` | `335b7e620ec945670b19570c57b624f277be7ff4` | Current handlers include panel/storage/health; no Diagnostics report handler |
| `app/src/main/java/com/pearemichael/syntax/plugin/PluginCapabilityCatalog.java` | `f1286cc85887952fe332deea1056429775719736` | Host API 1.0.0 capability catalogue; no Diagnostics capability |

The latest Device 1 documentation was also read at this PR head:

- `docs/DEVICE1_DIAGNOSTICS_HOST_DATA_SOURCE_INVENTORY_2026-12-28.md`, blob `2d66265568fb23c001e4f5c4da2493122d4295d3`.
- `docs/DEVICE1_DIAGNOSTICS_HOST_REVIEW_MATRIX_2026-12-28.md`, blob `0208adb93ede95814f608bdc69f10d82cf814d16`.

The inventory says the host remains on API 1.0.0 and that the Diagnostics report schema/API are draft proposals. It records missing report snapshot/provenance, updater state persistence, permission revocation history, publisher trust categories, bounded error repository, report persistence, native report UI and export. It also presents owner decision options for the package/contract delta; no option is inferred from an open PR or passing CI.

## 3. Consumer interpretation

- Device 1's contract-independent runtime/lifecycle work is useful progress, but does not establish Diagnostics capability support.
- `health.summary.read` is a different and narrower host operation. It is not a substitute for the Diagnostics report method.
- The Device 2 proposal remains `syntax.plugin-host 0.2.0-draft` / Host API `1.1.0`, with `diagnostics.report.present@1` and stricter package acceptance limits. This is a material compatibility change, not a no-op version bump.
- The owner must explicitly choose a contract/package profile option and both devices must pin the same immutable descriptor/schema/catalogue/fixture set before implementation migration or paired tests.
- Device 2 must not add a speculative host adapter, weaken the candidate to API 1.0.0, or treat local plugin tests as host acceptance.

## 4. Next gate

Device 1 / owner must acknowledge H-0003/H-0004/H-0005, decide whether to accept or request a reconciled contract/package profile, and supply the accepted immutable host API/package pins and executable host test route. Only then can Device 2 and Device 1 run paired package/adapter/host tests.

## 5. Safety boundary

Read-only inspection only. No Device 1 source or contract was modified. No Diagnostics method/capability was added, no package profile was relaxed, and no signing, install, plugin execution, credential access, provider call, merge, publication, release or deployment occurred.
