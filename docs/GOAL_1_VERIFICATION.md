# Goal 1 Local Verification Gate

Run the complete Device 2 verification with:

```sh
npm run verify:goal1
```

The command performs, in order:

1. `tools/verify_handoff.py` verifies the local immutable contract descriptor, exact contract source pin, fixture-set Git blob SHA, referenced schema/fixture files, hostile archive index and required cycle/host-handoff records.
2. `npm run typecheck:sdk` compiles the public TypeScript declarations against a strict consumer using pinned TypeScript.
3. `npm run test:sdk` runs SDK, CLI, package, fake-transport, handoff, redaction, lifecycle and recovery regression tests.
4. `npm run smoke:starter` runs the minimal starter create → validate flow.
5. `npm run smoke:package` runs foundation-demo create → validate → package → inspect → compatibility report.

The contract/fixture verifier is deliberately local. It proves that Device 2's copied baseline and records match the pinned values; it does not query Device 1's current branches or prove that the remote host has implemented the contract.

## Test-only cleanup fault injection

Two environment variables exist only to exercise cleanup paths in tests:
- `SYNTAX_TEST_FAIL_AFTER_CREATE=1` makes starter creation fail after creating its output directory.
- `SYNTAX_TEST_FAIL_AFTER_PACKAGE_OPEN=1` makes package creation fail after opening the output archive.

The regression suite verifies that the partial output is removed and existing user files are not overwritten. Do not set these variables during ordinary authoring or packaging.

## What a PASS means

A full PASS means the local pinned contract checks, SDK API/types, local package builder/inspector, examples, smoke flows and regression suite passed for the exact source commit shown by CI.

It does **not** mean:
- Device 1's live repository or host implementation was queried;
- a real Android host runtime or transport was exercised;
- the placeholder signature is valid;
- publisher trust was established;
- the package is installable;
- a real host install/start/interact/diagnose/stop/remove test passed.

The host status remains BLOCKED until Device 1 provides the actual test-install path and required runtime/bridge evidence.
