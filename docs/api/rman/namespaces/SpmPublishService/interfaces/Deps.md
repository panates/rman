[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [SpmPublishService](../README.md) / Deps

# Deps

Injectable registry lookup, so a spec needs neither network nor spm.

## Methods

### publishedVersions()?

```ts
publishedVersions?(pkg, registry): Promise<string[]>;
```

Lists the versions of `pkg` the registry has. Rejects when the lookup failed. Absent means
`spm view <name> --json` runs.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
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
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`registry`

</td>
<td>

`string` \| `undefined`

</td>
<td>

The registry URL, or `undefined` for spm's default.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>
