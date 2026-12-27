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



## Host-generated Diagnostics report and publisher contract proposal — 26 December 2026

- Added `docs/contracts/diagnostics-report-v1.schema.json`, a closed Draft 2020-12 schema for host-generated, privacy-filtered overview and detailed reports.
- Added two valid fixtures and four negative fixtures covering raw-log injection, unknown/private fields, overview-to-detail leakage and inconsistent aggregate counts.
- Added `tools/validate_diagnostics_report.py` and wired it into `npm run verify:goal1`. It validates the schema, UTC date-time formats, positive/negative fixtures, aggregate severity counts, unique plugin IDs, unique capability declarations and grouped error records.
- Added `docs/contracts/DIAGNOSTICS_REPORT_PUBLISHER_INTERFACE.md`: local-first host storage/presentation, explicit user-initiated Copy/Export, and optional separately authorised host-mediated GitHub publication through preconfigured allowlisted targets. Credentials remain inside the host; the plugin has no network/publisher capability.
- The existing plugin protocol remains unchanged: plugin submits only `detailLevel`; host generates and sanitises the report; plugin receives only opaque `reportId` and accepted acknowledgement.
- CI run **52025633933** (run #123), exact tested source commit `fcdfbdb29cdc7ff4193108169dd917c31f6cc496`, completed successfully. Report verifier output: 2 valid fixtures passed, 3 schema/privacy negative fixtures rejected, 1 aggregate-consistency negative fixture rejected. Full suite: **75 tests, 75 passed, 0 failed**.
- This is a Device 2 draft interface proposal only. Device 1 acceptance, host-side implementation, actual redaction, local persistence, native UI, export and GitHub publication remain unverified and are not claimed.

## Current cross-device gate

- Device 2 PR #4: head `fcdfbdb29cdc7ff4193108169dd917c31f6cc496`; open, draft, unmerged, mergeable.
- Device 1 PR #20: head `7edd3331473f76f55c4aa02b848b81b4951a19e8`; open, draft, unmerged. It does not accept migration to Device 2's pinned `0.2.0-draft / Host API 1.1.0` contract.
- Do not implement the host adapter, modify the immutable contract snapshot, publish reports or handle host credentials until Device 1 accepts the interface and provides a reviewed executable host test path.

## Diagnostics Report v1 + host publisher interface — Device 2 progress

- Added the versioned host-generated report schema at `docs/contracts/diagnostics-report-v1.schema.json`.
- The plugin-facing protocol remains unchanged: plugin code receives only an opaque report ID and accepted acknowledgement; report contents remain host-owned and are never returned to the plugin.
- Added valid overview/detailed fixtures and rejection fixtures for raw logs, unknown fields, overview detail leakage and false redaction claims.
- Added semantic rejection fixtures for inconsistent aggregate counts, an unverified available update version, and sensitive display-name text.
- Added `tools/validate_diagnostics_report.py` and wired it into the contract-conformance workflow. Python Draft 2020-12 validates the schema/semantic fixtures; independent Ajv validates the report schema and structural fixtures.
- Added `docs/contracts/GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md`: a host-internal, local-first, consent-bound, destination-allowlisted publisher port. No plugin networking, credential access, repository/branch selection, arbitrary GitHub writes or publisher capability is introduced.
- Added ten **CONTRACT REFERENCE / SIMULATED** publisher fake tests covering preview-only behaviour, destination allowlisting, consent binding/expiry, redaction and sensitive-text rejection, report size, credential isolation, idempotency, safe credential failure and provider outage with local report preservation.
- Added schema/publisher references to `docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md`.
- Verified CI run **52026042614** (run #145), exact source commit `60d3ee14f6c98f61956ad8063f0a1b51e6777366`: Python contract checks **82 passed**, report schema/privacy validator **2 valid + 4 schema-negative + 3 semantic-negative fixtures passed**, independent Ajv passed, and complete Goal 1 suite **85 passed, 0 failed**.
- These are Device 2 schema, fixture, SDK/plugin-local and fake-adapter results only. No Device 1 host report generator, consent UI, credential store, real publisher, GitHub call, Android runtime, install, signing or trust acceptance is established.
- PR #4 remains open, draft and unmerged.

### Next Device 2 sequence

1. Finish the report/publisher contract review and ensure the final head CI run is green.
2. Read-back verify the report schema, publisher interface, fake tests, workflow and evidence record.
3. Provide Device 1 a precise host-side integration handoff; wait for its accepted storage, consent, destination allowlist and secure credential-store interfaces before implementing any real adapter.

- Final report/publisher conformance workflow: **run #149** ([CI](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026160896)), commit `d8fd173304a10064203224dccf08a85c7aa48895` — SUCCESS. Read-back logs reconfirmed Python contract validator **82 checks**, all 2 valid / 4 schema-negative / 3 semantic-negative report fixtures, independent Ajv, and full Goal 1 suite **85 passed, 0 failed**.



## Final Device 2 execution checkpoint — 26 December 2026

- Latest complete CI run **52026160896** (run #149) passed on exact tested commit `d8fd173304a10064203224dccf08a85c7aa48895`.
- Report verifier: 2 valid fixtures accepted; 4 schema/privacy fixtures rejected; 3 semantic/privacy fixtures rejected as expected.
- Independent Ajv Draft 2020-12 validation passed for the report schema and structural fixtures.
- Complete Goal 1 suite: **85 tests, 85 passed, 0 failed**.
- Starter generation, deterministic package, Universal Diagnostics generation and package reproducibility smoke passed. Diagnostics package SHA-256 remains `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`.
- The final functional changes are covered by run #149. Subsequent commits are documentation/link/handoff reconciliation only.
- Device 2 PR #4 current head at this checkpoint: `0f7eb2529bc180965b7f0d10dac4e6e3ea8a40b0`; open, draft, unmerged, mergeable.
- Device 1 PR #20 current head: `7edd3331473f76f55c4aa02b848b81b4951a19e8`; open, draft and unmerged. No accepted host-side integration interface or execution evidence is present.

## Remaining critical-path gate

The reusable template, plugin-side SDK tests, Diagnostics report schema, publisher interface proposal and fake-adapter tests are complete to the current Device 2 draft boundary. The shortest safe next action is Device 1 review/acceptance of the host report schema, local persistence, consent receipt, allowlisted destination and secure credential-store interfaces. Until that happens, do not implement a real host adapter, invoke a provider, alter the immutable contract snapshot, or claim cross-device acceptance.


## Device 2 publisher hardening and CI recovery — 26 December 2026

- Starting checkpoint requested: `b72ebefb14c115bb5ba6372767484f98b8fb4026`; the branch had advanced through follow-up commits and was reconciled against the actual PR/branch head before changes.
- The initial CI run **52026700465** failed in the complete Goal 1 suite: **90 passed, 1 failed**. Python Draft 2020-12/semantic validation, report schema/privacy fixtures, independent Ajv, hostile ZIP structural probe and deferred package/streaming checks had all passed. The sole failure was the publisher fake's Windows-path privacy matcher not rejecting a Windows path in plugin display-name text.
- The failure was repaired by aligning the fake publisher's Windows-path matcher with the existing privacy validator. Repair commit: `406aa7b3ef9377501ee11cb1b23de7c2b6d28447`.
- The corrected UTC consent timestamp matcher from commit `b72ebefb14c115bb5ba6372767484f98b8fb4026` was also retained and read-back verified.
- Follow-up CI run **52026724273** on exact branch/PR head `406aa7b3ef9377501ee11cb1b23de7c2b6d28447` completed **SUCCESS**. Complete Goal 1 suite: **91 tests, 91 passed, 0 failed**. Python report checks, independent Ajv, hostile ZIP structural checks, deferred package/streaming checks, Universal Plugin Foundation generation/package/inspection, Universal Diagnostics generation and deterministic package reproduction all passed.
- CI output explicitly preserves `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, `publisherTrust=NOT_EVALUATED`, `hostTestStatus=BLOCKED`, and `hostInstallable=false`. Diagnostics package digest remains `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`.
- PR #4 remains open, draft and unmerged. Device 1 host integration remains blocked pending accepted host interfaces and executable host test route. No APK build/signing/install, real publisher/provider call, merge, publication or release was performed.

## Next bounded Device 2 action

Continue the reusable Universal Plugin Foundation template's host-independent conformance review. Prioritise concrete template/SDK lifecycle, capability-denial, bounded messaging and conformance gaps; keep reference Diagnostics and the independent non-Diagnostics example as consumers of the same template. Reconcile each change against CI and read-back evidence. Do not invent Device 1 APIs or expand scope beyond the accepted foundation.

## Publisher privacy regression repair and final verification — 26 December 2026

- Investigated CI run **52026700465** on `b72ebefb14c115bb5ba6372767484f98b8fb4026`. Python Draft 2020-12/semantic validation, report schema/privacy fixtures, independent Ajv, hostile ZIP generation/Commons Compress structural checks, and deferred package/streaming checks passed. The full Goal 1 suite exposed one regression: Windows drive-path text in a report display name was not rejected by the simulated publisher's privacy validator (**90 passed, 1 failed**).
- Repaired the path matcher in `tools/test/report-publisher-contract.test.js` to reject Windows drive paths and UNC-style paths without weakening the existing URL, credential, token, JWT or POSIX-path checks.
- Repair commit: `3c3ba6b72905b9e1c9156ccc46f3bd97d83518c2`.
- Final CI run **52026998105** (https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52026998105) completed successfully on the exact repair commit. Full Goal 1 suite: **91 passed, 0 failed**. Python Draft 2020-12/semantic checks, report schema/privacy fixtures, independent Ajv, hostile ZIP structural checks, deferred package/streaming cases, SDK typecheck and smoke flows all passed.
- This validates Device 2 local SDK/plugin tooling and simulated publisher reference tests only. It does not establish a Device 1 host publisher, credentials, real provider call, host runtime, package installation or physical-device acceptance.
- PR #4 remains open, draft and unmerged. Device 1's compatible host interface remains an acceptance gate; no host adapter or cross-device implementation is claimed.
- Next: read-back verify this evidence and continue only host-independent universal-template conformance improvements where a concrete gap is evidenced. Preserve the immutable contract snapshot and all release/installation approval boundaries.


## SDK disposal hardening — 26 December 2026

- During the host-independent SDK conformance review, identified a cleanup edge case: if a transport's unsubscribe callback throws, the previous `dispose()` implementation propagated that exception before clearing lifecycle listeners. That could leave local listener references retained and make disposal unexpectedly throw.
- Hardened `dispose()` to consume the unsubscribe callback once, catch transport cleanup exceptions, report the fixed protocol-violation category `transport-unsubscribe-error`, and always clear local lifecycle listeners.
- Added a regression test with a deliberately throwing transport cleanup callback. It verifies disposal does not throw, the client becomes inactive with zero outstanding requests, the fixed diagnostic contains no transport error text, and post-disposal lifecycle events are ignored.
- Implementation commit: `1865b37353f075d64b61e1834fa3bf6a70b683aa`; regression test commit: `9c7991855465f86c05bed139bd4c7b71390bfaa6`.
- CI run **52027096926** ([GitHub Actions](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52027096926)) completed **SUCCESS** on exact head `9c7991855465f86c05bed139bd4c7b71390bfaa6`; complete Goal 1 suite: **92 tests, 92 passed, 0 failed**. Python schema/semantic checks, report fixtures, independent Ajv, hostile ZIP checks, deferred package/streaming checks and generator/package smoke checks also passed.
- This is SDK-local cleanup hardening only. It does not implement or claim Device 1 host lifecycle enforcement. PR #4 remains open, draft and unmerged; no APK, signing, install, external publication, merge or release occurred.

## Next bounded conformance review

Continue with concrete SDK/template boundary cases only. Review invalid host timestamps, request/response bounds and transport failure cleanup against the pinned protocol; do not add local timeout or cancellation semantics that would conflict with Device 1's still-unaccepted host contract. Keep all host integration gates unchanged.


## Master-plan reconciliation and SDK request-ID hardening — 27 December 2026

**Authoritative cross-device plan:** `PeareMichael/Syntax/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md`, on Device 1 branch `milestone/device-1-host-autonomous-remaining-work-2026-12-26`, plan commit `2201116c7d39984f50c73fb5fcf5e6bb1b815098`. This is the single working plan for the shared PMS completion effort; older handoffs are supporting history and must not override it.

**Device 2 exact baseline:** branch `device-2/universal-plugin-foundation-2026-12-26`; source/test head `1661af0de574235a757463f89d5e76b34f7ff16d`; PR #4 remains open, draft and unmerged.

- Found that a throwing injected `requestIdFactory` escaped synchronously from an SDK method. Contained the exception and return a rejected promise with fixed `INVALID_MESSAGE` text; the untrusted exception text is not retained in the public error or stack.
- Added regression coverage proving the call itself does not throw, no message is sent, no pending request is retained and the exception secret is absent.
- Implementation: `d5dda85661d4bc8faa17e7803b851c812069b891`; test: `1661af0de574235a757463f89d5e76b34f7ff16d`.
- Exact-head CI [52031339059](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031339059): **SUCCESS**, complete Goal 1 suite **97 passed, 0 failed**. Python contract/semantic validation, Diagnostics report schema/privacy fixtures, independent Ajv, hostile ZIP checks, deferred package/streaming checks and generator/package smoke checks passed.
- Diagnostics test package SHA-256: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`. It remains test-only: `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, `hostInstallable=false`.

**Cross-device contract status:** Device 2 remains pinned to host contract `0.2.0-draft`, Host API `1.1.0`, source `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`, fixture blob `6cd090451842b570551f11acedbfa0e1605712de`. Device 1's current PMS integration/preflight PR records still identify production `0.1.0-draft` / API `1.0.0`; Device 1 PR #20 is a draft reconciliation proposal, not an accepted migration. No contract pin, copied schema or fixture was changed. No host bridge/runtime semantics are invented.

**Device 1 evidence snapshot:** master-plan branch head `b97e8441097c94e6a166490f0beb0ca92eb6684a`; PMS integration branch `integration/pms-diagnostics-e2e-2026-12-26` head `7de009992ab123d6a4daccb73d8f0699d3ba9b7a` (PR #22); package preflight branch `device-1/package-inventory-preflight-2026-12-26` head `fec1df2bc60f653c30aedbd1cb4a502f59cf50ce` (PR #23). Those branches evidence PMS metadata management and strict package preflight work, not a complete production installer/runtime or real host plugin execution. Instrumentation-source compilation is not executed instrumentation testing.

**Next Device 2 action:** continue bounded, host-independent SDK/template review and maintain the reusable template, Foundation Demo and Diagnostics as separate consumers. Reconcile host interfaces only after Device 1 and the user accept a compatible contract. Do not add local timeout/cancellation semantics, host adapters, package install authority or production trust. No signing, APK build/install, merge, external publication, deployment or release was performed.


## Malformed host-object containment — 27 December 2026

- Continued the bounded SDK conformance review after request-ID factory hardening. Found that a malformed structured host response object with a throwing property accessor/proxy trap could escape the transport callback; in the response-result path it could also leave a request unresolved after its pending-map entry had already been removed.
- Wrapped inbound message processing in a safe failure boundary and tracked the response currently being processed. If validation throws, the affected request and any remaining pending requests are rejected with fixed `INVALID_MESSAGE` text; a fixed `malformed-host-message` protocol-violation category is reported. Untrusted exception text is not included in the error or diagnostic.
- Added a regression test using a deliberately hostile Proxy result. It verifies the transport callback does not throw, the pending request rejects safely, the pending count returns to zero and the thrown secret is absent from the public error stack.
- Source commits: containment implementation `695e400eed00030f4cd688b0d6a921e1d959b92a`; syntax/handler completion `d5de6510d46a909e4756c2dcde8a91236ba410cf`; regression test `b6f4fda560176f5ba5dde5f5832de1f89a9f4d3c`.
- An intermediate commit (`695e400...`) failed CI due to an incomplete try/catch closure. This was corrected in `d5de651...`; its full suite passed 97/97. The final regression-test commit was then verified by [CI run 52031711831](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52031711831): **98 passed, 0 failed**, with contract/schema/privacy, Ajv, hostile ZIP, deferred package/streaming and generator/package smoke checks passing.
- Current source/test head at this checkpoint: `b6f4fda560176f5ba5dde5f5832de1f89a9f4d3c`. The contract reconciliation matrix is `docs/DEVICE_1_DEVICE_2_CONTRACT_RECONCILIATION_MATRIX_2026-12-27.md`; it records the exact Device 1/Device 2 contract blob pins and the diagnostics/package-profile deltas. It is a comparison only; no contract migration is accepted.
- Diagnostics test package remains `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`, placeholder signature, publisher trust not evaluated, host test blocked and hostInstallable false. PR #4 remains open, draft and unmerged.


## Panel API argument hardening — 27 December 2026

- Found that `presentPanel({ ... })` destructured its argument before validating it. Calls with `null` or `undefined` therefore threw synchronously instead of returning the SDK's normal rejected `INVALID_PARAMS` promise.
- Changed the method to validate that the input is a non-array object before destructuring. Added a regression test for both `null` and `undefined`, verifying no synchronous throw, fixed `INVALID_PARAMS`, no transport message and no pending request.
- Implementation commit: `352835aed676bf763fda164b834018a6f16a947e`; regression test commit: `b8f53aa953c26c10e36617028c460097fee76862`.
- Exact-head CI [52032005841](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032005841): **SUCCESS — 99 tests passed, 0 failed**. Python contract/semantic validation, Diagnostics report schema/privacy fixtures, independent Ajv, hostile ZIP, deferred package/streaming checks and generator/package smoke checks passed.
- Exact source/test head: `b8f53aa953c26c10e36617028c460097fee76862`. Later commits in the branch are documentation-only and do not alter this tested SDK source.
- Diagnostics package digest remains `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`; test placeholder signature, publisher trust not evaluated, host test blocked, hostInstallable false. PR #4 remains open, draft and unmerged.


## Type-safe lifecycle event contract — 27 December 2026

- Continued the host-independent SDK review and closed the TypeScript precision gap previously noted in the lifecycle snapshot review.
- Updated `packages/sdk/src/index.d.ts` so `PluginLifecycleEvent` is a discriminated union for all five contract lifecycle events: start, stop, permission changed, host state changed and update pending.
- Event parameters are now event-specific and deeply readonly, including the start-event granted-capability array and its entries. The literal event discriminator enables exhaustive switch handling and safe narrowing without changing runtime protocol behaviour.
- Added consumer compile-time assertions in `packages/sdk/test/type-consumer.ts` for all event variants, exhaustive narrowing, the host-state union and rejection of mutation of the readonly start-event capability list.
- Declaration commit: `c70a7634a99fee626d5fc8d2ccf372ea138993bf`; type-consumer test commit / exact tested source-and-test head: `e569f8aab2bc7ff38c8927cfd8252292abc65d84`.
- Both files were fetched back from the implementation branch after writing; their blob identities were confirmed.
- Exact-head CI [run #193 / 52036196093](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52036196093): **SUCCESS** on `e569f8aab2bc7ff38c8927cfd8252292abc65d84`. SDK TypeScript typecheck passed; full Node suite **105 passed, 0 failed**; starter, package, Diagnostics, deterministic reproduction and compatibility-report smoke checks passed. Python contract/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP structural checks and deferred package/streaming checks also passed.
- No repair was required. This validates Device 2 declaration/consumer compilation and local/plugin-side conformance only; it does not establish Device 1 host lifecycle behaviour or real Android execution.
- PR #4 was read back after the update: head `e569f8aab2bc7ff38c8927cfd8252292abc65d84`, **open, draft and unmerged**.
- Device 2 contract candidate and fixture pins remain unchanged. Contract reconciliation still requires owner acceptance; Device 1 host integration remains a separate blocked gate. Diagnostics package remains placeholder-signed, publisher trust not evaluated, host test blocked and `hostInstallable=false`.
- No contract/schema/fixture migration, host adapter, signing, trust enrolment, APK build/install, merge, external publication, deployment or release was performed.
- Next: continue bounded host-independent SDK/template conformance review, prioritising concrete capability-boundary and lifecycle regression cases. Do not invent host APIs or alter the immutable contract snapshot.


## Device 2 CI #194 and SDK/template conformance review — 27 December 2026

- Exact tested source-and-test head: `480a36b6c98f81c346e0d0dbc08f979d8bf373fc`.
- GitHub Actions run #194 / `52036323624`: **SUCCESS**. All 27 job steps completed successfully, including checkout, pinned Python setup, Draft 2020-12 and semantic checks, Diagnostics schema/privacy fixtures, Node setup, independent Ajv validation, hostile ZIP corpus generation, Commons Compress structural probe, deferred package/streaming checks, and complete Goal 1 suite.
- Exact Node test totals from job log: **106 passed, 0 failed**. SDK TypeScript declaration consumer check (`tsc --noEmit -p tsconfig.sdk.json`) completed successfully before the Node test suite. Starter, package and Diagnostics smoke commands all passed.
- Additional regression case in `packages/sdk/test/sdk.test.js`: lifecycle listeners registered after `lifecycle.stop` are not retained; the returned unsubscribe is inert/false, later events do not invoke the listener, and the client remains inactive.
- The prior exact-head lifecycle type declaration/consumer tests remain part of the 106-test / typecheck run.
- SDK review read-back: request dispatch is denied before transport unless the corresponding capability is currently granted; revocation removes only the affected capability and rejects its pending requests; stopped sessions cannot restart; lifecycle listener errors are isolated and immutable event snapshots protect other listeners; late listener registration after stop/disposal is not retained.
- Universal-template/CLI review read-back: the `universal` template is the canonical alias for the shared minimal starter; generator capability declarations are bounded (maximum 16), exact-key validated, restricted to the pinned catalogue, require nonblank bounded reasons and reject duplicate capability IDs; generated source is inventoried with size and SHA-256; generated starter is validated locally. Diagnostics and independent Foundation Demo are both scaffolded from the same universal template with distinct least-privilege capability sets.
- No further source repair was required after CI #194. No contract/schema/fixture migration or host-facing API was introduced.
- Explicit scope limitation remains: all of this is Device 2 static/local/CI evidence. It does not establish Device 1 host admission, real plugin execution, publisher trust or Android runtime acceptance. Universal Diagnostics remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- PR #4 read-back: head `480a36b6c98f81c346e0d0dbc08f979d8bf373fc`, open, draft, unmerged.
- Approval boundaries preserved: no merge, signing, trust enrolment, APK build/install, deployment, publication or release.
- Next bounded review: expand adversarial CLI/template fixtures around capability declaration edge cases and generated inventory consistency; keep the immutable contract pins and Device 1 ownership untouched.


## Capability declaration boundary regression — CI #195 — 27 December 2026

- Added `tools/test/universal-template.test.js` regression coverage for capability declaration reason and shape boundaries.
- Confirms a 160-character nonblank reason is accepted, appears unchanged in the generated manifest and passes local validation; a 161-character reason, whitespace-only reason and declaration with an unexpected extra field are rejected before output is created.
- Exact source/test commit: `07980d5dd12490fae9922c8e239fd12e8307d5ba`; test file read back from the branch with blob `fc49c80449b6f8e20ea86c34a14b980523f3c75c`.
- GitHub Actions run #195 / `52036585710`: **SUCCESS**, all 27 workflow steps passed. Exact Node suite: **107 passed, 0 failed**. SDK TypeScript consumer check `tsc --noEmit -p tsconfig.sdk.json` passed. Python Draft 2020-12 and semantic checks, Diagnostics privacy fixtures, independent Ajv, hostile ZIP generation, Commons Compress structural probe, deferred package/streaming checks, complete Goal 1 suite, and starter/package/Diagnostics smoke tests all passed.
- No implementation repair was needed; the new tests confirm the existing fail-closed generator behaviour.
- PR #4 read-back at the tested source/test head: open, draft, unmerged. No merge, signing, trust enrolment, host installation, APK build, deployment, publication or release.
- Next: continue the bounded universal-template inventory and CLI adversarial review; keep Device 2 host-independent and preserve the pinned contract.


## Exact capability-version pin regression and repair — CI #197 — 27 December 2026

- Strengthened the duplicate capability test so the duplicate ID uses a different version, proving duplicate detection is by capability ID rather than the combined ID/version tuple.
- Added a distinct regression asserting a known capability at unpinned version 2 is rejected by the exact pinned catalogue check and no output directory is created.
- First run #196 / `52036714262` found one test harness defect: the new no-output assertion called `access()` without importing it. **107 passed, 1 failed**; failure was a test-only `ReferenceError: access is not defined`, not a production implementation failure.
- Repaired the test import to include `access` from `node:fs/promises`; no production code was changed. Exact repaired source/test commit: `e0ea22d7317f08417f5b4a7baab989b2108fbd2f`; file read-back blob `688b83dc5ca66f355b913a2ec757f3546b823ff3`.
- Rerun CI #197 / `52036783439`: **SUCCESS**, all 27 workflow steps passed; exact Node suite **108 passed, 0 failed**; SDK TypeScript consumer check passed; Python contract/semantic, Diagnostics privacy, independent Ajv, hostile ZIP, strict ZIP structural, deferred package/streaming, Goal 1 and all starter/package/Diagnostics smoke checks passed.
- PR #4 read-back at repaired tested head: `e0ea22d7317f08417f5b4a7baab989b2108fbd2f`, open, draft, unmerged.
- No production implementation repair, contract migration, Device 1 change, signing, trust enrolment, APK build/install, merge, deployment, publication or release.
- Next bounded work: continue host-independent SDK/template conformance review from the repaired exact tested head; keep the immutable contract pins and Device 1 responsibilities unchanged.


## SDK capability-version isolation and universal generator output-boundary hardening — CI #201 — 27 December 2026

- Continued from the prior verified source/test baseline e0ea22d7317f08417f5b4a7baab989b2108fbd2f; the live branch/PR head was reconciled before changes.
- SDK review found lifecycle start and permission-change events accepted any positive capability version, although the immutable capability catalogue pins all current capabilities to version 1. This allowed an unsupported version to be represented as a local grant.
- Added an explicit SDK capability-to-version map sourced from the current pinned catalogue. lifecycle.start and lifecycle.permission_changed now accept only the exact supported version for that capability ID.
- Added two SDK regression tests: an unpinned version in lifecycle.start cannot activate the client or dispatch; an unpinned granted=true permission change cannot add a grant or dispatch. Existing version-1 grants and permission changes remain covered.
- Generator review found its output guard rejected only the repository root and its immediate parent, allowing generated starter directories inside the source repository. The guard now rejects any output path inside or above the repository before creating output.
- Added a generator regression test proving a repository-local output path is rejected and no directory is created.
- Source/test commits were written sequentially and read back from the live branch: SDK source 2f452432e51abf1ea4148d882bab8d780cca3c66; SDK tests 989b4f87785afcd756dd96216704b28c8ba620e9; generator 1cea1b930c4081b532e808a003d97b0edf062a82; final source/test head 9541282f086e7adc212a41a1aa5a06a9cd168504.
- Final source/test blobs read back: SDK source 041d552b05ca19921f2211ebb266a3f77e4f9c22; SDK test 8e275a8f0a1807bc66d3c87c0aca7ee421626638; generator 44557db2ed8796b93ae0c88488495fc188a15964; universal-template test f45e52c05e8dd4102b28be8c71bd72b3670d0b25.
- GitHub Actions run #201 / 52037089999, exact tested head 9541282f086e7adc212a41a1aa5a06a9cd168504: SUCCESS; all 27 workflow steps completed. Complete Node suite: 111 tests, 111 passed, 0 failed. SDK TypeScript consumer check (tsc --noEmit -p tsconfig.sdk.json) passed. Python Draft 2020-12 and semantic checks, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP generation, Commons Compress structural probe, deferred package/streaming checks, starter/package/Diagnostics and compatibility-report smoke checks passed.
- Package/ZIP adversarial evidence remains local reference/structural verification only. It does not establish production signature verification, publisher trust, package extraction/activation, sandbox isolation or Android runtime acceptance.
- Universal Diagnostics smoke retained deterministic test package digest 1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656; signature status remains TEST_PLACEHOLDER_NOT_A_SIGNATURE, publisher trust NOT_EVALUATED, host test BLOCKED, and hostInstallable=false.
- No immutable contract/schema/fixture migration, Device 1 change, host API, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- PR #4 remains open, draft and unmerged. Device 1 remains a separate workstream.
- Next bounded review: continue lifecycle revocation/fail-closed semantics, per-method capability isolation, manifest inventory consistency and generator/package boundary cases. Do not change the pinned contract or infer host acceptance.


## Package builder source/output isolation — CI #203 — 27 December 2026

- Continued the package-generation adversarial review from the exact CI #201-tested head 9541282f086e7adc212a41a1aa5a06a9cd168504.
- Found that the package builder accepted a destination path inside the plugin source project. Although the package inventory was validated before writing, placing the ZIP under the payload tree would mutate the project and introduce an undeclared file.
- Updated tools/package_plugin.py to reject any resolved package output path inside the resolved plugin project before validation or file creation.
- Added a regression test in tools/test/package-cli.test.js that attempts to write under plugin/, confirms the operation is rejected and no archive is created, then re-validates the untouched source project.
- Package builder blob read-back: 3c6b984d00eada3ec52cf613635397dcae3a5b8c; package test blob read-back: a37117c79fb99dd62df7dee311d7480d8a3d049b.
- Exact tested source/test head: 076dc69a47e2ac23ee5f3e89d11d216560856a73.
- GitHub Actions run #203 / 52037247922: SUCCESS, all 27 workflow steps completed. Complete Goal 1 suite: 112 tests, 112 passed, 0 failed. SDK TypeScript consumer check passed. Python contract/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, starter/package/Diagnostics and compatibility-report smoke checks passed.
- This remains local/CI package-generation evidence. No real signature verification, publisher trust, host extraction/activation, sandbox isolation or Android host acceptance is established.
- No contract/schema/fixture changes, Device 1 changes, signing, trust enrolment, APK build/install, deployment, publication, merge or release. PR #4 remains open, draft and unmerged.
- Next bounded review: lifecycle revocation/fail-closed semantics and manifest inventory consistency across generation, validation, packaging and inspection.


## Lifecycle revocation isolation and symlink-safe generator output containment — CI #206 — 27 December 2026

- Continued from exact tested source/test head 076dc69a47e2ac23ee5f3e89d11d216560856a73 and reconciled live PR #4 before changes.
- SDK regression coverage now proves revoking storage.private rejects its outstanding storage request and blocks later storage dispatch, while an unrelated pending ui.panel.present request remains outstanding and resolves normally; the still-granted UI method remains usable after the revocation. Existing focused revocation tests remain in place.
- Generator output-boundary review found a symlink escape: lexical path.resolve checks alone could accept an external-looking output parent that resolves into the repository. The generator now realpaths the repository and existing output parent, then rejects either containment direction before creating the output directory.
- Added a symlink-parent regression test that points an external temporary alias at the repository and verifies generator rejection without creating output.
- Exact source/test head: 664c62b8b171eb575b553436feecca6fbca1820c. SDK test blob read-back f1b26f9d3c2116c630a86fdb3b6a03929e262237; generator source blob 9fb83673c15cad91327b518edd5e15864800da4d; generator test blob 448d4859039efaafd6575b76c5723d8f47516788.
- GitHub Actions run #206 / 52037750955 on exact head 664c62b8b171eb575b553436feecca6fbca1820c: SUCCESS; all 27 workflow steps completed. Complete Node suite: 114 tests, 114 passed, 0 failed. SDK TypeScript consumer check passed. Python Draft 2020-12 and semantic checks, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks and all Goal 1 starter/package/Diagnostics/compatibility smoke checks passed.
- Exact-head PR #4 read-back: open, draft, unmerged and mergeable. Device 1 remains separate; no host integration, immutable contract migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Manifest inventory consistency review remains in progress across generator, local validator, package builder and archive inspector. This checkpoint confirms regression evidence for the generator path boundary and SDK revocation isolation; it does not claim full inventory audit completion.


## Manifest inventory audit — special filesystem entry rejection — 27 December 2026

- Continued the cross-tool inventory review from the exact tested source/test head `664c62b8b171eb575b553436feecca6fbca1820c`.
- Confirmed that manifest semantic validation already rejects duplicate paths, NFC/case-fold collisions, non-canonical paths and unsorted inventory; the archive inspector additionally requires exact archive-payload/inventory set equality, entry-path uniqueness, sorted manifest inventory, entry-point membership, byte-size and SHA-256 equality.
- Found a local-project enumeration gap in `tools/validate_manifest.py`: entries under `plugin/` that were neither symlinks, directories nor regular files (for example FIFOs) were silently ignored. A project could therefore pass the exact payload inventory check while containing an unsupported special filesystem entry.
- The validator now emits `E_PAYLOAD_SPECIAL_FILE` for such entries. Added a regression in `tools/test/manifest-cli.test.js` that creates an untracked FIFO and asserts validation fails closed.
- Validator change commit: `adee46b501dde90dc3bf65c758ed416ff9884f9d`; validator blob `821c6bbdb8ccf7d9e51595f30f4e461f21acbcb2`.
- Regression test final commit / current source-test head: `570c269cfa6559610fcaae74d8c713ae2b8fa31d`; test blob `fd84f448c24a6e26bf5cf3edaa9e6b4454955df0`.
- **Verification status:** no GitHub Actions run was returned for this exact head from either the `push` or `pull_request` run lookup. The repository workflow supports `workflow_dispatch`, but no workflow-dispatch action is available in the connected GitHub toolset. Therefore this change is committed and read back, but its exact-head CI and regression execution remain **pending / unverified**; do not count it as passed.
- The inventory audit is not complete. Remaining review includes source-tree race/symlink handling, archive structural/inventory edge cases and cross-tool parity tests. Continue universal-template adversarial conformance and SDK lifecycle fail-closed review from this head.
- No contract/schema/fixture pin changed; no Device 1 repository or host API changed; no signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- PR #4 remains open, draft and unmerged; exact live PR metadata must be re-read after documentation updates.


## SDK response-protocol mismatch cleanup — 27 December 2026

- Continued the lifecycle/fail-closed review from source/test head `570c269cfa6559610fcaae74d8c713ae2b8fa31d`.
- Found that `receive()` reported and discarded every envelope whose protocol did not match `syntax.plugin/1`. If such an envelope was a response carrying an ID that matched an outstanding request, the request was left pending indefinitely because the SDK has no independent request deadline in this path.
- The SDK now detects a mismatched-protocol response with a matching pending ID, removes that pending entry and rejects it with the fixed public `INVALID_MESSAGE` error; unrelated pending requests are not touched. Non-response invalid envelopes retain the existing violation-only handling.
- Added a regression test asserting the matching promise rejects safely, the pending count returns to zero and the violation callback receives only the stable `invalid-envelope` reason.
- SDK source change commit `e01c851599bf67c16f0e6877be04f1e7753743e7`, blob `38900662b6e8488819d0ec60440fab8d60070a90`; SDK test final commit `2581dfd5eb7c1fdada115e8d3c18733428deb17f`, blob `1f9ea4faba84f2cc26ce2357a28d1dfa6fd1b139`.
- Exact-head CI remains pending/unverified. The available GitHub workflow lookup returned no run for the prior source/test SHA, and the connected GitHub actions expose read/log/rerun operations but no workflow-dispatch operation. Do not claim this regression executed.
- The special-filesystem-entry validator repair and this SDK fix are committed, but both exact-head test executions are awaiting CI. Further inventory, template adversarial and lifecycle review remains open.
- No Device 1 changes, immutable contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.


## Exact-head CI #211 — inventory and lifecycle fail-closed regressions — 27 December 2026

- Exact tested source/test head: `2581dfd5eb7c1fdada115e8d3c18733428deb17f`; GitHub Actions run [#211 / 52038996705](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52038996705): **SUCCESS**, all 27 workflow steps completed.
- Complete Goal 1 Node suite: **116 tests, 116 passed, 0 failed**. The run log explicitly records both new regressions as passing: `special filesystem entries in the payload tree are rejected` (test 59) and `responses with a mismatched protocol reject the matching pending request` (test 27).
- Python Draft 2020-12 and semantic fixture checks, Diagnostics schema/privacy validation, independent Ajv, hostile ZIP corpus generation, Commons Compress strict ZIP structural probe, deferred package/streaming validation, SDK TypeScript consumer check and all starter/package/Diagnostics/compatibility smoke checks passed.
- The test-only Diagnostics package remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`; this CI does not establish Device 1 host admission or Android runtime acceptance.
- The earlier “CI pending/unverified” notes in the immediately preceding audit checkpoints are superseded by this exact-head CI #211 evidence. The documentation-only updates below are not part of the tested source/test SHA.
- PR #4 latest read-back before this documentation update: open, draft, unmerged. No Device 1 changes, contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next: continue source-tree path/race hardening and remaining archive/template adversarial parity, then complete the SDK lifecycle fail-closed review. Preserve all immutable pins and approval boundaries.


## Race-resistant payload reads and exact-head CI #213 — 27 December 2026

- Continued manifest inventory and package path review from tested source/test head `2581dfd5eb7c1fdada115e8d3c18733428deb17f`.
- Reproduced a concrete time-of-check/time-of-use exposure in package creation: after project validation, payload files were reopened by pathname. A final file or a parent directory swapped to a symlink between validation and read could redirect the builder's read.
- Added `read_project_payload()` in `tools/package_plugin.py`. It traverses from the resolved project root using directory file descriptors, `O_DIRECTORY` and `O_NOFOLLOW` for every directory component, then opens the final file with `O_NOFOLLOW`, checks the opened descriptor is a regular file, and enforces the 5 MiB limit while reading. It fails closed on platforms without the required no-follow/dir-fd primitives.
- Added a regression in `tools/test/package-cli.test.js` for both a final-file symlink and a parent-directory symlink. Both were rejected by the helper.
- Builder source commit `221c0fbe7e81ee89ffe2388af399ef7b0472810f`, blob `7bdfe70a9c80accb9b94b430ad4a64c91bd57027`; regression test commit and exact tested source/test head `83e8788638917ad2ced39e0dce5986accca65a35`, test blob `aa6e33fa09e94c2ed41216985bfbd240aa8bf4cb`.
- Exact-head CI [#213 / 52039703099](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52039703099): **SUCCESS**, all 27 workflow steps completed; Goal 1 Node suite **117 passed, 0 failed**. Log explicitly records `payload reads reject final-file and parent-directory symlink swaps` as passing (test 67). Python Draft 2020-12/semantic checks, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress strict ZIP structural probe, deferred package/streaming checks, SDK TypeScript consumer check and starter/package/Diagnostics/compatibility smoke checks passed.
- Archive-inspector parity review found its inventory equality, semantic path validation, duplicate rejection, canonical ordering, streamed size/digest checks and ZIP structural constraints already fail closed for the reviewed cases; no additional production change was justified in this pass. Further malformed archive corpus coverage remains a follow-up rather than a claim of exhaustive parser assurance.
- SDK review confirms fail-closed handling for malformed envelopes, protocol mismatch, malformed responses, lifecycle start duplication, stop/dispose, unsupported grant versions, selective revocation and cleanup errors. No new SDK defect reproduced in this pass.
- Platform limitation: race-resistant package reads require OS support for `O_NOFOLLOW`, `O_DIRECTORY` and descriptor-relative `open`; unsupported platforms fail closed rather than falling back to race-prone path reads.
- The Diagnostics package remains a local test artifact only: placeholder signature, publisher trust not evaluated, host test blocked and hostInstallable false. No Device 1 host/runtime acceptance is inferred.
- Next: continue adversarial archive path/metadata parity and universal template output-creation race review; retain SDK lifecycle review as open until broader event-ordering and hostile transport cases are complete. Immutable pins, Device 1 separation and approval boundaries remain unchanged. No signing, trust enrolment, APK build/install, deployment, publication, merge or release.

 
## Adversarial generator/archive/SDK continuation — CI #221 — 27 December 2026

- Exact tested source/test head: `85584728fbd075ad39e2f494e93abe136969ef2e`.
- Generator race review reproduced the unsafe path design: containment was checked against the resolved parent, but directory creation still used the caller's original symlink path. The generator now continues using the canonical resolved output path. A deterministic race-window regression swaps the checked symlink parent to the repository after validation and proves output remains in the original external parent; no repository output is created.
- Archive metadata parity review found that the inspector checked Unix file-type bits and slash-suffixed directory names but did not reject the DOS directory attribute in the low external-attribute byte. It now rejects that attribute, with a crafted ZIP regression whose entry name resembles a regular payload file.
- SDK lifecycle event delivery now iterates a snapshot of registered listeners and checks membership before each callback. A listener added during dispatch begins receiving events on the next event; removals still suppress callbacks not yet invoked. Added an event-ordering regression.
- Exact-head GitHub Actions [CI #221 / 52040445496](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52040445496): **SUCCESS**, all 27 workflow steps completed. SDK TypeScript consumer check passed; complete Goal 1 Node suite **120 passed, 0 failed**. Log read-back confirms the lifecycle registration-order test, DOS-directory-attribute archive test and generator symlink-parent swap test all passed.
- Python Draft 2020-12/semantic validation, Diagnostics report schema/privacy fixtures, independent Ajv, hostile ZIP generation, Commons Compress structural probe, deferred package/streaming checks and starter/package/Diagnostics/compatibility smoke checks passed.
- The local Diagnostics package remains placeholder-signed, publisher trust not evaluated, host test blocked and `hostInstallable=false`. CI is Device 2 local/CI evidence only and does not establish Device 1 host/runtime or physical-device acceptance.
- Exact tested source/test head: `85584728fbd075ad39e2f494e93abe136969ef2e`. Both authoritative documents were updated and read back after CI #221. PR #4 remains **open, draft and unmerged**. Device 1 remains untouched. No contract migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next: continue deeper archive path/metadata and SDK lifecycle/re-entrancy review; keep the immutable contract pins and Device 1 ownership unchanged.

 
## Adversarial archive and SDK re-entrancy checkpoint — CI #228 — 27 December 2026

- Exact tested source/test head: `ecd30db37e6b1350d7cda22d56b20a989789b67a`.
- SDK re-entrancy defect reproduced by callback-order reasoning and regression: a lifecycle listener synchronously causes the transport to emit another event while the current event is still being delivered. Immediate nested dispatch let later listeners observe the newer event before the current event. SDK receive now queues incoming messages and processes them FIFO after the active event's listener delivery completes. Regression confirms both listeners see `lifecycle.start` before either sees `lifecycle.host_state_changed`.
- Archive parity review found that inspection validated central-directory metadata but did not explicitly compare each local file header. Inspector now checks every local header (including manifest and publisher metadata entries) against the central directory: signature, flags, compression method, decoded filename, CRC, compressed/uncompressed sizes, local extra-field structure/ZIP64, and data bounds before the central directory. Crafted regressions mutate local flags, compression, CRC and filename; all are rejected.
- Exact-head GitHub Actions [CI #228 / 52041298223](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52041298223): **SUCCESS**, all 27 workflow steps completed; Goal 1 suite **122 passed, 0 failed**. SDK re-entrant event-ordering regression passed; local/central ZIP metadata mismatch regression passed. Python Draft 2020-12/semantic checks, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress strict structural probe, deferred package/streaming checks and starter/package/Diagnostics/compatibility smoke checks passed.
- An intermediate exact-head run #226 failed because the local-header regression mutated the manifest (a root entry) while the first implementation only validated payload headers. The fix moved local-header validation to every archive entry. Run #227 then exposed an assertion-order regression: central encryption flags should retain their specific rejection before local/central mismatch is reported. Validation order was corrected; #228 is the successful final exact-head verification. No failed run is represented as a pass.
- Diagnostics remains a local test artifact: placeholder signature, publisher trust not evaluated, host test blocked and `hostInstallable=false`. CI is Device 2 evidence only and does not establish Device 1 host/runtime or physical-device acceptance.
- PR #4 remains **open, draft and unmerged**. Device 1 remains untouched. No contract migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next: continue malformed ZIP local/central parity (including local extra-field and offset edge cases), hostile transport/re-entrancy and SDK lifecycle teardown behavior. Preserve immutable contract pins and Device 1 ownership.


## ZIP local-entry overlap and malformed-extra hardening — CI #230 — 27 December 2026

- Exact tested source/test head: `69fabf2bc964b7f2619eddace8aed53e047bf14a`.
- The non-extracting inspector now records each local entry's complete local-header plus compressed-data range and rejects overlapping local-entry ranges before reading manifest or payload content.
- Added hostile archive regressions for a second valid local header embedded inside another entry's data, a truncated local extra-field header, and a local extra-field declared length exceeding the available bytes. The overlap case and both malformed-extra cases are rejected by the inspector.
- The first attempt, CI #229 / `52042087095`, completed with 122 passed / 1 failed. The sole failure was a test-fixture offset error: the malformed-extra mutator wrote into filename bytes rather than after the variable-length local filename. The inspector correctly rejected the filename mismatch. The overlap regression passed. The fixture offset was corrected; no production repair was needed for this failure.
- Exact-head CI [run #230 / 52042207666](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52042207666): **SUCCESS**, all 27 workflow steps passed; Goal 1 suite **123 passed, 0 failed**. Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, SDK TypeScript check and starter/package/Diagnostics/compatibility smoke checks passed.
- SDK review covered FIFO re-entrant event ordering, stop/dispose state, pending-request rejection, listener removal/addition during dispatch, and late transport messages. Existing regressions cover the verified behaviours; no additional SDK defect was reproduced in this pass, so no speculative SDK change was made.
- Latest tested source/test head remains `69fabf2bc964b7f2619eddace8aed53e047bf14a`. Documentation commits below are not claimed as separately executed source/test heads.
- PR #4 remains **open, draft and unmerged**. Device 1 remains separate; no host acceptance is inferred. No contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next bounded review: continue SDK hostile transport and teardown/late-message cases against the existing contract, and audit ZIP offset/prepended-data and local/central ZIP64 parity edges. Repair only reproducible defects and rerun exact-head CI.


## SDK late-response-after-disposal regression — CI #231 — 27 December 2026

- Added a focused SDK transport regression retaining the host callback after unsubscribe, disposing the client with one outstanding panel request, then delivering a valid late response. The request remains rejected with `SESSION_CLOSED`, the client stays inactive, outstanding count remains zero, the callback does not throw, and the fixed `unknown-or-late-response` diagnostic is recorded.
- No SDK production-code change was needed; the existing disposal and late-response handling passed the adversarial case.
- Exact tested source/test head: `f51afa5ef98112959a64c30b1015e0d34ed457fc`.
- Exact-head CI [run #231 / 52042386910](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52042386910): **SUCCESS**, all 27 workflow steps passed; Goal 1 suite **124 passed, 0 failed**. Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, SDK TypeScript check and all starter/package/Diagnostics/compatibility smoke checks passed.
- Previous CI #230 remains successful on ZIP local-entry overlap and malformed-extra-field regressions: 123 passed, 0 failed. CI #229's single failure was the corrected test-fixture offset issue documented above.
- PR #4 remains **open, draft and unmerged**. Device 1 remains separate; no host acceptance is inferred. No contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next bounded review: extend hostile SDK transport cases around callback exceptions, send-response re-entrancy and teardown ordering; continue ZIP offset/prepended-data and local/central ZIP64 parity review. Preserve existing protocol semantics and change production code only for reproduced defects.



## ZIP prepended-offset rejection and hostile SDK send re-entrancy — CI #232 — 27 December 2026

- Exact tested source/test head: `398b1b4244b481c23603129beffc6deaaa6f25e5`.
- Archive offset review found the inspector accepted a structurally valid ZIP with arbitrary bytes prepended when all central-directory local-header offsets were adjusted consistently. This is outside the canonical package emitted by the Device 2 builder. The inspector now rejects a non-zero offset for the first local entry.
- Added a regression that prepends a marker, adjusts the EOCD central-directory offset and each central-directory local-header offset, verifies the resulting ZIP remains structurally parseable, and confirms inspection rejects it specifically as prepended data.
- SDK hostile transport regressions cover a synchronous `lifecycle.stop` during `send` followed by a late re-entrant response (the request remains `SESSION_CLOSED`, pending count is zero, and the late response is diagnosed), plus a valid synchronous response followed by a transport throw (the response settles once). Existing SDK production logic passed; no speculative SDK production change was made.
- Exact-head GitHub Actions [CI #232 / 52042813273](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52042813273): **SUCCESS**, all 27 workflow steps completed; complete Goal 1 suite **127 passed, 0 failed**. New regressions passed as tests 50, 51 and 83. Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP corpus, Commons Compress strict ZIP structural probe, deferred package/streaming validation, SDK TypeScript check and starter/package/Diagnostics/compatibility smoke checks passed.
- Diagnostics remains a local test artifact only: placeholder signature, publisher trust not evaluated, host test blocked and `hostInstallable=false`. CI is Device 2 evidence only; no Device 1 host/runtime or physical-device acceptance is inferred.
- PR #4 remains **open, draft and unmerged**. Device 1 remains separate. No contract/schema/fixture migration, signing, trust enrolment, APK build/install, deployment, publication, merge or release.
- Next bounded review: verify local/central ZIP64-extra parity and remaining offset/record-boundary edge cases; continue SDK callback-exception, unsubscribe/dispose re-entrancy and late-message ordering tests. Preserve immutable contract pins and only change production code for reproduced defects.
