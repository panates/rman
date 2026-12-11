[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CloudflarePublishService

# CloudflarePublishService

Deploys packages to Cloudflare Pages or Workers through `wrangler`, once per version.

**Question B, like every target**: is *this version* already deployed? Each deploy is labelled
with the version - a Pages deployment's commit message is `<name>@<version>`, a Worker version's
tag is `v<version>` - and the plan reads those labels back, so a release run twice deploys once.

Reach it with `app.getService('cloudflarePublish')`.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new CloudflarePublishService(app): CloudflarePublishService;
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

`CloudflarePublishService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### applyPlan()

```ts
applyPlan(plan): Promise<Entry[]>;
```

Deploys every `'publish'` entry with `wrangler`, one package after another. A failure is that
package's alone and is reported on its entry.

A Pages deploy fails when its directory does not exist. `wrangler` runs from `node_modules`
when installed, otherwise through `npx --yes wrangler`.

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

`plan`

</td>
<td>

[`Entry`](../namespaces/CloudflarePublishService/interfaces/Entry.md)[]

</td>
<td>

The entries from [CloudflarePublishService.getPlan](#getplan). Only `publish` entries are deployed.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/CloudflarePublishService/interfaces/Entry.md)[]\>

The plan's entries in the same order. A failed entry has status `error` and the reason.

***

### getPlan()

```ts
getPlan(options?, deps?): Promise<Entry[]>;
```

What `publish --target cloudflare` would do. Only packages naming `"cloudflare"` in their own
`publish.target` are candidates. A candidate whose config is incomplete, whose working tree is
dirty (unless `ignoreDirty`), or that runs without `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID`
is an `'error'`; otherwise it is `'up-to-date'` when its version is already deployed and
`'publish'` when it is not.

A Pages package deploys `dist` to branch `main` unless `publish.cloudflare.directory` or
`branch` says otherwise. A Workers package uses `publish.cloudflare.config`, or the first of
`wrangler.jsonc`, `wrangler.json` and `wrangler.toml` in its directory.

A check that cannot reach Cloudflare reads as "not deployed". A package's problem becomes an
`'error'` entry; the method does not throw for it.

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

`options?`

</td>
<td>

[`Options`](../namespaces/CloudflarePublishService/interfaces/Options.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../namespaces/CloudflarePublishService/interfaces/Deps.md)

</td>
<td>

Test seams. Leave empty to ask Cloudflare.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/CloudflarePublishService/interfaces/Entry.md)[]\>

One entry per candidate package, in topological order.
