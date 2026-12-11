[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / StepSource

# StepSource

```ts
type StepSource = (pkg, script) => ScriptSlots | undefined;
```

Where a package's steps can come from besides its `.rmanrc`.

The core knows one source: the config. **`package.json#scripts` is not a source the core has**,
because "a script lives in package.json" is true of a Node repository and of nothing else -
the `node` built-in contributes that one (with npm's `pre<script>`/`post<script>` convention and its
`&&` splitting), and a plugin for another ecosystem would contribute its own.

Returns `undefined` for "this package declares nothing", not empty slots - the difference
decides whether the config's value applies.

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
