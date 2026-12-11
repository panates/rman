[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / applyFromRootOption

# applyFromRootOption()

```ts
function applyFromRootOption<T>(cmd, verb): Argv<T>;
```

`--from-root`/`-r`, with one describe text instead of four near-identical ones.

**It only means anything where a command scopes by the current directory** - `run`/`build`/`test`,
`exec`, `clean`, `changelog` and `diff` narrow to `Repository.currentPackage` when you stand
inside a package, and this is the escape hatch. On a command that already works across the whole
repository (`version`, `publish`, `list`) it would be a flag that does nothing, which
is worse than not offering it: a no-op flag reads as a promise.

That same rule is why there is no `--root-only` beside it, however naturally the pair reads: it
would be a no-op on `run`/`build`/`test` (the root is not in `repository.packages` at all and
contributes only `pre`/`post` bookends), identical to this flag on `diff`, already what this flag
does on `config`, and on `clean` actively misleading - the root's own sweep recurses through
`packages/*`, so a `--root-only` there deletes *more* than a package-scoped run, not less
(measured). Where the root genuinely is a candidate, `--scope /` says so - see `ROOT_SELECTOR`.

`verb` is the command's own word for what it does, so the text stays the sentence each command was
already saying.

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

<a id="type-parameter-t"></a> `T`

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

`cmd`

</td>
<td>

`Argv`\<`T`\>

</td>
</tr>
<tr>
<td>

`verb`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`Argv`\<`T`\>
