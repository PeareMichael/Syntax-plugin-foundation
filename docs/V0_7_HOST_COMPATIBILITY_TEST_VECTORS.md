# V0.7 — Host-Independent Compatibility Test Vector Plan

**Baseline:** V0.6 tested source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`
**SDK contract:** `syntax.plugin/1`
**Status:** TEST PLAN ONLY — these vectors have not been executed against a Device 1 host.
**Purpose:** Prepare a traceable host test matrix without inventing transport/runtime APIs.

## Test execution rules

- Execute these cases only in the real Device 1 host harness after its API and test route are supplied.
- A local fake transport may be used for SDK regression tests, but its results must be labelled SDK-unit tests, never host integration.
- Record host repository branch/commit, host APK digest/build ID, runtime version, test device, plugin package digest and test output for every host run.
- Negative cases must be observed at the host boundary, not merely rejected by the Device 2 SDK.
- Use test-only identities and synthetic data. Never include secrets or production signing material.

## Prepared vectors

| ID | Scenario | Stimulus | Required host-side observation | Current status |
|---|---|---|---|---|
| HV-01 | Valid session start | Admit one test plugin and start it through the real host. | Host creates one isolated session; entrypoint/start ordering and session binding match the documented contract. | WAITING FOR HOST |
| HV-02 | Missing capability | Send a privileged method without a grant, including a direct transport request that bypasses SDK methods. | Host denies it with the agreed protocol error; no privileged side effect occurs. | WAITING FOR HOST |
| HV-03 | Revocation during request | Revoke a capability while a request is outstanding. | Host blocks subsequent use and applies the agreed cancellation/settlement rule to in-flight work. | WAITING FOR HOST |
| HV-04 | Cross-session response | Use two isolated test sessions and attempt to route a response/event to the other session. | Host prevents cross-session delivery and storage access. | WAITING FOR HOST |
| HV-05 | Correlation under concurrency | Issue multiple requests and return responses out of order. | Host preserves request IDs and routes each response to its originating session/request. | WAITING FOR HOST |
| HV-06 | Duplicate/unknown/late response | Deliver duplicate, unknown-ID and late response cases through the host test seam. | Host applies documented rejection/ignore behaviour; no other request is resolved. | WAITING FOR HOST |
| HV-07 | Malformed envelope/parameters | Send unsupported protocol, malformed envelope, unknown method and invalid parameters directly to host. | Host rejects before privileged work; errors follow the agreed envelope and do not disclose internals. | WAITING FOR HOST |
| HV-08 | Deadline and cancellation | Hold a request beyond the agreed deadline, then deliver a late response. | The agreed owner enforces deadline/cancellation; pending capacity is released; late response cannot complete a different request. | BLOCKED — SEC-01 |
| HV-09 | Host disconnect/restart | Disconnect or restart the host with requests pending. | Pending work settles predictably; reconnect/session restoration follows a documented policy, without silently replaying non-idempotent actions. | WAITING FOR HOST |
| HV-10 | Quota enforcement | Exceed message-size, rate, concurrency, storage and execution limits via direct host requests. | Host enforces published quotas independently of SDK checks and reports bounded errors. | WAITING FOR HOST |
| HV-11 | Stop/update/crash cleanup | Stop, update or crash a plugin with requests and listeners active. | Host terminates the session, revokes access, releases resources and prevents post-stop requests. | WAITING FOR HOST |
| HV-12 | Diagnostics privacy | Request overview and detailed diagnostics with synthetic sensitive markers in test logs. | Host obtains any required consent, redacts configured markers, keeps report contents host-owned and returns only the agreed opaque result. | WAITING FOR HOST |
| HV-13 | Package admission and consent | Submit malformed, untrusted and valid test packages through the approved host admission path. | Host rejects invalid/untrusted packages and obtains explicit user consent before installation. | BLOCKED — TRUST/INSTALL PATH |
| HV-14 | Full lifecycle | Install, start, interact, request diagnostics, stop and remove a properly trusted test plugin. | Every step succeeds on the real host; package digest, host build and device evidence are recorded. | BLOCKED — HOST + APPROVALS |

## Evidence record template

For each executed case, record:

- Test ID and date/time.
- Device 1 repository branch and exact commit.
- Host APK filename, version/build identifier and SHA-256.
- Runtime engine/version and host test harness version.
- Device model/OS/API level or explicitly identified test environment.
- Plugin package identifier/version and SHA-256.
- Exact test command/procedure and raw result/artifact reference.
- Expected versus observed result, including failure details.
- Whether the result is SDK-unit, host-integration or physical-device evidence.

## Exit criteria

- Every host-dependent test is run against the actual Device 1 host, not a mock.
- Security-negative tests demonstrate denial at the host boundary.
- Timeout ownership and semantics are decided before HV-08 can pass.
- Package trust and user-consent rules are approved before HV-13/HV-14.
- No case is marked PASS without retained raw evidence and immutable source/build identifiers.

**No tests were executed by this document.** It is a preparation artifact only; V0.7 host integration and Goal 1 remain incomplete.
