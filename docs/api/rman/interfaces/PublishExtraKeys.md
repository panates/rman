[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PublishExtraKeys

# PublishExtraKeys

The rest of `publish.*`: **one block per target, contributed by the target**.

`PublishTargetConfigs` is an empty interface on purpose - an extension point rather than a list.
`docker` below is the core's own target declaring its block; the `node` built-in adds `npm` the same way. Neither could be written here: which targets exist is whatever the
repository's plugins contribute.

**It had to be a slot, not two declarations of `publish`.** A key that arrives from two places is
`Interface 'RmanConfig' cannot simultaneously extend types ... Named property 'publish' of types ... are not identical`
(measured) - so `publish` is contributed once, here, and everything under
it merges into this one interface first.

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

`CloudflarePublishOptions`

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

`DockerPublishOptions`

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

`SpmPublishOptions`

</td>
<td>

`"spm"`'s settings - who may see the package, and which registry. Both optional.

</td>
</tr>
</tbody>
</table>
