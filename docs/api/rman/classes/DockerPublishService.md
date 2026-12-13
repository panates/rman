[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / DockerPublishService

# DockerPublishService

Plans and runs `publish --target docker` for the application's repository: `getPlan` says what
would be pushed, `applyPlan` builds and pushes it.

Reach it with `app.getService('dockerPublish')`.

## Example

```ts
const docker = app.getService('dockerPublish');
const plan = await docker.getPlan({ ignoreDirty: true });
const result = await docker.applyPlan(plan);
```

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

Defaults: `architectures` is `["linux/amd64"]` and `dockerfile` is `Dockerfile`. `dockerfile`,
`buildContexts`, a file in `secrets` and `readme` are relative to the package's directory; `cwd`
is relative to the repository root and defaults to the package's directory.

A `buildArgs` value of exactly `"$NAME"` is replaced with `process.env.NAME`, or an empty string
when it is not set. A `secrets` value of `"$NAME"` reads the variable at build time and fails the
package when it is not set.

An image on Docker Hub needs its repository there before the push. A missing one is created
first, private unless `publish.docker.private` is `false`; an existing one is left as it is. When
the repository can be neither found nor created, the package fails before anything is built.

Each image is pushed as `<image>:<version>`, then `latest` for a release or the prerelease
identifier for a prerelease (none when the prerelease has no word, as in `2.0.0-1`), then every
`publish.docker.tags` entry. A calendar version counts as a release.

Updating the description needs the same DockerHub credentials. If it fails, the entry stays
published and a warning goes to stderr.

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

[`Entry`](../namespaces/DockerPublishService/interfaces/Entry.md)[]

</td>
<td>

The entries from [DockerPublishService.getPlan](#getplan). Only `publish` entries are built.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/DockerPublishService/interfaces/Entry.md)[]\>

The plan's entries in the same order. A pushed entry carries `artifact` with the image
and its digest when buildx reported one. A failed entry has status `'error'` and the reason.

#### Throws

Error when there is a `'publish'` entry and `DOCKERHUB_USERNAME` or `DOCKERHUB_PASSWORD`
is not set, or when `docker login` fails. Nothing is built then.

***

### getPlan()

```ts
getPlan(options?, deps?): Promise<Entry[]>;
```

Computes what `publish --target docker` *would* do. Unlike the npm side (opt-out via
`"private"`), the docker target is opt-in: only packages whose own (cascaded)
`.rmanrc "publish.target"` includes `"docker"` are candidates at all - everything else is left
out of the plan entirely, not shown as `'skip'`. A package with `.rmanrc "publish.skip"` is
left out the same way.

A candidate missing the required `publish.docker.image` config is `'error'`. A candidate with
uncommitted local changes is `'error'` too, unless `options.ignoreDirty` downgrades it to
`'skip'` - same rule the npm side uses. Otherwise, whether `<image>:<version>` already exists on
the registry (via `docker manifest inspect`, queried concurrently) decides the rest:
`'up-to-date'` if so, `'publish'` if not.

A bare `publish.docker.image` (no `/`) is prefixed with `options.namespace`, then with the
`DOCKERHUB_NAMESPACE` environment variable; with neither, the entry is `'error'`. A registry
check that fails for any reason reads as "not published". Each entry's `detail` lists every
tag it would push.

A package's problem becomes an `'error'` entry; the method does not throw for it.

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

[`Options`](../namespaces/DockerPublishService/interfaces/Options.md)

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

[`Deps`](../namespaces/DockerPublishService/interfaces/Deps.md)

</td>
<td>

Test seams. Leave empty to ask the registry with `docker manifest inspect`.

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`Entry`](../namespaces/DockerPublishService/interfaces/Entry.md)[]\>

One entry per candidate package, in topological order.
