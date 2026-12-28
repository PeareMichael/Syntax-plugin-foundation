# Universal SYNTAX Plugin Foundation Template

This is the canonical reusable local authoring starter for SYNTAX plugins. The CLI's `universal` template uses this source and shared manifest-generation path. The historical `minimal` template name remains a backward-compatible alias.

- `plugin/main.js` contains a tiny SDK-backed example behaviour.
- A plugin can supply its own entry source while retaining the same generated manifest, metadata, payload inventory, validation and package conventions.
- Capability declarations can be selected from the immutable local capability catalogue; the generator rejects unknown IDs/versions and duplicate IDs.
- Requested capabilities are declarations only; the host grants none by default.

The current draft host contract does not define a concrete plugin entrypoint bootstrap or transport binding. The sample therefore exports `showWelcome(client)` for an adapter to invoke; it does not claim to be directly executable by the Android host.

All generation, validation and package inspection are local developer tooling. A test-only placeholder-signed archive is untrusted and not host-installable.
