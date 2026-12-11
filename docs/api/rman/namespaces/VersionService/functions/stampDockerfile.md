[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [VersionService](../README.md) / stampDockerfile

# stampDockerfile()

```ts
function stampDockerfile(pkg, version): string | undefined;
```

Keeps a package's Dockerfile `org.opencontainers.image.version` label in step with the version
just written, returning the absolute path when it actually changed (so the caller can fold it
into the same commit) and `undefined` otherwise.

Here rather than in a build script: the label is a *statement of the package's version*, so it
belongs to whatever writes that version - which keeps it in the bump commit, leaves the tree
clean, and makes it right for anyone building the Dockerfile by hand. A build-time rewrite is
both later than it needs to be and invisible to git.

The same path `publish --target docker` builds from (`publish.docker.dockerfile`, default
`Dockerfile`), so the two can never disagree about which file this is. Opt out with
`.rmanrc "version": { "stampDockerfile": false }`; a package with no Dockerfile, or one that
doesn't declare the label, is a no-op either way.

## Parameters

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
