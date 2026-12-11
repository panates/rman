[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / DockerPublishService

# DockerPublishService

A service class - see `ListService` for the shape and `Service` for the three measured
consequences a namespace had. `repository` left the signature because the application carries it.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new DockerPublishService(app): DockerPublishService;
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

`DockerPublishService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### applyPlan()

```ts
applyPlan(plan): Promise<Entry[]>;
```

Publishes every `'publish'` entry in `plan`: one `docker login` and one `docker buildx create`
up front (each package's own build reuses them), then per package a single
`docker buildx build --push` using that package's `publish.docker` config (architectures, named
build-contexts, build-args, an optional `cwd` override). A package's `publish.docker.readme`
file (default `DOCKER_README.md`), if present, updates the DockerHub repo description
afterward. A package's own failure doesn't stop unrelated packages elsewhere in the plan.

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

[`Entry`](../namespaces/DockerPublishService/interfaces/Entry.md)[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/DockerPublishService/interfaces/Entry.md)[]\>

***

### getPlan()

```ts
getPlan(options?, deps?): Promise<Entry[]>;
```

Computes what `publish --target docker` *would* do. Unlike the npm side (opt-out via
`"private"`), the docker target is opt-in: only packages whose own (cascaded)
`.rmanrc "publish.target"` includes `"docker"` are candidates at all - everything else is left
out of the plan entirely, not shown as `'skip'`, since most packages in a repo aren't docker
images.

A candidate missing the required `publish.docker.image` config is `'error'` - a clear, blocking
misconfiguration (opted into the target, forgot the config) rather than a silent no-op. A
candidate with uncommitted local changes is `'error'` too, unless `options.ignoreDirty`
downgrades it to `'skip'` - same rule the npm side uses. Otherwise, whether `<image>:<version>`
already exists on the registry (via `docker manifest inspect`, queried concurrently) decides
the rest: `'up-to-date'` if so, `'publish'` if not.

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

[`Options`](../namespaces/DockerPublishService/interfaces/Options.md)

</td>
</tr>
<tr>
<td>

`deps?`

</td>
<td>

[`Deps`](../namespaces/DockerPublishService/interfaces/Deps.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/DockerPublishService/interfaces/Entry.md)[]\>
