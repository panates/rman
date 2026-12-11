[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / installArgv

# installArgv()

```ts
function installArgv(manager, options): string[];
```

The argv `manager` is run with for `options`. Throws, before anything runs, for an option
`manager` has no spelling of, naming it and the way round it.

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

`manager`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
</tr>
<tr>
<td>

`options`

</td>
<td>

[`InstallOptions`](../interfaces/InstallOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`string`[]

The arguments after the binary name: `install ...`, or `ci ...` for npm with
`frozenLockfile`. `extra` comes last.

## Throws

Error when `frozenLockfile` and `lockfileOnly` are both set.

## Throws

Error when `manager` has no flag for a set option (yarn has only `frozenLockfile`).
