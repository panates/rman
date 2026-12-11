[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PublishExtraKeys

# PublishExtraKeys

The rest of `publish.*`: **one block per target, contributed by the target**.

`PublishTargetConfigs` is an extension point rather than a list: `docker` below is the core's own
target declaring its block; the `node` built-in adds `npm` the same way. Which targets exist is
whatever the repository's plugins contribute.

## Extends

- [`PublishTargetConfigs`](PublishTargetConfigs.md)
- `PublishHookKeys`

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

<a id="property-cloudflare"></a> `cloudflare?`

</td>
<td>

[`CloudflarePublishOptions`](CloudflarePublishOptions.md)

</td>
<td>

Required once `"cloudflare"` is one of a package's `publish.target`s - `kind` says Pages or
 Workers.

</td>
</tr>
<tr>
<td>

<a id="property-docker"></a> `docker?`

</td>
<td>

[`DockerPublishOptions`](DockerPublishOptions.md)

</td>
<td>

Required once `"docker"` is one of a package's `publish.target`s - `publish --target docker`
 errors clearly on a package that opts in here but leaves this out.

</td>
</tr>
<tr>
<td>

<a id="property-npm"></a> `npm?`

</td>
<td>

[`NpmPublishOptions`](../namespaces/RmanNodeConfig/interfaces/NpmPublishOptions.md)

</td>
<td>

The `npm` target's block, named after the target exactly as the core's `docker` one is.

</td>
</tr>
<tr>
<td>

<a id="property-spm"></a> `spm?`

</td>
<td>

[`SpmPublishOptions`](SpmPublishOptions.md)

</td>
<td>

`"spm"`'s settings - who may see the package, and which registry. Both optional.

</td>
</tr>
</tbody>
</table>
