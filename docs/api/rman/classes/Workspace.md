[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Workspace

# Workspace

A repository's layout, resolved: which directories hold packages, which technology claims each of
them, what each one answers to, and the **raw** config each one ends up with.

Built with [Workspace.create](#create), which runs the whole resolution; the constructor is
protected, so there is no such thing as a half-built workspace.

The configs it produces are **raw** - every `${{ }}` and every value function is still
unevaluated. Resolving one needs `pkg`, `repository` and `git`, which belong to the repository
rather than to its layout; `ConfigInterpolator` is the step after this.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-packages"></a> `packages`

</td>
<td>

`readonly`

</td>
<td>

[`Package`](Package.md)[]

</td>
<td>

`[]`

</td>
<td>

Every package below the root, depth-first.

</td>
</tr>
<tr>
<td>

<a id="property-platforms"></a> `platforms`

</td>
<td>

`readonly`

</td>
<td>

[`Platform`](../interfaces/Platform.md)[]

</td>
<td>

`[]`

</td>
<td>

Every technology in play, in contribution order - which is what decides who claims a
 directory, since the first that recognizes it wins.

</td>
</tr>
<tr>
<td>

<a id="property-plugins"></a> `plugins`

</td>
<td>

`readonly`

</td>
<td>

[`Plugin`](../interfaces/Plugin.md)[]

</td>
<td>

`[]`

</td>
<td>

Every plugin in play, in load order: the ones passed in first, then each level's own.

</td>
</tr>
<tr>
<td>

<a id="property-rootdir"></a> `rootDir`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

The repository root - where the walk starts and what every directory chain is relative to.

</td>
</tr>
<tr>
<td>

<a id="property-rootpackage"></a> `rootPackage`

</td>
<td>

`public`

</td>
<td>

[`Package`](Package.md)

</td>
<td>

`undefined`

</td>
<td>

The root directory's own package. Not one of `packages`, which holds the members.

</td>
</tr>
</tbody>
</table>

## Accessors

### monorepo

#### Get Signature

```ts
get monorepo(): boolean;
```

Whether the walk found packages *below* the root - i.e. whether this is a monorepo.

`false` means the root is the repository's one and only package, which is what decides whether
a `"[glob]"` selector speaks for it (see `Workspace._speaksFor`).

##### Returns

`boolean`

## Methods

### packageAt()

```ts
packageAt(dirname): Package | undefined;
```

The package at a directory, root included, or `undefined` for one that holds none.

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

`dirname`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Package`](Package.md) \| `undefined`

***

### create()

```ts
static create(rootDir, options): Promise<Workspace>;
```

Builds a workspace and resolves it: discovery, selectors, and every package's raw config.

A subclass inherits this and gets an instance of itself. Its declared return type stays
`Workspace`, so a subclass wanting its own declares a one-line `create` that calls this.

Config files are read and plugins loaded along the way; `${{ }}` expressions are left
unevaluated.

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

`rootDir`

</td>
<td>

`string`

</td>
<td>

the repository root

</td>
</tr>
<tr>
<td>

`options`

</td>
<td>

[`Options`](../namespaces/Workspace/interfaces/Options.md)

</td>
<td>

the application, and what to start with

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`Workspace`\>

#### Throws

Error when two packages below the root answer to one selector.

#### Throws

Error when a `"name"` is not a non-empty string.

#### Throws

Error when a `"platform"` names a platform nobody registered, names one that does not
  recognize the directory, is an expression, or is not a non-empty string.

#### Throws

Error when `"packages"` is not a glob or a list of them, or lists a directory no
  registered platform recognizes.

#### Throws

Error when a level's config is refused while it is read - two config files in one
  directory, an `extends` cycle, a misplaced selector block, or a `plugins` / `platforms` entry
  not declared with `definePlugin` / `definePlatform`.

#### Example

```ts
const workspace = await Workspace.create('/path/to/repo', { app });
for (const pkg of workspace.packages) console.log(pkg.selector, pkg.dirname);
```
