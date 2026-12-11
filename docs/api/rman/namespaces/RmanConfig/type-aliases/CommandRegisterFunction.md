[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandRegisterFunction

# CommandRegisterFunction

```ts
type CommandRegisterFunction = (app) => CommandMetadata;
```

Called during init, with the application - not at import, and not with just the repository.

The application is what a command reaches services through (`app.getService('changelog')`), and
`app.repository` is still there for the metadata that reads it: `version`'s help names its own
scheme's bump words, which cannot be known before a repository exists.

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

`app`

</td>
<td>

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`CommandMetadata`](CommandMetadata.md)
