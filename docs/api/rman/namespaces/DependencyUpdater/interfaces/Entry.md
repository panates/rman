[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [DependencyUpdater](../README.md) / Entry

# Entry

One dependency of one package.

- `'update'`: `target` is the new range; `reason` says why it is lower than `latest`, if it is.
- `'held'`: a newer version exists and is allowed, but another dependency's rule refuses it -
  `reason` names that rule - or, under `--upgrade`, the ecosystem's resolver refused it.
- `'skipped'`: a newer version exists, and the package's own settings leave it out - a major
  under `target: minor`, or one younger than `minAge`. `reason` says which.
- `'up-to-date'`: no range to write - nothing newer exists, or the declared range already takes
  it. Still worth a row when `lagsBehind` says what is installed is older than `resolved`.
- `'error'`: the registry gave no answer.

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

<a id="property-available"></a> `available?`

</td>
<td>

`string`

</td>
<td>

The newest version there is, whatever the settings say - what a reader compares against to
 see what was left behind.

</td>
</tr>
<tr>
<td>

<a id="property-bump"></a> `bump?`

</td>
<td>

`string`

</td>
<td>

How far `target` moves, in the version scheme's own words - `major`.

</td>
</tr>
<tr>
<td>

<a id="property-current"></a> `current`

</td>
<td>

`string`

</td>
<td>

The range as the manifest declares it.

</td>
</tr>
<tr>
<td>

<a id="property-installed"></a> `installed?`

</td>
<td>

`string`

</td>
<td>

The version installed now, as the package would resolve it - unset when it is not
 installed, or the ecosystem cannot say.

</td>
</tr>
<tr>
<td>

<a id="property-installedinrange"></a> `installedInRange?`

</td>
<td>

`boolean`

</td>
<td>

Whether `installed` is one the declared range accepts - `false` means the installed copy
 is not what the manifest says, and an install is due. Unset when nothing is installed.

</td>
</tr>
<tr>
<td>

<a id="property-latest"></a> `latest?`

</td>
<td>

`string`

</td>
<td>

The newest version the package's own settings allow, before any other dependency's rule.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

The dependency's name.

</td>
</tr>
<tr>
<td>

<a id="property-package"></a> `package`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

The package declaring the dependency.

</td>
</tr>
<tr>
<td>

<a id="property-reason"></a> `reason?`

</td>
<td>

`string`

</td>
<td>

One line saying why the entry is held, skipped or an error, or why an `'update'` stops below
 `latest`. Absent when there is nothing to explain.

</td>
</tr>
<tr>
<td>

<a id="property-resolved"></a> `resolved?`

</td>
<td>

`string`

</td>
<td>

The newest version the declared range takes - what an install would put there. An
 `'up-to-date'` entry whose `installed` differs from it is still listed.

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status`

</td>
<td>

`"error"` \| `"update"` \| `"held"` \| `"skipped"` \| `"up-to-date"`

</td>
<td>

What the plan does with this dependency - see the list above.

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

The range it is rewritten to, on an `'update'`.

</td>
</tr>
<tr>
<td>

<a id="property-types"></a> `types`

</td>
<td>

`string`[]

</td>
<td>

Where the package declares it, in the ecosystem's own words - `devDependencies`.

</td>
</tr>
</tbody>
</table>
