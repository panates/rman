[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ManifestProvider](../README.md) / Reference

# Reference

One field's reference to an in-repo package - see `ManifestProvider.referencesTo`.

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

<a id="property-accepts"></a> `accepts`

</td>
<td>

`boolean`

</td>
<td>

Whether the range accepts the version asked about.

</td>
</tr>
<tr>
<td>

<a id="property-dynamic"></a> `dynamic?`

</td>
<td>

`boolean`

</td>
<td>

It follows the dependency by itself (npm's bare `"workspace:^"`) - never rewritten or
 raised. `accepts` is `true` unless `publishedAs` says otherwise.

</td>
</tr>
<tr>
<td>

<a id="property-field"></a> `field`

</td>
<td>

`string`

</td>
<td>

Where it is written - npm's `dependencies`, `peerDependencies`, ...

</td>
</tr>
<tr>
<td>

<a id="property-publishedas"></a> `publishedAs?`

</td>
<td>

`string`

</td>
<td>

For a `dynamic` reference, when `referencesTo` was given the dependency's `current` version:
 the range a registry consumer sees - `"workspace:^"` against 2.3.1 is `^2.3.1` - and
 `accepts` is judged against it.

</td>
</tr>
<tr>
<td>

<a id="property-raised"></a> `raised?`

</td>
<td>

`string`

</td>
<td>

The range with its lower bound raised to the version asked about, when that moves it.
 Unset when the floor is already there, or when `unraisable`.

</td>
</tr>
<tr>
<td>

<a id="property-range"></a> `range`

</td>
<td>

`string`

</td>
<td>

The range as written.

</td>
</tr>
<tr>
<td>

<a id="property-rewritten"></a> `rewritten?`

</td>
<td>

`string`

</td>
<td>

For a range that does not accept the version: the same shape moved to accept it - `^1.1.4`
 to `^2.0.0`. Unset when the shape cannot be moved without guessing at what was meant.

</td>
</tr>
<tr>
<td>

<a id="property-unraisable"></a> `unraisable?`

</td>
<td>

`boolean`

</td>
<td>

The range's shape has no single lower bound this provider knows how to move.

</td>
</tr>
</tbody>
</table>
