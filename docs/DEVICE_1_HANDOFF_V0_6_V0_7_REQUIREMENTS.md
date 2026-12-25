# Device 1 Handoff — V0.6 Closeout and V0.7 Host Integration Requirements

**Prepared by:** Device 2 — SYNTAX Plugin Foundation
**Date:** 25 December 2026
**Repository:** `PeareMichael/Syntax-plugin-foundation`
**Handoff branch:** `device-2/v0.7-host-recheck-2026-12-25`
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`
**Contract:** `syntax.plugin-host 0.2.0-draft`
**Protocol:** `syntax.plugin/1`
**Package format:** `syntax-plugin-zip/1`
**Host API declared by pinned contract:** `1.1.0`

## Executive status

- **V0.6 local framework candidate: VERIFIED COMPLETE.** Do not reopen or rewrite it merely to make another version label. Its exact closeout evidence is recorded below.
- **V0.6 real SYNTAX host acceptance: NOT COMPLETE.** This is a Device 1 dependency, not a failed V0.6 local test.
- **V0.7 host integration: BLOCKED pending concrete Device 1 implementation evidence.** No host adapter will be written against a guessed API.
- **Goal 1: INCOMPLETE** until the exact test package passes the real host admission and lifecycle acceptance path.

This handoff asks Device 1 to provide the host-owned implementation and test evidence. It does not ask Device 1 to repeat Device 2's completed SDK/package work.

---

# Part A — V0.6: what is complete and what remains

## A1. Verified V0.6 baseline

The authoritative V0.6 closeout is:
`docs/cycles/CYCLE_5_V0_6_CLOSEOUT.md`

It records:
- Tested source commit: `c15180040f932e2a6a00ef3ed3b2894c73c16fe4`.
- Successful CI run: [51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100).
- Full local gate: `npm run verify:goal1` — PASS.
- Local handoff verifier: `PASS_LOCAL_HANDOFF`.
- 59 tests, zero failures.
- Strict TypeScript SDK declaration consumer: PASS.
- Starter create/validate smoke: PASS.
- Demo create/validate/package/inspect/compatibility-report smoke: PASS.
- Cross-process and cross-working-directory package reproducibility: PASS.
- Post-create cleanup fault-injection tests: PASS.
- Contract/schema/Ajv/JCS/44-case hostile ZIP reference checks: PASS.
- Fixture-set Git blob: `6cd090451842b570551f11acedbfa0e1605712de`.
- Generic demo package SHA-256: `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.

The five cycle closeout records identify the following evidence:
- Cycle 1 / V0.2: run 51715059227; 32 tests, zero failures.
- Cycle 2 / V0.3: run 51715929455; 44 tests, zero failures.
- Cycle 3 / V0.4: run 51716699463; 51 tests, zero failures; actual host test blocked.
- Cycle 4 / V0.5: run 51717022290; 55 tests, zero failures.
- Cycle 5 / V0.6: run 51717367100; 59 tests, zero failures.

## A2. V0.6 remaining actions

Device 2 considers the local V0.6 work complete. The remaining V0.6 acceptance work is specifically host-side:

1. Device 1 identifies the actual host runtime and plugin entrypoint/bootstrap.
2. Device 1 identifies the concrete bridge/transport API and session ownership.
3. Device 1 implements or identifies the host's package admission and test-install route.
4. Device 1 demonstrates host-side capability enforcement and lifecycle handling.
5. Device 1 provides an executable host-backed test route and exact supported build/runtime target.
6. Device 2 maps the real host API against the existing SDK boundary and records any mismatch.
7. After compatibility review, run the real package lifecycle test in Part C below.
8. Record exact host build/commit, test environment, package SHA-256, test output and result in the compatibility matrix and closeout.

**Important:** the generic V0.6 demo package is explicitly not installable/trusted. It uses a 64-byte zero placeholder, not a cryptographic signature. Its digest above is useful for local reproducibility only. It must not be passed off as a trusted installable artifact.

## A3. What Device 1 does not need to redo

