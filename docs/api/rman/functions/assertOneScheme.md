[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / assertOneScheme

# assertOneScheme()

```ts
function assertOneScheme(schemes, group): void;
```

Refuses a group whose packages do not agree on a scheme.

A group is one version line: its members are compared against each other and bumped together, so
two schemes in one group makes both of those undefined. Better to say so than to compare a PEP
440 version against a semver one and act on whatever falls out.

A free function rather than a member, unlike the three above: this is a question about a *set of
packages*, and asking one of the disagreeing schemes to arbitrate would be asking a party to the
dispute.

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

`schemes`

</td>
<td>

`object`[]

</td>
</tr>
<tr>
<td>

`group`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`void`
