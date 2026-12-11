[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigScope

# ConfigScope

What a `${{ ... }}` expression can see - the bindings of the fresh global it is evaluated in.
Namespaced rather than a flat bag of loose names: one obvious place per fact, and room to add
helpers to `pkg`/`repository` later without crowding the global.

Alongside these, **the config's own top-level keys are bound bare** (`${{ changelog.filePath }}`,
`${{ clean.include }}`) - see `interpolateConfig`. They are not listed here because they come
from the config being interpolated, not from this object; a name here wins over a config key of
the same name.

**Trap: bare `${{ version }}` is the `version` *options block*, not the package's version
string** - that is `${{ pkg.version }}`. Same word, two different things, and the plain one
belongs to the config because every other config key is reachable that way.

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

`GitScope`

</td>
<td>

The checkout: branch, sha, whether the tree is dirty.

**Top level, not `repository.git`** - which is where it used to be, and the move is the point.
`repository` shares its shape with `pkg` because the repository root *is* a package, and its
only other members (`monorepo`, `packages`, `package()`) say something about the repository as
a container of packages. A branch name says nothing about any package; it describes the
working tree every one of them happens to be sitting in - the same kind of ambient fact as
`env`, and it belongs beside it.

**Read from git only if an expression actually asks**, then remembered for the whole run: every
command resolves config, and a repository that never mentions git must not pay for one. See
`Repository.configScope` for the getter, and `interpolateConfig` for why the context is built
from property descriptors rather than a spread - a spread would fire this getter on every
command, which is exactly what moving it up here risked.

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

Node's own `node:path` - `${{ path.join(pkg.dirname, 'LICENSE') }}`, rather than gluing
strings with `+ "/" +` and getting a double separator or none.

The platform's flavour, not `path.posix`, so a joined path is the one the shell on *this*
machine understands; `path.posix` and `path.win32` are reachable through it when a config
genuinely needs one of them (a Docker image path, say, which is always posix).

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

The package the config was resolved for - which is what lets one declaration at the root
 still say something package-specific.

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

**A manifest is `pkg.manifest`, not this.** `read('package.json')` works and is the wrong
answer: which file a package's identity lives in belongs to the ecosystem, so that expression
is already wrong in a Cargo package sitting beside a Node one.

The result is **deeply frozen and shared** - see `readStructuredFile`. Spread it to change it.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository`

</td>
<td>

`RepositoryScope`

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

rman's own `semver`, for the arithmetic every release config eventually wants
 (`semver.major(pkg.version)`).

</td>
</tr>
</tbody>
</table>
