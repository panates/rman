[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigScope

# ConfigScope

What a `${{ ... }}` expression can see - the bindings of the fresh global it is evaluated in.

Alongside these, **the config's own top-level keys are bound bare** (`${{ changelog.filePath }}`,
`${{ clean.include }}`) - see `interpolateConfig`. A name here wins over a config key of the same
name.

**Bare `${{ version }}` is the `version` *options block*, not the package's version string** -
that is `${{ pkg.version }}`.

`value` - what the key resolved to in the layers below - is bound in an expression too, exactly
as `ConfigValueContext.value` describes it for a value function.

How an expression is evaluated:

- The contents are JavaScript, run in a fresh V8 context holding only these bindings. That is a
  clean scope, not a sandbox. An expression still running after one second fails.
- A string that is nothing but one expression keeps that value's own type
  (`"${{ pkg.manifest.private === true }}"` is a boolean). Embedded in other text the result is
  stringified, and a `null` or `undefined` result there is an error.
- A failing expression throws, naming the config path that holds it and the file it was written
  in.
- A bare `{{ ... }}` is left alone. To emit a literal `${{`, write `${{ '${{' }}`.
- `version.before`/`.exec`/`.after` are evaluated by `version` itself, which is why
  `pkg.targetVersion` can be read there and nowhere else.

## Extended by

- [`ConfigValueContext`](ConfigValueContext.md)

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

A copy of `process.env` taken when the scope was built. Writing to it changes nothing.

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
for a file that does not say (`read('.npmrc', 'ini')`). The extension is matched without regard
to case.

**Throws** when:
- the file is absent, as `file.resolve` does - compose with `file.exists` when its absence is a
  case to handle;
- the path is empty or not a string, or names a directory;
- the extension is none of the above and no format was named;
- the file does not parse in its format (malformed XML included).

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

The repository root, as a package, plus what only the repository knows (`monorepo`,
 `packages`, `package()`). The same object for every package.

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
</tbody>
</table>
