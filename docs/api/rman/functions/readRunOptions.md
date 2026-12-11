[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / readRunOptions

# readRunOptions()

```ts
function readRunOptions(args): Options;
```

Reads the run options (`runOptions`, plus the package filters) back off a command's parsed argv
as `RunService.Options`. A flag not given is `undefined` there, which leaves the decision to
`.rmanrc run.<script>` or the service's default.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`args`

</td>
<td>

`any`

</td>
<td>

the parsed argv, camel-cased (`args.changedSince`)

</td>
</tr>
</tbody>
</table>

## Returns

[`Options`](../namespaces/RunService/interfaces/Options.md)
