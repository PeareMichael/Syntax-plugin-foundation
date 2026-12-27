# Device 2 — SM-01B recommendation before minimal-plugin qualification

**Date:** 27 December 2026  
**Baseline:** branch `device-2/universal-plugin-foundation-2026-12-26`; live PR #4 head `7cc84b16b894508a85e2bdb26934c3a9e7e802c1`  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` (`syntax.plugin-host 0.2.0-draft`, Host API `1.1.0`)  
**Fixture blob:** `6cd090451842b570551f11acedbfa0e1605712de`

## Baseline observations

- The dedicated minimal host-test plugin source exists at `plugins/minimal-host-test/plugin/main.js` and requests only `ui.panel.present`.
- `tools/smoke-minimal-host-test.mjs` already generates, validates, packages, inspects and checks byte-for-byte reproducibility of a test-only package; it records a blocked compatibility report and placeholder-signature status.
- The smoke is wired into `npm test`, but the GitHub Actions push path filter does not include `plugins/**`, `tools/smoke-minimal-host-test.mjs` or `tools/smoke-universal-diagnostics.mjs`. A plugin-source or dedicated-smoke-only change can therefore fail to trigger the required workflow.
- The minimal plugin has no direct unit test for its single user-visible interaction. Its package smoke validates source inclusion and package metadata, not function behaviour.
- The current branch head has no exact-head workflow run or commit status. The earlier passing CI evidence does not validate this head.

## Ranked recommendations

| ID | Recommendation | Evidence / impact | Priority | Effort | Owner / dependency | Acceptance test | Decision |
|---|---|---|---|---|---|---|---|
| D2-SM01B-01 | Include plugin sources and dedicated smoke scripts in the CI path filter | Current workflow omits `plugins/**` and both plugin-specific smoke scripts despite `npm test` executing them. This risks untested plugin changes. | High | Small | Device 2; none | A commit changing a plugin source or plugin smoke script triggers the full conformance workflow; exact-head workflow passes. | Do now |
| D2-SM01B-02 | Add a focused minimal-plugin interaction regression test | The minimal plugin has package/reproducibility smoke but no direct assertion that it calls exactly one panel request with the expected bounded content. | Medium | Small | Device 2; none | Test asserts one `presentPanel` call, exact payload and returned acknowledgement; no other client method is invoked. | Do now |
| D2-SM01B-03 | Add a concise plugin-local README describing the one-capability scope and host blocker | Current behaviour and placeholder package boundary are described in smoke output but not beside the plugin source. | Low | Small | Device 2; pinned draft contract | README identifies the placeholder identity, single capability, no host bootstrap, and real-host test remains blocked. | Do now |

## Explicit boundaries

No host API, transport, runtime, trust, consent, installer or lifecycle authority is inferred. No production contract or immutable fixture is changed. Package generation remains local/test-only with placeholder signature, untrusted publisher and `hostInstallable=false`. Device 1 retains all real host and Android acceptance ownership. PR #4 remains draft/open/unmerged.


## Live recheck and recommendation disposition — 27 December 2026

A concurrent branch update was visible during the post-baseline recheck: the live workflow now includes `plugins/**` and `tools/smoke-minimal-host-test.mjs`. Therefore D2-SM01B-01's original omission finding is no longer treated as an outstanding defect. Its remaining acceptance condition is to verify that the relevant workflow actually triggers on a plugin-source/test change and passes at that exact commit. The workflow still needs the dedicated Universal Diagnostics smoke path listed explicitly because it is independently invoked by `npm test`.

The live branch head advanced to this documentation commit while the audit was in progress; no source changes are inferred from that movement. Exact-head CI is still required after the planned minimal-plugin test and smoke-filter changes.
