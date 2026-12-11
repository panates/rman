[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / findRoot

# findRoot()

```ts
function findRoot(from, deep?): string;
```

Where the repository starts, decided **without knowing anything about any ecosystem** - it has
to be, because the plugins that do know are named in the config file this walk is looking for.

Walking up from `from`, stopping after a directory holding `.git`, the root is:

1. the **outermost** directory in that chain holding an `.rmanrc*` - outermost, because a
   *package* may have its own `.rmanrc` (that is a supported thing), and from inside such a
   package the nearest one is the package's, not the repository's;
2. otherwise the `.git` directory itself, the ordinary meaning of "repository root";
3. otherwise `from`, which is all that is left to go on.

**What "outermost" costs**, since the two cases genuinely conflict and only one can win: a
self-contained project nested inside a larger git repository *and sharing its `.git`* resolves
to the outer root, not to itself (measured). That is the same repository by any definition git
recognizes, so it is the defensible answer - and a nested project with a `.git` of its own is
found correctly, because the walk stops there before the outer `.rmanrc` is ever seen (also
measured). A per-package `.rmanrc` is the common case and it is the one served.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`from`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`deep?`

</td>
<td>

`number`

</td>
<td>

`10`

</td>
</tr>
</tbody>
</table>

## Returns

`string`
