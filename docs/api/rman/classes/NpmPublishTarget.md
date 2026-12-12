[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / NpmPublishTarget

# NpmPublishTarget

**npm, as a publish target**: by default every package read through the `node` platform ships
here; the plan asks the registry which versions are already published, and the publish runs the
configured package manager's own `publish`. A config declares it as
`publishTargets: [new NpmPublishTarget()]`.

## Implements

- [`PublishTarget`](../interfaces/PublishTarget.md)

## Constructors

### Constructor

```ts
new NpmPublishTarget(): NpmPublishTarget;
```

#### Returns

`NpmPublishTarget`

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-describe"></a> `describe`

</td>
<td>

`string`

</td>
<td>

`'Publish to an npm registry (npm/yarn/pnpm/bun publish)'`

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

`string`

</td>
<td>

`NPM_TARGET`

</td>
<td>

The name `publish.target` and `--target` use, and the label printed beside a package.

</td>
</tr>
<tr>
<td>

<a id="property-options"></a> `options`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

This target's own flags, merged into `publish`'s options.

Flat, not namespaced; two targets declaring the same name make `publish` throw, naming both.
Name a flag for the target when it genuinely belongs to one (`--docker-namespace`).

</td>
</tr>
<tr>
<td>

`options.access`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.access.choices`

</td>
<td>

`string`[]

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.access.describe`

</td>
<td>

`string`

</td>
<td>

'npm publish --access \<public\|restricted\> - required by the registry for a new scoped package'

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.access.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.contents`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.contents.describe`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.contents.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.contents.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.otp`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.otp.describe`

</td>
<td>

`string`

</td>
<td>

`'npm publish --otp <otp> - a 2FA one-time password, for registries that require it'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.otp.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.otp.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.packageManager`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.packageManager.choices`

</td>
<td>

readonly \[`"npm"`, `"yarn"`, `"pnpm"`, `"bun"`\]

</td>
<td>

`CiService.PACKAGE_MANAGERS`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.packageManager.cliName`

</td>
<td>

`string`

</td>
<td>

`'package-manager'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.packageManager.describe`

</td>
<td>

`string`

</td>
<td>

'Package manager to publish with (default: .rmanrc "packageManager.node", else the lockfile\\'s, else npm)'

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.packageManager.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.registry`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.registry.describe`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.registry.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.registry.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.staged`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.staged.describe`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.staged.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.staged.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.tag`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.tag.describe`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.tag.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.tag.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.userconfig`

</td>
<td>

`object`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.userconfig.describe`

</td>
<td>

`string`

</td>
<td>

`'Path to a custom .npmrc to use for both the registry check and the actual publish'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.userconfig.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.userconfig.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-platforms"></a> `platforms`

</td>
<td>

`string`[]

</td>
<td>

`...`

</td>
<td>

npm's alone: a package rman read through the `node` platform.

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

`Promise`\<[`Entry`](../namespaces/PublishService/interfaces/Entry.md)[]\>

#### Implementation of

[`PublishTarget`](../interfaces/PublishTarget.md).[`applyPlan`](../interfaces/PublishTarget.md#applyplan)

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

`Promise`\<[`Entry`](../namespaces/PublishService/interfaces/Entry.md)[]\>

#### Implementation of

[`PublishTarget`](../interfaces/PublishTarget.md).[`getPlan`](../interfaces/PublishTarget.md#getplan)

***

### labelFor()

```ts
labelFor(pkg): string | undefined;
```

The registry's host where `publishConfig.registry` names one other than npm's own.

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

[`Package`](Package.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

#### Implementation of

[`PublishTarget`](../interfaces/PublishTarget.md).[`labelFor`](../interfaces/PublishTarget.md#labelfor)

***

### skipReason()

```ts
skipReason(pkg): string | undefined;
```

npm's `private` rule, the same function `getPlan` asks.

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

[`Package`](Package.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

#### Implementation of

[`PublishTarget`](../interfaces/PublishTarget.md).[`skipReason`](../interfaces/PublishTarget.md#skipreason)

***

### waitUntilAvailable()

```ts
waitUntilAvailable(ctx, published): Promise<Entry[]>;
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

`Promise`\<[`Entry`](../namespaces/PublishService/interfaces/Entry.md)[]\>

#### Implementation of

[`PublishTarget`](../interfaces/PublishTarget.md).[`waitUntilAvailable`](../interfaces/PublishTarget.md#waituntilavailable)
