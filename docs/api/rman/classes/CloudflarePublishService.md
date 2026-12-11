[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CloudflarePublishService

# CloudflarePublishService

Deploys packages to Cloudflare Pages or Workers through `wrangler`, once per version.

**Question B, like every target**: is *this version* already deployed? Each deploy is labelled
with the version - a Pages deployment's commit message is `<name>@<version>`, a Worker version's
tag is `v<version>` - and the plan reads those labels back, so a release run twice deploys once.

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

`plan`

</td>
<td>

[`Entry`](../namespaces/CloudflarePublishService/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/CloudflarePublishService/interfaces/Entry.md)[]\>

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

`options?`

</td>
<td>

[`Options`](../namespaces/CloudflarePublishService/interfaces/Options.md)

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../namespaces/CloudflarePublishService/interfaces/Deps.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/CloudflarePublishService/interfaces/Entry.md)[]\>
