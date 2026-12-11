[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / stampVersionLabel

# stampVersionLabel()

```ts
function stampVersionLabel(content, version): string | undefined;
```

Rewrites every `org.opencontainers.image.version` value in a Dockerfile's `LABEL` instructions to
`version`, returning the new content - or `undefined` when there was nothing to change (no such
label, or it already holds this version), so a caller can skip writing the file at all.

Only ever *rewrites*: a Dockerfile that doesn't declare the label is left exactly as it is rather
than having one inserted.

Only a `LABEL` instruction is read, including one continued over several lines with trailing
backslashes; the same key in an `ARG`, an `ENV` or a comment is left alone.

The existing quoting style is preserved, so the diff is the version and nothing else.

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

`content`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
