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

The three buckets `Entry` carried before headings were configurable, derived from
 `sections` so they keep meaning what they meant: whatever `feat` and `fix` are listed under,
 and everything else together. A repository that adds a section of its own finds it in
 `other` - the only honest slot for it in a shape that has three.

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

&hyphen;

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

&hyphen;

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
 and tags the entry was resolved from is not carried: it is an implementation detail of the
 group, and naming one member here would read as the entry being that package's.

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

`options.version` when the caller gave one, otherwise resolved from git tags rather than
 package.json - see `resolveVersion`.

</td>
</tr>
</tbody>
</table>
