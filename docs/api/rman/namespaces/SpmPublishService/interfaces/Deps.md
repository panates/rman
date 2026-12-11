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

#### Parameters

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

`registry`

</td>
<td>

`string` \| `undefined`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>
