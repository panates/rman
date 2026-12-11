[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / tagPattern

# tagPattern()

```ts
function tagPattern(pkg): string;
```

`.rmanrc changelog.tagPattern` (cascaded, per-package overridable) - a glob for this package's
release tags. `{name}` (if present) is replaced with the package's own name, e.g. `{name}@*`
for independent per-package versioning (`@scope/pkg@1.2.3`, the same scheme lerna/changesets
use - `@`/`/` are both fine in a git tag name). Without `{name}`, it's a single repo-wide tag
shared by every package (`v*`).

**Undeclared, the default is derived from how many version lines the repository has**:
`{name}@*` when there is more than one, `v*` when there is one. The root package always
defaults to `v*`.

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
</tbody>
</table>

## Returns

`string`
