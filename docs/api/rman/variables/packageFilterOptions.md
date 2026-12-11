[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / packageFilterOptions

# packageFilterOptions

```ts
const packageFilterOptions: object;
```

`--scope`/`--ignore`/`--platform`/`--deps`/`--dependents` as a **declaration** rather than a
builder call - spread into a command's `config` block:

```ts
config: { ...packageFilterOptions, ...branchGuardOptions, changelog: { ... } }
```

Every option is `target: 'cli'`; none contributes a config key.

## Type Declaration

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-dependents"></a> `dependents`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`dependents.describe`

</td>
<td>

`string`

</td>
<td>

`'Also include every package that depends on the matched set'`

</td>
</tr>
<tr>
<td>

`dependents.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`dependents.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
</tr>
<tr>
<td>

<a id="property-deps"></a> `deps`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`deps.describe`

</td>
<td>

`string`

</td>
<td>

`'Also include every package the matched set depends on'`

</td>
</tr>
<tr>
<td>

`deps.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`deps.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
</tr>
<tr>
<td>

<a id="property-ignore"></a> `ignore`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignore.describe`

</td>
<td>

`string`

</td>
<td>

`'Exclude packages matching this glob (or "/" for the root) - applied after --scope'`

</td>
</tr>
<tr>
<td>

`ignore.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`ignore.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`platform.describe`

</td>
<td>

`string`

</td>
<td>

`'Only include packages of these platforms, e.g. --platform=node,cargo (repeatable)'`

</td>
</tr>
<tr>
<td>

`platform.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`platform.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
</tr>
<tr>
<td>

<a id="property-scope"></a> `scope`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`scope.describe`

</td>
<td>

`string`

</td>
<td>

`'Only include packages whose name matches this glob, or "/" for the root package (repeatable)'`

</td>
</tr>
<tr>
<td>

`scope.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`scope.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
</tr>
</tbody>
</table>
