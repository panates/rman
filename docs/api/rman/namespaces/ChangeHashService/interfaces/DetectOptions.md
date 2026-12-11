[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / DetectOptions

# DetectOptions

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

<a id="property-catchupfile"></a> `catchUpFile?`

</td>
<td>

`string`

</td>
<td>

An existing record of what's already been documented (typically a changelog file) - only
 consulted while auto-detecting (ignored when `from` is an explicit hash). Guards against a
 gap: if this file's own last-modifying commit is *older* than the tag detected from the
 registry - e.g. the file was last updated for 1.1.0, but 1.2.0-1.5.0 were released without
 ever documenting them, and the registry now reports 1.5.0 - starting from the tag alone would
 silently skip everything the file never recorded. The boundary becomes the merge-base of the
 two, so the result always covers at least as much as the file is missing. Has no effect when
 the file doesn't exist, or when no tag was found (nothing released, so nothing to widen).

</td>
</tr>
<tr>
<td>

<a id="property-from"></a> `from?`

</td>
<td>

`string`

</td>
<td>

Use this commit/hash directly instead of auto-detecting - applies the same way to every
package. `AUTO` (or omitting `from` entirely) asks for auto-detection instead of being
treated as a literal ref.

The keyword used to be `"npm"`, which named a *source* - and the wrong one: auto-detection is
mostly git, and the registry it may consult is now the ecosystem's business (see
`Plugin.publishedVersion`). What is being chosen here is a *mode*, so it is spelled
as one. **A rename, not an alias**: `--from npm` now means a ref literally called `npm`,
which is what it should have meant all along.

</td>
</tr>
</tbody>
</table>
