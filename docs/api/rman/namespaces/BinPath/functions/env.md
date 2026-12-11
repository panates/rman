[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [BinPath](../README.md) / env

# env()

```ts
function env(options?): ProcessEnv;
```

`env` with the contributed directories prepended to its PATH - what `exec` and `runBin` hand to
a child process.

Prepended, not appended: a repository's own pinned `eslint` wins over one that happens to be
installed globally.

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

`options?`

</td>
<td>

[`EnvOptions`](../interfaces/EnvOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`ProcessEnv`](../type-aliases/ProcessEnv.md)
