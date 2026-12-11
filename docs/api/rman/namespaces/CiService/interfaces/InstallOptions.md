[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [CiService](../README.md) / InstallOptions

# InstallOptions

What `rman install` hands on, in rman's own words - `installArgv` spells each one for the
 package manager that runs.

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

<a id="property-dryrun"></a> `dryRun?`

</td>
<td>

`boolean`

</td>
<td>

Report what an install would change, writing nothing.

</td>
</tr>
<tr>
<td>

<a id="property-extra"></a> `extra?`

</td>
<td>

`string`[]

</td>
<td>

Handed on last, as written - whatever a package manager has and these do not say.

</td>
</tr>
<tr>
<td>

<a id="property-frozenlockfile"></a> `frozenLockfile?`

</td>
<td>

`boolean`

</td>
<td>

Install exactly what the lockfile says, failing rather than changing it.

</td>
</tr>
<tr>
<td>

<a id="property-ignorescripts"></a> `ignoreScripts?`

</td>
<td>

`boolean`

</td>
<td>

Do not run the packages' lifecycle scripts. Not available with yarn.

</td>
</tr>
<tr>
<td>

<a id="property-lockfileonly"></a> `lockfileOnly?`

</td>
<td>

`boolean`

</td>
<td>

Bring the lockfile up to date with the manifests, installing nothing.

</td>
</tr>
<tr>
<td>

<a id="property-loglevel"></a> `logLevel?`

</td>
<td>

[`LogLevel`](../../../type-aliases/LogLevel.md)

</td>
<td>

Verbosity of the install's output. Falls back to the root's `.rmanrc logLevel`, then `info`.

</td>
</tr>
<tr>
<td>

<a id="property-offline"></a> `offline?`

</td>
<td>

`boolean`

</td>
<td>

Install from the local cache only, without the network. Not available with yarn.

</td>
</tr>
<tr>
<td>

<a id="property-packagemanager"></a> `packageManager?`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
<td>

The package manager to install with. Absent means [CiService.resolvePackageManager](../functions/resolvePackageManager.md) decides.

</td>
</tr>
<tr>
<td>

<a id="property-preferoffline"></a> `preferOffline?`

</td>
<td>

`boolean`

</td>
<td>

Use the local cache first and the network only for what is missing. Not available with yarn.

</td>
</tr>
<tr>
<td>

<a id="property-prod"></a> `prod?`

</td>
<td>

`boolean`

</td>
<td>

Production dependencies only - no `devDependencies`.

</td>
</tr>
<tr>
<td>

<a id="property-registry"></a> `registry?`

</td>
<td>

`string`

</td>
<td>

The registry URL to install from. Not available with yarn.

</td>
</tr>
</tbody>
</table>