Unless a regression or changed source makes it necessary, Device 1 does not need to:
- Re-run or recreate the five Device 2 improvement cycles.
- Reimplement Device 2's SDK, CLI, manifest validation or deterministic package tooling.
- Treat the 59 passing tests as a host integration pass.
- Change the immutable contract snapshot to make an assumed interface fit.
- Create or share signing secrets with Device 2.

---

# Part B — V0.7: exact Device 1 evidence required to unblock integration

Please provide the following from the actual Device 1 repository. For every item, include the exact branch, commit SHA, source path/symbol and test command or test result. A roadmap, mock, proposed API or branch name alone is not implementation evidence.

## B1. Runtime and plugin entrypoint

Provide:
- Runtime engine and exact version/build.
- Supported plugin code/module format and loading mechanism.
- Actual plugin entrypoint path and invocation signature.
- Bootstrap order: when the entrypoint is called relative to lifecycle start.
- Teardown/termination mechanism and guarantees.
- Supported Android/API/device/emulator target, if applicable.

Acceptance evidence: a real host-owned test launches a minimal plugin entrypoint and proves teardown. Clearly label any simulator-only result.

## B2. Actual host bridge / transport

Provide:
- Concrete host API/class/interface used by a plugin to send requests and receive responses/events.
- Exact request, response and event envelope shapes as implemented.
- Serialization format, encoding and message-size limits.
- Request ID preservation and duplicate/unknown/late response behaviour.
- Session creation, identity, ownership and routing rules.
- Host-disconnect, restart, timeout and cancellation behaviour.
- Whether the bridge is per plugin instance and how cross-plugin routing is prevented.

Acceptance evidence: source plus an executable host-backed test proving one plugin session receives only its own messages, with request/response correlation working under concurrent and out-of-order responses.

## B3. Host-side capability and permission authority

Provide:
- Where requested capabilities are displayed and where the user grants or denies them.
- The host-owned source of truth for granted capabilities.
- Exact enforcement point for every privileged request (not merely SDK-side checks).
- Permission-change/revocation event implementation and delivery guarantees.
- Behaviour for a privileged request already in flight when permission is revoked.
- Default-deny behaviour for unknown capabilities, versions and methods.

Acceptance evidence: host-backed tests prove denial when no grant exists, denial of a forged direct bridge request that bypasses SDK checks, and revocation stops/rejects privileged work. Include the exact test names and outputs.

## B4. Package admission and test-install route

Provide the actual route used to select/transfer a Device 2 package into the host, including:
- Supported package path/source and maximum package size.
- Host-side archive structure and manifest validation entrypoint.
- Digest calculation and the exact digest recorded for the selected package.
- Signature verification implementation and trust-state decision, if implemented.
- Publisher key enrolment/revocation source of truth, if implemented.
- User consent/confirmation screen or explicit test-only admission policy.
- Install staging, failure cleanup, atomic activation/rollback and uninstall cleanup.
- How the host prevents an untrusted package from being started.

Acceptance evidence: a real host test admits or rejects a package for a recorded reason, displays identity/capability consent where applicable, and demonstrates that a rejected/untrusted package cannot execute.

If signing/trust is not implemented, state that explicitly and provide a safe, host-controlled test-only path. Do not treat the Device 2 placeholder signature as valid.

## B5. Host lifecycle and privileged API behaviour

Provide actual implementation and tests for:
- Start and session context delivery.
- Stop and runtime termination.
- Permission change and revocation.
- Host state change and update-pending events, where supported.
- Panel presentation.
- Health summary.
- Private storage get/put/delete, including namespace isolation and uninstall cleanup.
- Diagnostics report presentation, consent and redaction.
- Request deadlines, cancellation and pending-request cleanup.

Acceptance evidence: source/API mapping and host-backed contract tests for each supported method/event. Mark unsupported contract methods explicitly; do not silently claim them implemented.

## B6. Runnable host test instructions

Provide one reproducible test route with:
- Exact repository branch and commit.
- Build/test prerequisites and commands.
- Emulator/device and Android/API version.
- How to provide the exact Device 2 test artifact.
- How to inspect logs/results without exposing secrets or private data.
- Expected pass/fail output.
- Any manual user action required.

Acceptance evidence: Device 1 runs the host test and supplies the raw or linked test result plus exact source/build provenance. A source review alone is not a runtime test.

---

