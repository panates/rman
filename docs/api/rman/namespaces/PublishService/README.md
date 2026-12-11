[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / PublishService

# PublishService

The work behind the `npm` publish target: plan which packages to publish, publish them with the
repository's package manager, and wait until the registry serves them. Plain functions, not a
service registered with the application.

## Interfaces

- [ApplyDeps](interfaces/ApplyDeps.md)
- [ApplyOptions](interfaces/ApplyOptions.md)
- [Deps](interfaces/Deps.md)
- [Entry](interfaces/Entry.md)
- [Options](interfaces/Options.md)
- [WaitOptions](interfaces/WaitOptions.md)

## Functions

- [applyPlan](functions/applyPlan.md)
- [getPlan](functions/getPlan.md)
- [registryLabel](functions/registryLabel.md)
- [registryOf](functions/registryOf.md)
- [skipReason](functions/skipReason.md)
- [waitUntilAvailable](functions/waitUntilAvailable.md)
