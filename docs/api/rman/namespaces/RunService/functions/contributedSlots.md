[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / contributedSlots

# contributedSlots()

```ts
function contributedSlots(pkg, script): ScriptSlots | undefined;
```

What the *package itself* declares for the lifecycle `script`, from the contributed sources
alone - no `.rmanrc` involved. `undefined` when it declares nothing.

Works for any lifecycle name, not only a `run` script: `VersionService` asks here for
`'version'`, which npm spells `preversion`/`version`/`postversion` in `package.json`.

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

`script`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

[`ScriptSlots`](../interfaces/ScriptSlots.md) \| `undefined`
