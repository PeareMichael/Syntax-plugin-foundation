# Minimal SYNTAX plugin starter

This is an unsigned local authoring starter. It is not a signed package or a host-installable plugin.

- `plugin/main.js` contains a tiny SDK-backed behaviour.
- `manifest.json` is generated from the project metadata and exact payload inventory.
- Requested capabilities are declarations only; the host grants none by default.

The current host contract does not define a concrete plugin entrypoint bootstrap or transport binding. The sample therefore exports `showWelcome(client)` for an adapter to invoke; it does not claim to be directly executable by the Android host.
