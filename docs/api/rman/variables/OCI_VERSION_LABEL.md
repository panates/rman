[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / OCI\_VERSION\_LABEL

# OCI\_VERSION\_LABEL

```ts
const OCI_VERSION_LABEL: "org.opencontainers.image.version" = 'org.opencontainers.image.version';
```

The OCI label whose value is, by specification, "version of the packaged software" - so a
 package's own `package.json` version is the only correct value it can hold, which is what makes
 stamping it automatic rather than something to configure.
