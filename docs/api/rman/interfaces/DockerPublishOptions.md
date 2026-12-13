[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / DockerPublishOptions

# DockerPublishOptions

**`publish.docker.*`** - this target's own config block, declared here rather than centrally.

Reaches `RmanConfig` through the `PublishTargetConfigs` slot `publish.command.ts` exports, which
is the same slot the `node` built-in declares `publish.npm.*` in. Whoever reads a key declares it: the
only thing that reads these is `DockerPublishService`, two files away.

Required once `"docker"` is one of a package's `publish.target`s - `publish --target docker`
errors clearly on a package that opts in and leaves this out.

## Extends

- `DockerPublishOptionsKeys`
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

<a id="property-architectures"></a> `architectures?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`[]\>

</td>
<td>

The architectures to build for - `docker buildx build --platform`. Default `["linux/amd64"]`.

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

<a id="property-buildargs"></a> `buildArgs?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

`docker buildx build --build-arg <name>=<value>` entries - a value of exactly `"$NAME"`
 expands to `process.env.NAME` at build time (e.g. to pass a CI secret through).

</td>
</tr>
<tr>
<td>

<a id="property-buildcontexts"></a> `buildContexts?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

Named `docker buildx build --build-context <name>=<path>` entries, keyed by name - each
 path is relative to the package's own directory (or absolute).

</td>
</tr>
<tr>
<td>

<a id="property-cache"></a> `cache?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<\{ `from?`: `string` \| `string`[]; `to?`: `string` \| `string`[]; \}\>

</td>
<td>

`--cache-from` / `--cache-to` - where the build reads and writes its layer cache
 (`type=gha` on GitHub Actions). Each a single value or a list.

</td>
</tr>
<tr>
<td>

<a id="property-cwd"></a> `cwd?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Build `cwd` override, relative to the repository root - only needed when the Dockerfile's
 own `COPY`/`ADD` paths expect something other than the package's own directory (rare).

</td>
</tr>
<tr>
<td>

<a id="property-dockerfile"></a> `dockerfile?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

Relative to the package's own directory. Default `"Dockerfile"`.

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

<a id="property-image"></a> `image`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

DockerHub image name/repository - bare (e.g. `"my-app"`) to be prefixed with
 `--docker-namespace`/`DOCKERHUB_NAMESPACE`, or already-namespaced (contains a `/`) to use
 verbatim.

</td>
</tr>
<tr>
<td>

<a id="property-labels"></a> `labels?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

`docker buildx build --label` entries - labels on the image beside the Dockerfile's own.

</td>
</tr>
<tr>
<td>

<a id="property-private"></a> `private?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`boolean`\>

</td>
<td>

Whether the Docker Hub repository is created private. Default `true`. Read only when the
repository does not exist yet: `publish` creates it before the first push, and never changes the
visibility of one that exists. Ignored for an image on another registry.

</td>
</tr>
<tr>
<td>

<a id="property-readme"></a> `readme?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

A file (relative to the package's own directory) whose contents become the DockerHub repo's
 full description, if present. Default `"DOCKER_README.md"`.

</td>
</tr>
<tr>
<td>

<a id="property-secrets"></a> `secrets?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

`docker buildx build --secret` entries, keyed by the secret's id: a build-time value the image's
layers never record, where a `buildArgs` value is visible in its history. `"$NAME"` takes it
from `process.env.NAME`; anything else is a file, relative to the package. A Dockerfile reads
one with `RUN --mount=type=secret,id=<id>`.

</td>
</tr>
<tr>
<td>

<a id="property-tags"></a> `tags?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`[]\>

</td>
<td>

Tags pushed besides the version's own and its floating one (`latest`, or a prerelease's
 identifier) - `"${{ semver.major(pkg.version) }}"` for a major line.

</td>
</tr>
<tr>
<td>

<a id="property-target"></a> `target?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>

</td>
<td>

`docker buildx build --target` - the stage of a multi-stage Dockerfile that becomes the image.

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
