# Device 2 — Universal Plugin Foundation: Autonomous Completion Milestone

Date: 2026-12-26
Owner: Device 2
Repository: PeareMichael/Syntax-plugin-foundation
Workstream: Reusable plugin foundation, SDK, tooling and reference Diagnostics plugin

## Mission

Finish the universal, reusable plugin development foundation and produce a reproducible, integration-ready Diagnostics reference package for the SYNTAX Android host. The template is the standard for all future SYNTAX plugins, not a Diagnostics-only scaffold.

Device 2 is the plugin-side development environment. It does not own the Android host, installation authority, publisher trust decisions, host permissions, production runtime or authoritative host execution evidence.

## Start point

Start with a fresh audit of this repository and its relationship to the Device 1 host:

1. Record the exact branch, HEAD commit, working-tree state available to the agent, open relevant PRs and CI status.
2. Read the existing universal foundation/Diagnostics handoff, template, SDK, tooling, fixtures, local harness, report schema and publisher-interface contract.
3. Recover the actual Device 1 accepted production contract from its authoritative repository records. Treat draft contract versions and candidate APIs as non-authoritative until Device 1 explicitly pins/accepts them.
4. Reconcile the previously reported local-foundation completion against live files and executed tests. Do not assume a prior 100% local estimate proves the acceptance criteria below.
5. Produce a gap matrix mapping each remaining requirement to implementation, conformance test and evidence.

## Autonomous execution sequence

Proceed independently in dependency order, making routine implementation and sequencing decisions autonomously:

1. **Contract pin and compatibility:** Pin the exact accepted host contract and supported version in the plugin foundation. If Device 1 has not accepted a production contract, record the blocker and continue contract-independent work; do not silently create or migrate host APIs.
2. **Universal template:** Complete the reusable manifest/package conventions, SDK surface, lifecycle declarations, capability declarations, bounded messaging/session/error semantics, diagnostics hooks/result model, test harness and conformance suite.
3. **Template reuse proof:** Build and test a minimal non-Diagnostics example plugin using only the documented template and SDK. This proves the foundation is genuinely reusable.
4. **Diagnostics reference plugin:** Rebuild or reconcile Universal Diagnostics so it is an ordinary conforming plugin built on the universal template, not a privileged special case. Ensure it can orchestrate the agreed system checks through declared interfaces without claiming host authority.
5. **Package validation and fixtures:** Complete deterministic package construction, structural/schema validation, fixtures and negative tests. Record reproducible package hashes and reject malformed or unsupported inputs.
6. **Report contract:** Finalise the sanitised report schema, redaction rules, stable result identifiers, evidence/provenance fields and bounded result semantics. Keep secrets, tokens, private keys and unnecessary personal data out of reports.
7. **Host publisher interface:** Specify and test the host-mediated GitHub/report-publisher interface and its failure semantics. Plugins must not receive GitHub credentials or perform privileged direct publication. Provide contract/conformance tests only; Device 1 implements the host-side authority.
8. **Conformance and CI:** Run the full plugin-side test suite, template conformance tests, minimal-example tests, Diagnostics tests, package validation and CI. Fix failures and record exact commands/results.
9. **Integration handoff:** Produce the package and exact compatibility metadata Device 1 needs. Include package digest, contract pin, schema/fixture hashes, source commit and test evidence.

## Finish point — plugin foundation integration-ready

This workstream is complete only when all of the following are evidenced:

- The universal template and SDK define the shared plugin conventions and safe lifecycle/capability/message/report boundaries.
- A minimal non-Diagnostics plugin and Universal Diagnostics both conform to the same reusable foundation.
- Package construction and validation are deterministic and covered by positive and negative tests.
- The report schema and redaction rules are versioned, documented and tested.
- The host-mediated publisher interface is documented and covered by plugin-side contract/conformance tests, without secrets or direct plugin-held GitHub credentials.
- The full plugin-side test suite and CI pass on the recorded commit.
- A reproducible integration handoff contains exact repository, branch, commit, contract version, package filename and SHA-256 digest, schema/fixture hashes, test commands/results, known limitations and the Device 1 integration instructions.

## Explicit boundaries

- Device 2 does not implement or claim Android host installation, host permission enforcement, publisher trust enrolment, secure host rollback, production runtime, broker enforcement or host-side report validation/storage.
- Local harnesses, mocks and CI are plugin-side evidence only. They must never be labelled as real Device 1 host tests or physical-device acceptance.
- Placeholder signatures or development identities must be clearly labelled untrusted and must not be described as production-signed or host-installable.
- Do not put secrets, signing private keys, GitHub tokens or host credentials in the repository, package, fixtures, reports or plugin runtime.
- Do not modify Device 1's repository or silently change the host contract. Submit proposed changes as versioned candidates and wait for explicit host acceptance.
- Do not merge, release, publish externally, build/install APKs or perform device testing as part of this workstream.

## Device 1 integration handoff

Supply Device 1 with the package artifact and digest, exact contract/schema pins, manifest/capability declarations, required permissions, lifecycle/message expectations, report schema and redaction contract, conformance results, and known incompatibilities. Device 1 alone decides trust, admission, consent, installation and execution.

## Completion report

Record: start commit; final commit; changed paths; contract pin and source of acceptance; package digest; schema/fixture hashes; test commands and actual results; CI links/status; template-reuse proof; Diagnostics conformance; known limitations; and exact handoff instructions. Mark each requirement PASS, FAIL or BLOCKED with evidence. Never infer completion from a percentage alone.
