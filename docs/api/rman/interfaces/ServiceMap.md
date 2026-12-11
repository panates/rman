[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ServiceMap

# ServiceMap

Every service the application can hand out, by name.

Declaration-merged, like `RmanConfigKeys`: the core declares its own here, and a plugin adds its
own from its own package with `declare module 'rman'`. That is what keeps `getService` typed.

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

<a id="property-changelog"></a> `changelog`

</td>
<td>

[`ChangelogService`](../classes/ChangelogService.md)

</td>
<td>

The [ChangelogService](../classes/ChangelogService.md).

</td>
</tr>
<tr>
<td>

<a id="property-cloudflarepublish"></a> `cloudflarePublish`

</td>
<td>

[`CloudflarePublishService`](../classes/CloudflarePublishService.md)

</td>
<td>

The [CloudflarePublishService](../classes/CloudflarePublishService.md).

</td>
</tr>
<tr>
<td>

<a id="property-config"></a> `config`

</td>
<td>

`ConfigService`

</td>
<td>

The `config` service. It has no methods of its own yet.

</td>
</tr>
<tr>
<td>

<a id="property-dockerpublish"></a> `dockerPublish`

</td>
<td>

[`DockerPublishService`](../classes/DockerPublishService.md)

</td>
<td>

The [DockerPublishService](../classes/DockerPublishService.md).

</td>
</tr>
<tr>
<td>

<a id="property-exec"></a> `exec`

</td>
<td>

[`ExecService`](../classes/ExecService.md)

</td>
<td>

The [ExecService](../classes/ExecService.md).

</td>
</tr>
<tr>
<td>

<a id="property-githubrelease"></a> `githubRelease`

</td>
<td>

[`GithubReleaseService`](../classes/GithubReleaseService.md)

</td>
<td>

The [GithubReleaseService](../classes/GithubReleaseService.md).

</td>
</tr>
<tr>
<td>

<a id="property-import"></a> `import`

</td>
<td>

[`ImportService`](../classes/ImportService.md)

</td>
<td>

The [ImportService](../classes/ImportService.md).

</td>
</tr>
<tr>
<td>

<a id="property-list"></a> `list`

</td>
<td>

[`ListService`](../classes/ListService.md)

</td>
<td>

The [ListService](../classes/ListService.md).

</td>
</tr>
<tr>
<td>

<a id="property-run"></a> `run`

</td>
<td>

[`RunService`](../classes/RunService.md)

</td>
<td>

The [RunService](../classes/RunService.md).

</td>
</tr>
<tr>
<td>

<a id="property-spmpublish"></a> `spmPublish`

</td>
<td>

[`SpmPublishService`](../classes/SpmPublishService.md)

</td>
<td>

The [SpmPublishService](../classes/SpmPublishService.md).

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version`

</td>
<td>

[`VersionService`](../classes/VersionService.md)

</td>
<td>

The [VersionService](../classes/VersionService.md).

</td>
</tr>
</tbody>
</table>
