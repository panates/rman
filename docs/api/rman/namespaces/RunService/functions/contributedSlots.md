[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / contributedSlots

# contributedSlots()

```ts
function contributedSlots(pkg, script): ScriptSlots | undefined;
```

What the *package itself* declares for the lifecycle `script`, from the contributed sources
alone - no `.rmanrc` involved. `undefined` when it declares nothing.

Exported because `run` is not the only lifecycle rman wraps: `version` runs hooks around the
version write, and npm spells those `preversion`/`version`/`postversion` in `package.json` -
which is the same `pre<script>`/`<script>`/`post<script>` shape a step source already answers.
So `VersionService` asks here for `'version'` instead of reading `manifest.raw.scripts` itself,
and npm's version lifecycle keeps working with no second seam and no extra line in any plugin.
A plugin for another ecosystem gets its own lifecycle hooks the moment it contributes steps.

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

`script`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

[`ScriptSlots`](../interfaces/ScriptSlots.md) \| `undefined`
