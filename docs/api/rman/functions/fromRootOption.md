[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / fromRootOption

# fromRootOption()

```ts
function fromRootOption(verb): object;
```

`--from-root`/`-r` - a group of one, and a function because its text is the command's own word
for what it does. Spread it like the others: `...fromRootOption('Build')`.

Only where a command scopes by the current directory; see `applyFromRootOption` for why adding it
elsewhere is worse than leaving it out.

**It was `--root` through 1.x, and the name said the opposite of what it does.** Every reader
spells it the same single line - `options.fromRoot ? undefined : repository.currentPackage` - so
the flag means *ignore where I am standing*, i.e. the **whole repository**. `--root` reads as "the
root alone", which is the narrowest possible set rather than the widest, and the confusion was
about to become a contradiction: a `--root-only` beside a `--root` that meant "everything" is
unreadable.

**`-r` is kept, and a two-letter `-fr` is not possible.** yargs' `short-option-groups` is on by
default, so `-fr` parses as `-f -r` and `.strict()` answers `Unknown arguments: f, r` (measured).
Turning that off makes `-fr` work and breaks every grouped short - `rman list -sj` works today.
So the long name carries the meaning and the incumbent short stays.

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

`verb`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`fromRoot`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.alias`

</td>
<td>

`string`

</td>
<td>

`'r'`

</td>
</tr>
<tr>
<td>

`fromRoot.cliName`

</td>
<td>

`string`

</td>
<td>

`'from-root'`

</td>
</tr>
<tr>
<td>

`fromRoot.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
</tr>
<tr>
<td>

`fromRoot.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
</tr>
</tbody>
</table>
