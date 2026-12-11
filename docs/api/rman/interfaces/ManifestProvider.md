[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ManifestProvider

# ManifestProvider

Where a package's identity is written, and how to change it - and, through `versionScheme`, how
its versions are numbered. A platform supplies one; the `node` built-in contributes the
`package.json` one.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-filename"></a> `fileName`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

The file this looks for, relative to a package directory - `'package.json'`. Used to report
 what was missing, and by `import` when grafting an external repository in.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

**The ecosystem this provider speaks for**, surfaced on every package it reads as
`Package.provider` - `'node'` for the built-in of that name. Short and about the technology,
not about the file.

Code that knows one ecosystem checks it before acting on a package:
`if (pkg.provider === 'node')`.

</td>
</tr>
<tr>
<td>

<a id="property-versionscheme"></a> `versionScheme?`

</td>
<td>

`readonly`

</td>
<td>

[`VersionScheme`](../classes/VersionScheme.md)

</td>
<td>

How this ecosystem numbers versions. Defaults to semver when a provider has no opinion; set it
 when the ecosystem's numbering is not semver (PEP 440, for one).

</td>
</tr>
</tbody>
</table>

## Methods

### dependencies()?

```ts
dependencies?(manifest, candidates): Package[];
```

Which of `candidates` this package declares a dependency on.

The *field names* are the ecosystem's: npm spreads four of them
(`dependencies`/`devDependencies`/`peerDependencies`/`optionalDependencies`), Cargo has
`[dev-dependencies]` and `[build-dependencies]`, `go.mod` has one `require` block. rman only
wants the edges of the graph, so the provider reads its own manifest and returns the packages.

Omit it and a package has no declared dependencies beyond `.rmanrc "dependencies"`.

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

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
<tr>
<td>

`candidates`

</td>
<td>

readonly [`Package`](../classes/Package.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

[`Package`](../classes/Package.md)[]

***

### publishedVersion()?

```ts
publishedVersion?(pkg): Promise<string | undefined>;
```

The version of `pkg` this ecosystem's registry currently reports, or `undefined` for anything
that is not an answer (never published, no network, private with no access).

Read for one purpose, and it is not "has this been published": `ChangeHashService.detect` uses
the version string to guess a tag name, and uses it only if a tag by that name exists in git.
Never compare this against the local manifest version; that is `publish`'s question.

Optional - without it, git tags are the only source.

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

`pkg`

</td>
<td>

[`Package`](../classes/Package.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### read()

```ts
read(dir): Manifest | undefined;
```

Reads the manifest in `dir`. Returns `undefined` when this directory holds no package of this
 kind, rather than throwing.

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

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Manifest`](Manifest.md) \| `undefined`

***

### referencesTo()?

```ts
referencesTo?(
   manifest, 
   dependency, 
   version, 
   current?
): Reference[];
```

Every reference this manifest makes to the in-repo package `dependency`, one per field naming
it, each judged against `version` - whether the range written there accepts it, and the range
with its lower bound raised to it.

`current` is the version `dependency` has now. Given, a reference that follows the dependency by
itself is judged too, as the range it was published with (`publishedAs`).

Used by `.rmanrc "version.dependentRanges": keep` instead of `updateDependencyVersions`: a
hand-written range is left alone while it accepts the new version, moved to accept it when it
does not, and has its floor raised when the package holding it is released for reasons of its
own.

Omit it and a package has no ranges to keep, so `keep` behaves like `rewrite` for it.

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

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
<tr>
<td>

`dependency`

</td>
<td>

`string`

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
<tr>
<td>

`current?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Reference`](../namespaces/ManifestProvider/interfaces/Reference.md)[]

***

### runtimeDependencies()?

```ts
runtimeDependencies?(manifest, candidates): Package[];
```

Which of `candidates` this package's artifact needs where it runs - what a consumer installs
with it, or what an image built from it carries. A subset of `dependencies`: npm leaves out
`devDependencies` and optional peers.

Omit it and every dependency counts.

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

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
<tr>
<td>

`candidates`

</td>
<td>

readonly [`Package`](../classes/Package.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

[`Package`](../classes/Package.md)[]

***

### selector()?

```ts
selector?(manifest, dir): string | undefined;
```

**What addresses this package** - what a `"[glob]"` block and `--scope`/`--ignore` match
against, and what has to be unique within a repository.

Return `undefined` where the ecosystem has no usable name; the repository then assigns one with
`.rmanrc "name"`. Separate from `Manifest.name`, which is what the package calls itself.

Omit it and the manifest's name is used.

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

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
<tr>
<td>

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

***

### setReference()?

```ts
setReference?(
   manifest, 
   field, 
   dependency, 
   range
): void;
```

Writes `range` as this manifest's reference to `dependency` in `field` - one of the fields
`referencesTo` reported. Mutates `manifest.raw`, like `updateDependencyVersions`.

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

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
<tr>
<td>

`field`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`dependency`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`range`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### splitName()?

```ts
splitName?(name): object;
```

Splits a package name into the parts a config expression can ask for - `${{ pkg.scope }}` and
`${{ pkg.unscopedName }}`.

Omit it and a name has no scope and is its own unscoped form.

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

`name`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`scope?`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`unscopedName`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

***

### stampVersion()?

```ts
stampVersion?(
   file, 
   content, 
   version, 
   options?
): string | undefined;
```

Rewrites `content` so the version it hard-codes reads `version`, for a file
`.rmanrc "version.stamp"` lists - returning `undefined` when there is nothing to change, so the
caller writes nothing and can report a file that matched nothing.

`file` is the absolute path, for a provider that keys off the extension (a `.ts` constant and a
`Chart.yaml` are both npm-adjacent and are not the same rewrite). `options.constant` is the
identifier the repository says holds it, from the config - a provider whose format has no
identifier ignores it.

`stampVersionConstant` is exported for the common case; delegating to it is one line.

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

`file`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`content`

</td>
<td>

`string`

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
<tr>
<td>

`options?`

</td>
<td>

\{ `constant?`: `string`; \}

</td>
</tr>
<tr>
<td>

`options.constant?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

***

### updateDependencyVersions()?

```ts
updateDependencyVersions?(manifest, bumped): void;
```

Rewrites this manifest's references to in-repo packages that just got a new version.

`bumped` maps a package to the version it is being given. What a "reference" looks like is
entirely the ecosystem's: npm has four dependency fields and a `"workspace:"` protocol whose
bare selectors resolve at publish time and must *not* be rewritten; Cargo has `path`
dependencies that carry no version at all.

Mutates `manifest.raw` in place - the caller writes it out afterwards, in the same pass that
wrote the new version.

Omit it and nothing is rewritten, which is correct for an ecosystem that references siblings
by path.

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

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
<tr>
<td>

`bumped`

</td>
<td>

`ReadonlyMap`\<[`Package`](../classes/Package.md), `string`\>

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### write()

```ts
write(dir, manifest): void | string[];
```

Writes `manifest` back. Only ever called with a manifest this provider produced.

Returns the absolute paths of any **other** files it changed to keep the ecosystem consistent
with the new version - a Cargo workspace's member `Cargo.toml`s and its `Cargo.lock` - so
`version` commits them with the manifest. Nothing, or an empty list, when it wrote the manifest
alone.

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

`dir`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`manifest`

</td>
<td>

[`Manifest`](Manifest.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`void` \| `string`[]
