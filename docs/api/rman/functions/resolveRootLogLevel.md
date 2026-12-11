[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / resolveRootLogLevel

# resolveRootLogLevel()

```ts
function resolveRootLogLevel(repository): LogLevel;
```

The root's own `.rmanrc logLevel` (a plain top-level key) - the base default a command falls
 back to once no explicit `--log-level`/option override applies. An invalid value is ignored,
 falling back to 'info' rather than failing the whole command.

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

`repository`

</td>
<td>

[`Repository`](../classes/Repository.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`LogLevel`](../type-aliases/LogLevel.md)
