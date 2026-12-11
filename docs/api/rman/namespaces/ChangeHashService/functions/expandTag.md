[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / expandTag

# expandTag()

```ts
function expandTag(pkg, version): string;
```

The forward direction of `findLatestTag`: expands `pkg`'s (cascaded)
 `.rmanrc changelog.tagPattern` into the concrete tag name `version` belongs under - `{name}`
 becomes the package's own name, `*` becomes `version`. Shared by `version` (creating the tag),
 `github-release` (finding the release that tag belongs to), and `detect`'s own registry
 fallback (mapping a published version back onto a tag), so all three name tags identically.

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

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string`
