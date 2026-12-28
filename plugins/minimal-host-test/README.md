# SYNTAX Minimal Host-Test Plugin

**Status:** Device 2 local/test candidate only  
**Plugin ID:** `org.example.syntax.host-test` (development placeholder)  
**Publisher ID:** `org.example.syntax.development` (development placeholder; not enrolled or trusted)  
**Requested capability:** `ui.panel.present@1` only  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f` (`syntax.plugin-host 0.2.0-draft`, Host API `1.1.0`)

This is the smallest non-Diagnostics plugin used to prepare the SYNTAX host integration test. The exported `runMinimalHostTest(client)` function makes one host-rendered panel request through the SDK client supplied by its caller. It does not define a host entrypoint, bootstrap, transport, permissions UI, trust flow, installer or runtime.

The package smoke creates a test-only archive, validates and inspects it, then verifies byte-for-byte reproducibility. The archive uses a placeholder signature and is **not signed, trusted or host-installable**. Do not install or distribute it.

Local unit and smoke tests are not Android host evidence. Real install → start → interact → diagnose → stop → remove remains **BLOCKED — Device 1 dependency** until Device 1 supplies an accepted contract, actual host bridge/runtime, trust/admission/consent path and controlled test-install route.
