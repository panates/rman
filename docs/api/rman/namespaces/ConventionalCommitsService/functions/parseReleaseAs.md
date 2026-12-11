[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ConventionalCommitsService](../README.md) / parseReleaseAs

# parseReleaseAs()

```ts
function parseReleaseAs(body): string | undefined;
```

A `Release-As: <bump>` footer in a commit `body` - lets that one commit's own contribution to the
detected bump be overridden by hand, regardless of what its subject line (or a `BREAKING CHANGE:`
footer) would otherwise imply. The motivating case: a `feat:` commit that needs to ship right now
as a patch, without waiting for the rest of a minor's worth of work to land - `Release-As: patch`
on just that commit ships it alone, at patch size, while a later genuine `feat:` (with no
override) still correctly triggers a minor of its own. Case-insensitive; the last match wins if a
body somehow has more than one, matching how multiple git trailers of the same key are
conventionally read (later overrides earlier).

**Returns the word as written, and does not judge it** - which bumps exist is the package's
`VersionScheme.bumpNames`, and this module is about commit messages. The caller checks it against
those and treats anything else as *no override at all*, falling back to what the commit's own
subject said (see `VersionPlanService.detectBump`). That keeps two cases harmless: a typo, and release-please's own
`Release-As: 1.2.3`, which uses the same trailer for a literal version and appears in real
repositories rman gets adopted onto.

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
