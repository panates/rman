[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / CiService

# CiService

The Node install steps behind `rman ci` and `rman install`: choosing the package manager, building
its install argv, wiping `node_modules` and lockfiles, and the clean reinstall. Plain functions,
not a service registered with the application.

## Interfaces

- [InstallOptions](interfaces/InstallOptions.md)
- [Options](interfaces/Options.md)

## Type Aliases

- [PackageManager](type-aliases/PackageManager.md)

## Variables

- [PACKAGE\_MANAGERS](variables/PACKAGE_MANAGERS.md)

## Functions

- [detectPackageManager](functions/detectPackageManager.md)
- [install](functions/install.md)
- [installArgv](functions/installArgv.md)
- [reinstall](functions/reinstall.md)
- [resolvePackageManager](functions/resolvePackageManager.md)
- [wipe](functions/wipe.md)
