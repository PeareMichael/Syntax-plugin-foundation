# Device 2 SDK lifecycle-listener resource hardening — 28 December 2026

## Finding

The SDK already bounded pending requests and inbound transport messages, but the onLifecycle API retained an unlimited number of distinct plugin callback functions in a per-client Set. A plugin could register callbacks repeatedly and retain unbounded closure state for the life of a session. A second retention gap existed after a normal lifecycle.stop: the client became terminal, but existing listeners remained in the Set until explicit dispose().

## Changes

1. Added MAX_LIFECYCLE_LISTENERS = 64 per client.
2. Re-registering the same function does not consume an additional slot because the backing Set is identity-based.
3. Registration of a 65th distinct listener throws SyntaxPluginError with fixed code RESOURCE_LIMIT and a fixed message; no existing listener is removed and the session remains active.
4. Unsubscribing releases the slot for a new listener.
5. On lifecycle.stop, the SDK first dispatches the terminal event to the current listener snapshot, then clears the listener Set. New registrations after stop continue to return the existing inert unsubscribe callback.
6. The TypeScript API declaration documents the 64-distinct-listener limit.

## Regression evidence

- Listener bound/slot reuse: source/test commit f008f68dde0012f96fdd2c5daeba242c14255668; CI #337 / 52197448421: 165 passed, 0 failed, 0 skipped.
- Terminal stop delivery and release: source/test commit 994895516b41ad41f515d50e8a98f5ae5cc39bbb; CI #338 / 52197590509: 166 passed, 0 failed, 0 skipped.
- CI #338 also passed Python Draft 2020-12/semantic validation, Diagnostics schema/privacy fixtures, independent Ajv, hostile ZIP generation, Commons Compress structural checks, deferred package/streaming validation, full Goal 1 npm tests, template/package smoke and deterministic package reproduction.
- Exact final source blob: 4ad8a5906b9b4e3466a13287aca031b848435fec.
- Exact final test blob: a6419be8ee1bbc61263c15bc92b8cb35d8e42ce6.
- Exact API declaration blob: 982bf44aca94c71d7a554e9ac5ad49f426baefde.

## Scope and evidence boundary

This is SDK/plugin-side resource and callback-lifecycle hardening. It does not add a host capability, change the protocol or API version, alter package limits, or establish Android host behavior. Universal Diagnostics remains a local test package with SHA-256 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c, placeholder signature, publisher trust not evaluated, host test blocked and hostInstallable=false.

Device 1 remains incompatible at the latest audited PR #27 head: Host API 1.0.0 and no diagnostics.report.present@1 catalogue/handler. PR #20 remains draft/unaccepted; device inventory, sandbox probe and physical-device lifecycle/revocation/install/run/diagnose/stop/remove evidence remain outstanding. Matched Gate B NOT READY; SM-02 HOLD.

No production contract migration, host integration, signing, installation, trust enrolment, publication, merge, release or deployment was performed.
