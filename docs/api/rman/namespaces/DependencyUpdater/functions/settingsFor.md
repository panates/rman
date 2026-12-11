[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / settingsFor

# settingsFor()

```ts
function settingsFor(pkg, options): Settings;
```

The settings `pkg` is planned with: `options` from the command line over its `.rmanrc "deps"`,
and the defaults under both.

- `target`: `--target`, else `deps.target`, else the scheme's largest bump (`major` under
  semver).
- `targets`: `deps.targets`, or empty when `--target` is given - `--target` overrides every
  per-glob size too.
- `reject`: `deps.reject` followed by `--reject`; both apply.
- `minAge`: `--min-age`, else `deps.minAge`, else `0`.
- `types`: `deps.types`, or `undefined` (every kind) when it is unset or empty.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`options`

</td>
<td>

[`Options`](../interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`Settings`](../interfaces/Settings.md)

## Throws

Error when the resulting `target` is not one of the package's version scheme's
  `bumpNames`.

## Throws

Error when a `deps.targets` size is not one of them.
