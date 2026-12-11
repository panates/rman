[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / CloudflarePublishOptions

# CloudflarePublishOptions

**`publish.cloudflare.*`** - this target's own config block, declared beside it and reaching
`RmanConfig` through the `PublishTargetConfigs` slot `publish.command.ts` exports, as
`publish.docker.*` does.

Required once `"cloudflare"` is one of a package's `publish.target`s.

## Extends

- `CloudflarePublishOptionsKeys`
- [`ScopedVars`](ScopedVars.md)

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

<a id="property-after"></a> `after?`

</td>
<td>

 \| [`RunStepValue`](../type-aliases/RunStepValue.md) \| [`RunStepValue`](../type-aliases/RunStepValue.md)[]

</td>
<td>

Run after publishing succeeded.

</td>
</tr>
<tr>
<td>

<a id="property-before"></a> `before?`

</td>
<td>

 \| [`RunStepValue`](../type-aliases/RunStepValue.md) \| [`RunStepValue`](../type-aliases/RunStepValue.md)[]

</td>
<td>

Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list.

</td>
</tr>
<tr>
<td>

<a id="property-branch"></a> `branch?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Pages: the branch the deployment is made for - the project's production branch puts it live.
 Default `"main"`.

</td>
</tr>
<tr>
<td>

<a id="property-config"></a> `config?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Workers: the wrangler configuration file, relative to the package. Default: the first of
 `wrangler.jsonc`, `wrangler.json`, `wrangler.toml` in the package.

</td>
</tr>
<tr>
<td>

<a id="property-directory"></a> `directory?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Pages: the directory to upload, relative to the package. Default `"dist"`.

</td>
</tr>
<tr>
<td>

<a id="property-env"></a> `env?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Workers: the wrangler environment to deploy (`--env`) - one the configuration declares,
 `staging` or `production`.

</td>
</tr>
<tr>
<td>

<a id="property-files"></a> `files?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

Destination → source, both relative to the package:
`{ "dist/config.json": "deploy/cloudflare/config.json" }`. A source may be a file of any kind
or a directory. What a destination held is moved aside and put back once the target is done, so
each target sees only its own files.

</td>
</tr>
<tr>
<td>

<a id="property-kind"></a> `kind`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`"pages"` \| `"workers"`\>

</td>
<td>

What the package deploys as: `"pages"` - a directory of static files uploaded to a Pages
project (`wrangler pages deploy`) - or `"workers"` - a Worker, static assets included, as its
own wrangler configuration describes it (`wrangler deploy`).

</td>
</tr>
<tr>
<td>

<a id="property-project"></a> `project?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Pages: the project to deploy to. Required for `"pages"`.

</td>
</tr>
<tr>
<td>

<a id="property-variables"></a> `variables?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

Workers: variables the Worker reads from `env` at run time (`--var NAME:value`), over the
 configuration's own `vars`. Not for secrets - they show in the dashboard; those are
 `wrangler secret`'s. Pages takes none from the command line: a file through `files` instead.

</td>
</tr>
<tr>
<td>

<a id="property-vars"></a> `vars?`

</td>
<td>

`Record`\<`string`, `unknown`\>

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
</tbody>
</table>
