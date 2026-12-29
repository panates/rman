[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangelogService](../README.md) / Entry

# Entry

One package's (root included) generated changelog entry - what `getEntries`/`generateToFile`
 return.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-commits"></a> `commits`

</td>
<td>

`string`[]

</td>
<td>

Full shas of the commits this entry documents, oldest first. A commit whose message repeats
 an earlier one's is listed here even though the entry writes that message once.

</td>
</tr>
<tr>
<td>

<a id="property-content"></a> `content`

</td>
<td>

`string`

</td>
<td>

The fully rendered entry, via `.rmanrc changelog.template` (or the built-in default).

</td>
</tr>
<tr>
<td>

<a id="property-documentedupto"></a> `documentedUpTo`

</td>
<td>

`string`

</td>
<td>

The last commit this entry covers. `generateToFile` writes it into the file as the marker
 the next run starts from - see `Entry.filePath`.

</td>
</tr>
<tr>
<td>

<a id="property-features"></a> `features`

</td>
<td>

`string`[]

</td>
<td>

Derived from `sections`: the lines under whatever heading `feat` is listed under. `fixes`
 holds `fix`'s and `other` everything else together, a repository's own sections included.

</td>
</tr>
<tr>
<td>

<a id="property-file"></a> `file`

</td>
<td>

`string`

</td>
<td>

Where this entry would be (or, with `options.write`, was) written - **absolute**, and what
 `generateToFile` writes to. A caller needing the path resolves it from here rather than
 rebuilding it from `package` and `filePath`, which a group's file cannot be rebuilt from:
 its name carries the group.

</td>
</tr>
<tr>
<td>

<a id="property-filepath"></a> `filePath`

</td>
<td>

`string`

</td>
<td>

`file` relative to `package`'s own directory, for display - see `Options.filePath`.

</td>
</tr>
<tr>
<td>

<a id="property-fixes"></a> `fixes`

</td>
<td>

`string`[]

</td>
<td>

The lines under whatever heading `fix` is listed under.

</td>
</tr>
<tr>
<td>

<a id="property-label"></a> `label`

</td>
<td>

`string`

</td>
<td>

Display name for this entry's heading - the group's name under `groupBy: 'group'`,
 `"<repo dir name> repository"` for the root package, its own name otherwise (see
 `getEntries`'s doc comment on `{{package}}`).

</td>
</tr>
<tr>
<td>

<a id="property-other"></a> `other`

</td>
<td>

`string`[]

</td>
<td>

The lines of every other section, together.

</td>
</tr>
<tr>
<td>

<a id="property-package"></a> `package`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
<td>

*Whose directory holds the file**, which under `groupBy: 'group'` is the repository root
 for every group of more than one - the entry is about all of them. The member whose config
 and tags the entry was resolved from is not carried.

</td>
</tr>
<tr>
<td>

<a id="property-sections"></a> `sections`

</td>
<td>

`object`[]

</td>
<td>

Every section this entry renders, in the order it renders them - the heading a repository
 chose through `.rmanrc changelog.titles`, and the lines under it.

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version`

</td>
<td>

`string`

</td>
<td>

The version of the release tag that closes this segment. For the segment no tag closes
 yet: `options.version` when the caller gave one, otherwise the manifest's version.

</td>
</tr>
</tbody>
</table>
