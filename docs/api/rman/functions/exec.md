[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / exec

# exec()

```ts
function exec(command, options?): Promise<ExecResult>;
```

Runs `command` **through a shell, as one string** - the right tool for a command line a config
author wrote, shell operators and all (`run.<script>`, `version` hooks, `rman exec`).

**It takes no argv and the shell is not optional**, deliberately: an `argv`/`shell: false` pair
would make this able to do `runBin`'s job badly, and for years nothing passed either. Arguments
assembled in code go to `runBin`, which spawns with no shell - so an interpolated value holding a
space stays one argument and one holding `;` stays data. Keeping the boundary in the *signature*
is what stops a caller from having to know that rule.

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

`command`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`ExecOptions`](../interfaces/ExecOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`ExecResult`](../interfaces/ExecResult.md)\>
