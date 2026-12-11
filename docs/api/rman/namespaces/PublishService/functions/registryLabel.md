[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / registryLabel

# registryLabel()

```ts
function registryLabel(pkg): string | undefined;
```

The host of a package's `publishConfig.registry` - `npm.pkg.github.com` for GitHub Packages -
 or `undefined` where it names none, or names npm's own registry. What `rman list` shows in
 place of `npm`.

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
</tbody>
</table>

## Returns

`string` \| `undefined`
