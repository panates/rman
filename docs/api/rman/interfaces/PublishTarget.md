[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PublishTarget

# PublishTarget

**Where a package's artifact ships, as a contribution** - one answer to "is this version on the
registry, and how do I push it", registered by a plugin and used by the `publish` command.

A config contributes targets through its `publishTargets` key, in declaration order. The core
registers `docker`, `cloudflare` and `spm`; the `node` built-in contributes `npm`
([NpmPublishTarget](../classes/NpmPublishTarget.md)).

A target owns three things:

- **Which packages are its own by default** (`platforms`, `claims`).
- **Its own CLI options**, merged into `publish`'s by the command.
- **`getPlan`/`applyPlan`** - what it would publish, then publishing it. `--dry-run` and the
  confirmation prompt are the command's business, not the target's.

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

<a id="property-describe"></a> `describe?`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

One line for `--target`'s help in `rman publish --help`.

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

The name `publish.target` and `--target` use, and the label printed beside a package.

</td>
</tr>
<tr>
<td>

<a id="property-options"></a> `options?`

</td>
<td>

`readonly`

</td>
<td>

`Record`\<`string`, [`CommandOption`](../namespaces/RmanConfig/type-aliases/CommandOption.md)\>

</td>
<td>

This target's own flags, merged into `publish`'s options.

Flat, not namespaced; two targets declaring the same name make `publish` throw, naming both.
Name a flag for the target when it genuinely belongs to one (`--docker-namespace`).

</td>
</tr>
<tr>
<td>

<a id="property-platforms"></a> `platforms?`

</td>
<td>

`readonly`

</td>
<td>

`string`[]

</td>
<td>

The technologies this target is for, by `Platform.name` - `['node']` for `npm`. Absent means
every platform, which is what a technology-agnostic target says (`docker` declares none).

On its own it is the whole of `claims`: a package of one of these platforms that declares no
`publish.target` ships here. With `claims` beside it, this narrows first and `claims` decides
within.

The same word `CommandMetadata.platforms` uses, and the same question.

</td>
</tr>
<tr>
<td>

<a id="property-publisheslast"></a> `publishesLast?`

</td>
<td>

`readonly`

</td>
<td>

`boolean`

</td>
<td>

Applied after every target without it. For a target whose artifact is built **from** what the
others publish - an image whose `Dockerfile` runs `npm install` - and so has to wait for them.

</td>
</tr>
</tbody>
</table>

## Methods

### applyPlan()

```ts
applyPlan(ctx, plan): Promise<Entry[]>;
```

Publishes every `'publish'` entry in `plan`, and returns what it did.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/PublishTarget/interfaces/Context.md)

</td>
</tr>
<tr>
<td>

`plan`

</td>
<td>

[`Entry`](../namespaces/PublishTarget/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/PublishTarget/interfaces/Entry.md)[]\>

***

### claims()?

```ts
claims?(pkg): boolean;
```

Whether a package that declares **no** `publish.target` at all ships here.

Absent means never - the target is opt-in, which is what `docker` is - unless `platforms` says
otherwise, in which case that is the answer. Present, it decides for the packages `platforms`
let through.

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

`boolean`

***

### getPlan()

```ts
getPlan(ctx): Promise<Entry[]>;
```

What this target *would* do - never publishes. Called even under `--dry-run`.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/PublishTarget/interfaces/Context.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/PublishTarget/interfaces/Entry.md)[]\>

***

### labelFor()?

```ts
labelFor?(pkg): string | undefined;
```

The name `rman list` shows for this package when it says more than `name` does - npm's is the
registry's host, `npm.pkg.github.com` for GitHub Packages. `undefined` shows `name`.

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

`string` \| `undefined`

***

### skipReason()?

```ts
skipReason?(pkg): string | undefined;
```

Why this target would leave a package it ships to alone, or `undefined` when it would not -
answered from the config and the manifest alone, with no registry and no build.

`publish.skip` is the core's and is asked before this (see `skipReasonFor`); a target answers
only what is its own, such as npm's `private`.

A target implementing it should call the same function from its own `getPlan`, or `rman list`
and the plan can disagree about which packages ship.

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

`string` \| `undefined`

***

### waitUntilAvailable()?

```ts
waitUntilAvailable?(ctx, published): Promise<Entry[]>;
```

Waits until what `applyPlan` just published is served by this target's registry, and returns
the entries that still are not when it gives up - none when everything showed up.

Asked by `publish` before a `publishesLast` target runs, so an image built from these packages
finds them. Absent, nothing waits for this target.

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

`ctx`

</td>
<td>

[`Context`](../namespaces/PublishTarget/interfaces/Context.md)

</td>
</tr>
<tr>
<td>

`published`

</td>
<td>

[`Entry`](../namespaces/PublishTarget/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/PublishTarget/interfaces/Entry.md)[]\>