# Part C — Joint V0.7 integration sequence after B1–B6 arrive

1. **Freeze evidence:** Device 2 records Device 1 branch/commit, runtime version, host API symbols and test harness commit.
2. **Map interfaces:** Complete every row in `docs/V0_7_CONDITIONAL_HOST_ADAPTER_MAPPING.md` with source paths, symbols and test references. Each row is CONFIRMED, MISMATCH or BLOCKED.
3. **Resolve contract differences:** Keep the accepted snapshot immutable. Device 1 owns any canonical contract proposal. No Device 2-side copied schema edits or silent protocol changes.
4. **Agree adapter design:** Device 2 proposes the smallest SDK-side adapter required by the confirmed host bridge. Device 1 reviews compatibility before implementation.
5. **Implement on Device 2 branch:** Keep host implementation in Device 1 and SDK/adapter implementation in Device 2. Add tests for every confirmed mapping and regression.
6. **Run local regression:** On the exact Device 2 integration commit, run `npm run verify:goal1`; record all output, failures, skips and commit SHA.
7. **Run real host-backed tests:** Use the exact host test route and exact package digest. Do not substitute fake transport tests for host evidence.
8. **Complete lifecycle acceptance:** Test the same package through admission/consent → install → start → interaction → diagnostics → stop → remove. Record each result separately.
9. **Publish compatibility evidence:** Record Device 1 commit, Device 2 commit, contract source pin, fixture blob SHA, package SHA-256, host build/environment and CI/test URLs.
10. **Close V0.7 only on evidence:** If any required host operation is unavailable or fails, retain the blocker and do not claim Goal 1 complete.

## Minimum real lifecycle acceptance record

| Step | Required evidence |
|---|---|
| Package selected | Exact artifact identity and SHA-256 |
| Admission | Host validation result and rejection reason, if rejected |
| Consent | User-visible identity/capability confirmation or documented test-only policy |
| Install | Host result, installed version and storage/staging outcome |
| Start | Runtime launch and session-start evidence |
| Interaction | Successful supported plugin-to-host request and response |
| Permission denial/revocation | Host-side enforcement test evidence |
| Diagnostics | Report accepted/presented with consent and redaction behaviour |
| Stop | Lifecycle stop and runtime termination evidence |
| Remove | Uninstall result and plugin data cleanup evidence |

---

# Part D — Ownership, safety and handoff response format

## Ownership

**Device 1 owns:** Android host, runtime, plugin loading, transport, session isolation, admission, trust, permissions, lifecycle, host UI, host test harness and real installation/removal evidence.

**Device 2 owns:** SDK and plugin-side adapter, sample plugins, package tooling, plugin conformance tests, compatibility mapping/report and reproducible test artifacts.

Neither device should silently take over the other's source ownership.

## Approval and safety boundaries

- Do not merge to main or protected branches without explicit approval.
- Do not sign/publish packages, enrol publishers, create/transfer secrets or establish production trust without explicit approval.
- Do not build/install APKs or perform emulator/physical-device installation without the required explicit approval.
- Do not deploy, release, spend money, delete branches or rewrite history.
- Keep all test packages untrusted unless the actual host verifies and authorises them.
- Do not include credentials, private keys, tokens or sensitive user data in handoff logs.
- A mock, simulator, local SDK test or contract schema pass must never be described as a real Android host pass.

## Device 1 reply checklist

Please return:
1. Host repository branch + exact commit.
2. Runtime and entrypoint source paths.
3. Bridge/transport source path and actual API.
4. Session and capability enforcement source paths.
5. Package admission/test-install source paths.
6. Host test command, environment and test output.
7. Exact missing items or blockers, if any.
8. Whether a safe test-only install route is available now.

## Final status rule

- V0.6 local candidate: **VERIFIED COMPLETE** (existing evidence retained).
- V0.6 host acceptance: **BLOCKED until Part B evidence and Part C lifecycle test**.
- V0.7 host integration: **NOT STARTED against a real host API; preparation only**.
- Goal 1: **INCOMPLETE** until the actual host lifecycle acceptance passes.

This document is a technical handoff and evidence request. It does not approve a contract change, production signing/trust, installation, merge, release or deployment.
