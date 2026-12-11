[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / stampSourceFiles

# stampSourceFiles()

```ts
function stampSourceFiles(pkg, version): string[];
```

Keeps every `.rmanrc "version.stamp"` file's hard-coded version in step with the one just
written, returning the absolute paths of the ones that actually changed.

Explicitly listed rather than discovered: unlike the OCI Dockerfile label there is no standard
saying "this file holds the version". **A listed file a package does not have stays a silent
no-op** - that is what lets one `"[*]"` declaration cover a repo where only some packages carry
one.

**A listed file that exists and cannot be stamped throws.** It used to be the same silent
no-op as a missing file, and the two are not the same thing at all: the second means "not this
package", the first means the repository asked for something and did not get it. Measured, and
it is the bad kind of quiet - a package listing a file holding `const VERSION` (capital, so the
pattern missed it) released a tagged commit with a stale constant and said nothing. The error
names the file and, when the package's ecosystem declared none, says so.

*How* a version is declared is the provider's (`ManifestProvider.stampVersion`); *which* files
hold one is the repository's, which is why the list is config and the rewrite is a seam.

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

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

`string`[]
