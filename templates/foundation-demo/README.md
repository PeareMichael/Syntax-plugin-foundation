# Generic SYNTAX Foundation Demo

This is a local SDK demonstration template, not a canonical SYNTAX reference plugin and not a host-installable package.

It demonstrates:
- requesting a coarse health summary;
- a private-storage write/read/delete round trip using an ephemeral namespaced key;
- a host-rendered panel containing only bounded pass/fail categories;
- stable error-code categorisation without exposing arbitrary host error messages.

The project requests `ui.panel.present`, `storage.private` and `health.summary.read` v1. Requests are not grants; the host may deny any capability. The demo performs no network access, browser-data access, repair, background work or persistent user-data collection.

The exported `runFoundationDemo(client)` function is invoked by a caller that supplies the SDK client. The draft contract does not define the Android host's concrete plugin entrypoint or transport bootstrap. A fake transport test is not a real SYNTAX host test.

The canonical Plugin Sandbox Self-Test ID and canonical reference plugin remain gated by Device 1's host/runtime, trust and package-admission readiness. This generic example intentionally uses an `org.example.*` identity instead.
