[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / readBranchGuardOptions

# readBranchGuardOptions()

```ts
function readBranchGuardOptions(args): BranchGuardOptions;
```

Reads `--allow-branch` / `--ignore-branch` back off a command's parsed argv. A flag not given is
`undefined`, so `assertAllowedBranch` falls back to the config for it.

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

the parsed argv, camel-cased (`args.allowBranch`)

</td>
</tr>
</tbody>
</table>

## Returns

[`BranchGuardOptions`](../interfaces/BranchGuardOptions.md)
