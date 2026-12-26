# SYNTAX Universal Diagnostics — local test candidate

**Status:** Device 2 plugin-side candidate; simulated/local tests only  
**Plugin ID:** `org.example.syntax.universal-diagnostics` (**development placeholder**)  
**Publisher ID:** `org.example.syntax.development` (**development placeholder; not enrolled or trusted**)  
**Capability:** `diagnostics.report.present` v1 only  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`  
**Contract:** `syntax.plugin-host 0.2.0-draft`; protocol `syntax.plugin/1`; host API `1.1.0`

This candidate exposes `runUniversalDiagnostics(client, options)`. A caller invokes it after an explicit user action and supplies the SDK client. It asks the host to present a privacy-filtered report at `overview` or `detailed` level. The plugin receives only an opaque report ID and an accepted acknowledgement; it never receives report contents.

The candidate intentionally does not define a host entrypoint, transport bootstrap, bridge, permission UI, package installer or publisher trust flow. The proposed SDK transport remains an adapter contract only until Device 1 supplies and verifies the actual host mapping.

## Local checks

From the repository root:

```sh
node --test tools/test/universal-diagnostics.test.js
npm run verify:goal1
```

The tests use a fake/local transport and are labelled **SIMULATED / LOCAL ONLY**. They do not prove Android host behaviour.

## Package boundary

The project manifest declares only `diagnostics.report.present` v1. Any package generated through the repository CLI must use the explicit test-only placeholder-signature option. Such an archive is **not signed**, **not trusted**, and **not host-installable**. Do not install or distribute it.

No network, filesystem, browser data, cookies, credentials, background polling, telemetry, automatic retry, automatic repair or private report contents are accessed.
