[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / settingsFor

# settingsFor()

```ts
function settingsFor(pkg, options): Settings;
```

The settings `pkg` is planned with: `options` from the command line over its `.rmanrc "deps"`,
 and the defaults under both.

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
