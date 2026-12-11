[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / SpmPublishOptions

# SpmPublishOptions

**`publish.spm.*`** - this target's own config block, reaching `RmanConfig` through the
`PublishTargetConfigs` slot `publish.command.ts` exports, as `publish.docker.*` does.

## Extends

- `SpmPublishOptionsKeys`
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

<a id="property-access"></a> `access?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`"public"` \| `"private"`\>

</td>
<td>

Who may see the package: `"public"` or `"private"`. spm's own default - a new package is
 private - applies when unset. `--spm-access` overrides it.

</td>
</tr>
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

<a id="property-registry"></a> `registry?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

The registry's address. spm's own default - `SB_REGISTRY_URL`, else registry.syncbridge.io -
 applies when unset. `--spm-registry` overrides it.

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
