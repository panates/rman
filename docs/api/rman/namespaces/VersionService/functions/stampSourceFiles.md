[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / stampSourceFiles

# stampSourceFiles()

```ts
function stampSourceFiles(pkg, version): string[];
```

Keeps every `.rmanrc "version.stamp"` file's hard-coded version in step with the one just
written, returning the absolute paths of the ones that actually changed.

**A listed file a package does not have stays a silent no-op** - that is what lets one `"[*]"`
declaration cover a repo where only some packages carry one.

**A listed file that exists and cannot be stamped throws**, unless its entry is `optional`
(`{ file, optional: true }`). The error names the file and, when the package's ecosystem
declared none, says so.

A file already at `version` is not written and not returned.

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

## Throws

Error when a listed file exists, is not `optional`, and holds no version that can be
rewritten.
