[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / runHook

# runHook()

```ts
function runHook(
   pkg, 
   values, 
   at, 
   env?
): Promise<void>;
```

Runs hook steps from the config alone - a `publish.before`, say - in the package's directory, in
order, stopping at the first that fails. Output goes to stderr as it comes, so a command whose
stdout is a document keeps it one. Throws with the failed step's last lines.

`at` is where the values sit in the config (`['publish', 'spm']`), so a function step is handed
the `vars` its own block sees; `env` is added to a shell step's environment.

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

`values`

</td>
<td>

[`RunStepValue`](../../../type-aliases/RunStepValue.md)[]

</td>
</tr>
<tr>
<td>

`at`

</td>
<td>

readonly `string`[]

</td>
</tr>
<tr>
<td>

`env?`

</td>
<td>

`Record`\<`string`, `string`\>

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`void`\>
