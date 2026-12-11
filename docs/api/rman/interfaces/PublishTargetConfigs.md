[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PublishTargetConfigs

# PublishTargetConfigs

Where a target declares its own `publish.<target>` config block. Augmented, never edited.

## Extended by

- [`PublishExtraKeys`](PublishExtraKeys.md)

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
