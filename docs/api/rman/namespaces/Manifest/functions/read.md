[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Manifest](../README.md) / read

# read()

```ts
function read(platform, dir): object;
```

Reads `dir`'s manifest through **the platform that already claimed it**, with the scheme that
platform brings.

**It takes a platform rather than searching for one**, and that is where the walk changed
things. This used to loop over every registered platform, once per `Package` constructed - so a
package asked "who am I?" and the answer was whoever recognized it first, re-derived at every
construction. The walk decides it once per directory now (`Workspace.walk` →
`app.platformFor`) and hands it to the package, which is also what lets a nested Cargo package
sit inside a Node monorepo: the platform is a fact about the directory, established by whoever
found it, not re-guessed by whoever reads it.

**When that platform reads nothing** - `basePlatform`, or a provider that claimed the directory
and then found nothing in it - the fallback is a package named after its own directory at
version `0.0.0`. Deliberately the least it can claim: the directory name is a fact, and `0.0.0`
is the version a thing has when nothing says otherwise. The alternative - refusing to construct
a package at all - would make `rman info` and `rman list` fail in a repository whose `.rmanrc`
simply names no plugin yet, which is exactly when someone needs to run them.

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

`platform`

</td>
<td>

[`Platform`](../../../interfaces/Platform.md)

</td>
</tr>
<tr>
<td>

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

## Returns

`object`

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`fileName`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`manifest`

</td>
<td>

[`Manifest`](../../../interfaces/Manifest.md)

</td>
</tr>
<tr>
<td>

`versionScheme`

</td>
<td>

[`VersionScheme`](../../../classes/VersionScheme.md)

</td>
</tr>
</tbody>
</table>
