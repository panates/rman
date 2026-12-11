[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / Options

# Options

The run's own settings, read off the command line. A package's `.rmanrc "deps"` block supplies
 the rest - see `settingsFor`.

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

<a id="property-concurrency"></a> `concurrency`

</td>
<td>

`number`

</td>
<td>

How many registry lookups run at once.

</td>
</tr>
<tr>
<td>

<a id="property-minage"></a> `minAge?`

</td>
<td>

`number`

</td>
<td>

Overrides every package's `deps.minAge`.

</td>
</tr>
<tr>
<td>

<a id="property-names"></a> `names?`

</td>
<td>

`string`[]

</td>
<td>

Only the dependencies whose names match one of these globs.

</td>
</tr>
<tr>
<td>

<a id="property-reject"></a> `reject?`

</td>
<td>

`string`[]

</td>
<td>

Added to every package's `deps.reject`.

</td>
</tr>
<tr>
<td>

<a id="property-target"></a> `target?`

</td>
<td>

`string`

</td>
<td>

Overrides every package's `deps.target`.

</td>
</tr>
</tbody>
</table>

## Methods

### onProgress()?

```ts
onProgress?(done, total): void;
```

Reported as each dependency name's registry lookup finishes.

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

`done`

</td>
<td>

`number`

</td>
</tr>
<tr>
<td>

`total`

</td>
<td>

`number`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`
