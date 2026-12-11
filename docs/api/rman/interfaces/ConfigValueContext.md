[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ConfigValueContext

# ConfigValueContext

What a **value function** is handed - `clean: { include: ({ value, pkg }) => [...] }`.

The same scope a `${{ }}` expression sees, plus `value`. There is no asymmetry between the two
spellings and that is an invariant with a spec on it: the argument *is* the expression context
with `value` on it, so a member defined straight onto the argument would split them silently and
a config author would meet a name that works in one spelling and not the other.

**The config's own top-level keys are bound bare too**, and they cannot be typed here - they come
from the config being interpolated rather than from this object. Reach them through `pkg.config`
when a type matters, or accept `any` from the bare name.

**Not what a *step* function is handed.** `run.<script>.exec` and `version.<slot>` take a
`RunStepFn`, which gets a `RunStepContext` (`pkg`, `repository`, `cwd`, `runBin`, `logger`) when
its turn comes - a different object at a different time, which is the whole distinction the two
forms exist to draw. Never widen a step key to accept this one.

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
<tr>
<td>

<a id="property-value"></a> `value`

</td>
<td>

`any`

</td>
<td>

What this key resolved to in the layers **below** this one - the list form of it, so
`[...value, 'x']` needs no guard. `any` rather than a generic: the key's own type is what the
function must return, while `value` is whatever the layers underneath happened to produce, and
a scalar underneath arrives as a one-element list. See `previousValue`.

</td>
</tr>
</tbody>
</table>
