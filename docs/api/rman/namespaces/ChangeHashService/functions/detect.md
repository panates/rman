[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / detect

# detect()

```ts
function detect(
   git, 
   pkg, 
   options?
): Promise<string | undefined>;
```

Resolves the commit/hash a package's changes should be measured "since" - the boundary
`changelog --from` uses, but reusable anywhere a command wants to answer "what changed for this
package". An explicit `options.from` (anything but `AUTO`) is returned as-is, applying the same
way to every package. Otherwise, it's auto-detected in order: (1) this package's own most recent
release tag - the same network-free `findLatestTag` lookup `version` itself uses,
so both commands agree on "since when" for any repo whose tags are the ones `rman version`
actually created; (2) failing that (no tag at all yet - e.g. onboarding `rman` onto a repo with
real release history but no `rman`-created tags), whatever this package's **own ecosystem**
reports as its published version (`Plugin.publishedVersion`), mapped to a git tag via
`.rmanrc changelog.tagPattern` and used only if that tag actually exists. Either way, if
`catchUpFile` is given and exists, a tag found that way is widened to also cover anything that
file hasn't caught up on yet (see its doc comment). Returns `undefined` when nothing can be
resolved (never tagged *and* never published - a genuinely first-ever release, whatever files
already exist) -
callers should fall back to their own default in that case (e.g. the whole history, since
nothing has ever been released).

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

`git`

</td>
<td>

[`GitHelper`](../../../classes/GitHelper.md)

</td>
</tr>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`DetectOptions`](../interfaces/DetectOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`string` \| `undefined`\>
