[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigValueContext

# ConfigValueContext

What a **value function** is handed - `clean: { include: ({ value, pkg }) => [...] }`.

The same scope a `${{ }}` expression sees, plus `value`.

**The config's own top-level keys are bound bare too**, and they cannot be typed here - they come
from the config being interpolated rather than from this object. Reach them through `pkg.config`
when a type matters, or accept `any` from the bare name.

**Not what a *step* function is handed.** `run.<script>.exec` and `version.<slot>` take a
`RunStepFn`, which gets a `RunStepContext` (`pkg`, `repository`, `cwd`, `runBin`, `logger`) when
its turn comes.

## Extends

- [`ConfigScope`](ConfigScope.md)

## Indexable

```ts
[key: string]: any
```

The config's own top-level keys, bound bare - `vars`, `publish`, `clean`, …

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

<a id="property-env"></a> `env`

</td>
<td>

`Record`\<`string`, `string` \| `undefined`\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-file"></a> `file`

</td>
<td>

[`FileScope`](FileScope.md)

</td>
<td>

Paths, resolved against the package the config was resolved for.

</td>
</tr>
<tr>
<td>

<a id="property-git"></a> `git`

</td>
<td>

[`GitScope`](GitScope.md)

</td>
<td>

The checkout: branch, sha, whether the tree is dirty.

Read from git only if an expression actually asks, then remembered for the whole run.

</td>
</tr>
<tr>
<td>

<a id="property-path"></a> `path`

</td>
<td>

*typeof* `path`

</td>
<td>

Node's own `node:path` - `${{ path.join(pkg.dirname, 'LICENSE') }}`.

The platform's flavour, not `path.posix`; `path.posix` and `path.win32` are reachable through
it when a config needs one of them (a Docker image path, say, which is always posix).

</td>
</tr>
<tr>
<td>

<a id="property-pkg"></a> `pkg`

</td>
<td>

[`PackageScope`](PackageScope.md)

</td>
<td>

The package the config was resolved for.

</td>
</tr>
<tr>
<td>

<a id="property-read"></a> `read`

</td>
<td>

`ReadFile`

</td>
<td>

The **contents** of a structured file - `${{ read('tsconfig.json').compilerOptions.outDir }}` -
where `file` answers only where one is. Resolved against `pkg.dirname` like `file`, so a
`"[*]"` block asks each package about its own; a repository-level file is reached through
`read(path.join(repository.dirname, ...))`.

`.json`, `.yml`/`.yaml`, `.ini` and XML (`.xml`, `.csproj`, `.vbproj`, `.fsproj`, `.props`,
`.targets`, `.nuspec`, `.plist`, returned as a DOM document) by extension, or name the format
for a file that does not say (`read('.npmrc', 'ini')`). **Throws** when the file is absent, as `file.resolve` does - compose
with `file.exists` when its absence is a case to handle.

A package's manifest is `pkg.manifest`, not `read('package.json')`.

The result is **deeply frozen and shared** - see `readStructuredFile`. Spread it to change it.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository`

</td>
<td>

[`RepositoryScope`](RepositoryScope.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-semver"></a> `semver`

</td>
<td>

`__module`

</td>
<td>

rman's own `semver`, for version arithmetic (`semver.major(pkg.version)`).

</td>
</tr>
<tr>
<td>

<a id="property-value"></a> `value`

</td>
<td>

`any`

</td>
<td>

What this key resolved to in the layers **below** this one - the list form of it, so
`[...value, 'x']` needs no guard; a scalar underneath arrives as a one-element list. See
`previousValue`.

</td>
</tr>
</tbody>
</table>
