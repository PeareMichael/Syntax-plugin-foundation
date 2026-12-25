# SYNTAX Plugin Foundation

Independent Device 2 workstream for the SYNTAX plugin platform.

## Start here — Device 2 operating guide

**Before starting work, read [docs/DEVICE_2_START_HERE.md](docs/DEVICE_2_START_HERE.md).** It contains the Device 2 ownership boundary, exact contract pin, implementation sequence, required evidence and approval boundaries.

## Main development plan

**The current priority is the rapid universal plugin framework MVP.** Read [docs/PLUGIN_FOUNDATION_BLUEPRINT.md](docs/PLUGIN_FOUNDATION_BLUEPRINT.md) for the first-version strategy, installable test-plugin target, early diagnostics/tests, milestones PF-0 through PF-7, ownership boundaries and acceptance evidence.

The immediate aim is a small end-to-end create → validate → package → install for testing → run → diagnose → stop/remove loop. Real installation and execution inside SYNTAX depend on the host test-install path owned by Device 1.

The canonical two-device coordination plan is maintained in [PeareMichael/Syntax](https://github.com/PeareMichael/Syntax/blob/coordination/two-device-development-system/docs/coordination/TWO_DEVICE_DEVELOPMENT_SYSTEM.md). That host-repository document is authoritative for both devices.

## Contract handoff

The canonical host contract snapshot is maintained by `PeareMichael/Syntax`. Device 2 consumes the exact immutable snapshot recorded in `docs/CONTRACT_HANDOFF.md` on the `contract/0.2.0-draft-snapshot` branch. Do not edit copied contract files independently; propose changes upstream and update the pinned commit only through an explicit compatibility review.

This repository is a contract consumer and plugin-side workstream. The initial handoff is a draft development baseline, not a production-certified runtime or a claim that plugin execution is implemented.

## Scope

Device 2 owns the universal plugin framework, SDK models/helpers, starter template, example plugin source, package tooling, diagnostics, contract conformance tests and compatibility evidence. The browser host, host permissions, trust decisions, installation authority and execution lifecycle remain in `PeareMichael/Syntax`.

No plugin code is trusted merely because it is stored in this repository.
