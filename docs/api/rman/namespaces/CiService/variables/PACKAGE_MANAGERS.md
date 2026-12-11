[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / PACKAGE\_MANAGERS

# PACKAGE\_MANAGERS

```ts
const PACKAGE_MANAGERS: readonly ["npm", "yarn", "pnpm", "bun"];
```

The package managers this plugin knows how to drive, and the `choices` both `ci --package-manager`
and the `npm` publish target's own flag offer.

Exported rather than module-private, which it was: the publish target needs the same list, and
a second copy of it is the kind of drift that shows up as a flag accepting a value nothing can
act on. One list, one place it is written down.
