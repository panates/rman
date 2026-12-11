[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / dependenciesOf

# dependenciesOf()

```ts
function dependenciesOf(pkg, candidates): Package[];
```

The packages `pkg` declares a dependency on, via whichever provider recognizes it.

No provider, or one with no opinion, means no declared dependencies - `.rmanrc "dependencies"`
is then the only source, which is exactly right: a repository rman cannot read the manifests
of can still describe its own graph by hand.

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

`candidates`

</td>
<td>

readonly [`Package`](../../../classes/Package.md)[]

</td>
</tr>
</tbody>
</table>

## Returns

[`Package`](../../../classes/Package.md)[]
