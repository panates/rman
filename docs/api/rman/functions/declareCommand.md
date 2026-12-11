[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / declareCommand

# declareCommand()

```ts
function declareCommand<M>(def): (app) => M;
```

The same declaration, **without** the registration - for a command that must exist only when
something asks for it.

That is exactly a contributed command's situation: `commandRegistry` is a module-level array
walked by every `runCli`, so a package pushing onto it would give its commands to repositories
that never named it - the module is imported as soon as anything imports the package. A package
puts the function in its config's `commands` instead, and `cli.ts` calls it once the repository
exists.

**Why a factory rather than the metadata itself**: the config is resolved *inside*
`Repository.create`, before the packages are known (plugins are what find them), so
`app.repository` throws at that point. The function is stored unrun and called later, in
`cli.ts`, where the built-ins' own factories run.

Everything `registerCommand` documents about inference - `M & ValidMeta<M>`, the `as const` on
`command`, the metadata riding on the return type - applies here unchanged; the two differ in one
line.

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-m"></a> `M` *extends* [`CommandMetadata`](../namespaces/RmanConfig/type-aliases/CommandMetadata.md)

</td>
</tr>
</tbody>
</table>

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

`def`

</td>
<td>

(`app`) => `M` & `Exact`\<`M`, [`CommandMetadata`](../namespaces/RmanConfig/type-aliases/CommandMetadata.md)\> & `object`

</td>
</tr>
</tbody>
</table>

## Returns

(`app`) => `M`
