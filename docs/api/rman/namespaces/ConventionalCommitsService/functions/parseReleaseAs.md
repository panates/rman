[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / parseReleaseAs

# parseReleaseAs()

```ts
function parseReleaseAs(body): string | undefined;
```

A `Release-As: <bump>` footer in a commit `body` - lets that one commit's own contribution to the
detected bump be overridden by hand, regardless of what its subject line (or a `BREAKING CHANGE:`
footer) would otherwise imply. Case-insensitive; the last match wins if a body has more than one.

**Returns the word lower-cased, and does not judge it** - which bumps exist is the package's
`VersionScheme.bumpNames`. The caller checks it against those and treats anything else as *no
override at all*, falling back to what the commit's own subject said (see
`VersionPlanService.detectBump`).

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

`body`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
