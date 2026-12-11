[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ImportService

# ImportService

Imports another git repository into this one as a new package, keeping its commit history.
Reach it with `app.getService('import')`.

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
message stays intact, just as if the package had always lived at its new path.
`git blame`/`git log --follow` keep working on the imported files afterward.

Every commit reachable from `sourcePath`'s HEAD is turned into a patch (
`git format-patch --root`, oldest first), each patch's file paths are rewritten to be prefixed
with the new subdirectory, then replayed onto this repository via `git am --3way` (preserving
authorship). A source repo with merge commits or binary-file renames can still trip up a patch
here or there.

The new directory is `<dest>/<name>`, where `<name>` is the source's `package.json` name with
any `@scope/` part removed, or the source directory's basename when it has no usable
`package.json`. The commits land on the current branch of this repository.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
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
<td>

A local clone of the repository to import, resolved against the current
working directory. A URL is not accepted.

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/ImportService/interfaces/Options.md)

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Result`](../namespaces/ImportService/interfaces/Result.md)\>

The imported package's name, where it was placed and how many commits were replayed.

#### Throws

Error when `sourcePath` has no `.git` entry.

#### Throws

Error when the target directory already exists.

#### Throws

Error when the source repository has no commits.

#### Throws

Error when `git am` cannot apply a patch (`Unable to apply patches: ...`).

#### Example

```ts
const result = await app.getService('import').importRepo('../old-repo', { dest: 'libs' });
console.log(`${result.name}: ${result.commitCount} commits -> ${result.targetDir}`);
```
