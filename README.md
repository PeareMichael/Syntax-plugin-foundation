# SYNTAX Plugin Foundation

Independent Device 2 workstream for the SYNTAX plugin platform.

## Contract handoff

The canonical host contract snapshot is maintained by `PeareMichael/Syntax`. Device 2 consumes the exact immutable snapshot recorded in `contract/HANDOFF.md` on the `contract/0.2.0-draft-snapshot` branch. Do not edit copied contract files independently; propose changes upstream and update the pinned commit only through an explicit compatibility review.

This repository is being bootstrapped as a contract consumer. The initial handoff is a draft development baseline, not a production-certified runtime or a claim that plugin execution is implemented.

## Scope

Device 2 owns plugin-side SDK consumption, example plugins, package tooling, contract conformance tests, and compatibility evidence. The browser host, host permissions, trust decisions, installation and lifecycle authority remain in `PeareMichael/Syntax`.

No plugin code is trusted merely because it is stored in this repository.
