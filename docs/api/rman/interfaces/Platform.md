[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Platform

# Platform

**One technology, as a whole** - Node, Cargo, Maven. Everything rman needs in order to treat a
directory as a package of that technology.

**This was called `Plugin`, and the name was a lie.** `manifestProvider` is required, which makes
the type a *platform* by definition: a package that only ships commands never touches it, because
commands are a config key. So the narrow thing took the narrow name, and `Plugin` became the
broad one that may carry platforms - a plugin *provides* platforms, and may provide more than
one (a package shipping both `maven` and `gradle` is one plugin, two platforms).

These were six independent fields on a plugin, each with its own registry, and declaring one
without the others type-checked. It is not a shape that admits sense: `getRunSteps` reads
`pkg.manifest.raw?.scripts`, so contributing npm's step source without npm's manifest reader
leaves it parsing whatever another technology produced. The coupling was already real; only the
type failed to say so.

**`RmanPlugin` and `TechStack` used to be two types and are now one.** The plugin existed solely to
*register* the stack - its whole `init` was `ctx.addTechStack(...)` plus a command or two - and
once a config carries commands and publish targets itself, that registration step has nothing
left to do. What remains of a plugin is the technology, so that is what the type is.

**`manifestProvider` stays grouped rather than flattened in here**, and it was tried the other
way first: nine members about one file - reading it, writing it, what it declares, how its
versions are numbered, stamped and looked up on a registry - are more legible as a named group
than as nine siblings of `getBinPaths`. The name also keeps its distance from `Package.manifest`,
which is the *data* this produces rather than the reader.

**Everything optional is answered by its absence**, never by a default rman invented - see
`basePlatform`.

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

<a id="property-dependencyupdater"></a> `dependencyUpdater?`

</td>
<td>

[`DependencyUpdater`](DependencyUpdater.md)

</td>
<td>

How this technology's dependencies are checked against their registry and moved forward -
 what `rman deps` asks. Absent, `deps` leaves this technology's packages alone.

</td>
</tr>
<tr>
<td>

<a id="property-getbinpaths"></a> `getBinPaths?`

</td>
<td>

[`Provider`](../namespaces/BinPath/type-aliases/Provider.md)

</td>
<td>

Directories to put in front of a child process's PATH, so a command an author wrote
 (`eslint .`) runs the repository's pinned copy - `node_modules/.bin` walked up the tree, for
 npm. Every plugin contributes, unlike the seams above where the first answer wins: a PATH is
 a list, and a polyglot repository wants both ecosystems' binaries reachable.

</td>
</tr>
<tr>
<td>

<a id="property-getrunsteps"></a> `getRunSteps?`

</td>
<td>

[`StepSource`](../namespaces/RunService/type-aliases/StepSource.md)

</td>
<td>

What the *package itself* declares for a lifecycle script, from this technology's own files -
npm's `package.json` `scripts`, with `pre<script>`/`<script>`/`post<script>`.

**A query, not a hook, and not build-specific** - which is why it is `getRunSteps` rather than
anything beginning `on`. It returns what the package declares and rman decides what to do with
it; `run`/`build`/`test` ask, and so does `version`, whose `preversion`/`version`/`postversion`
are the same shape (`runLifecycleSlot` → `contributedSlots`). A name mentioning `build` would
have been wrong about half its callers.

</td>
</tr>
<tr>
<td>

<a id="property-getworkspace"></a> `getWorkspace?`

</td>
<td>

[`Provider`](../namespaces/Workspace/type-aliases/Provider.md)

</td>
<td>

The directories below one package's directory that hold packages - npm reads `workspaces`,
 Cargo `[workspace] members`. Asked for every directory this platform claimed, so a nested
 workspace is found too. `undefined` or an empty list when the directory has no children.

</td>
</tr>
<tr>
<td>

<a id="property-manifestprovider"></a> `manifestProvider`

</td>
<td>

[`ManifestProvider`](ManifestProvider.md)

</td>
<td>

Where this technology's packages keep their identity, and how to change it - reading and
 writing the manifest, what it declares as dependencies, how its versions are numbered,
 stamped, and looked up on a registry.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

**The ecosystem this speaks for**, surfaced on every package it reads as `Package.platform` -
`'node'` for the built-in of that name. Short and about the technology, not about the file:
`manifestProvider.fileName` already says `package.json`, and a name repeating it would tell a
caller nothing it did not have.

This is what lets code that *does* know one ecosystem check before acting on a package -
`if (pkg.platform === 'node')` - which matters most in a repository holding more than one,
since a manifest is read per directory and two packages can legitimately answer to different
technologies. It is also the de-duplication key: registering twice under one name is refused,
because it would define the same commands twice and yargs does not survive that.

</td>
</tr>
<tr>
<td>

<a id="property-versionplanner"></a> `versionPlanner?`

</td>
<td>

[`VersionPlanService`](../classes/VersionPlanService.md)

</td>
<td>

How this technology's releases are planned - where a package's change boundary comes from
 when it has no release tag, and how far into its group a bump reaches.

</td>
</tr>
</tbody>
</table>
