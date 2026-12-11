[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandConfig

# ~~CommandConfig~~

A loose shape for one command's config block: the common `skip`, `logLevel` and `vars` keys,
and any other key untyped.

## Deprecated

Nothing in rman reads this type, and its `vars` is mistyped (`vars.vars`). A
command's keys are typed by its own metadata through [RmanConfig.CommandConfigs](CommandConfigs.md); a
`vars` block is [ScopedVars](../../../interfaces/ScopedVars.md). To be removed in the next major version.

## Indexable

```ts
[index: string]: any
```

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-loglevel"></a> ~~`logLevel?`~~

</td>
<td>

`"silent"` \| `"error"` \| `"info"` \| `"verbose"`

</td>
<td>

The command's verbosity for this package.

</td>
</tr>
<tr>
<td>

<a id="property-skip"></a> ~~`skip?`~~

</td>
<td>

`boolean`

</td>
<td>

Whether the command leaves the package alone.

</td>
</tr>
<tr>
<td>

<a id="property-vars"></a> ~~`vars?`~~

</td>
<td>

[`VarsMap`](VarsMap.md)

</td>
<td>

Typed as [RmanConfig.VarsMap](VarsMap.md), an object that itself holds a `vars` key.

</td>
</tr>
</tbody>
</table>
