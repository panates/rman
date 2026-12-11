[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ImportService

# ImportService

A service class - see `ListService` for the shape and `Service` for the three measured
consequences a namespace had. `repository` left the signature because the application carries it.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new ImportService(app): ImportService;
```

#### Parameters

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

`app`

</td>
<td>

[`RmanApplication`](RmanApplication.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`ImportService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### importRepo()

```ts
importRepo(sourcePath, options?): Promise<Result>;
```

Imports `sourcePath` (a local clone of some other git repository) as a new package under this
repository, preserving its **entire commit history** - every original commit, author, date and
message stays intact, just as if the package had always lived at its new path. Unlike copying
the files over and making one "import" commit, `git blame`/`git log --follow` keep working on
the imported files afterward.

How: every commit reachable from `sourcePath`'s HEAD is turned into a patch (
`git format-patch --root`, oldest first), each patch's file paths are rewritten to be prefixed
with the new subdirectory, then replayed onto this repository via `git am --3way` (preserving
authorship). A source repo with merge commits or binary-file renames can still trip up a patch
here or there - same caveat `lerna import` has, since both use this same replay approach rather
than a real merge (which real `git subtree` would give, at the cost of far less predictable
behavior across git versions - the reason this - and lerna - avoid it).

#### Parameters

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

`sourcePath`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/ImportService/interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Result`](../namespaces/ImportService/interfaces/Result.md)\>
