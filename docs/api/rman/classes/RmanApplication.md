[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RmanApplication

# RmanApplication

**One rman invocation, and everything it holds.** Created before anything else, handed to every
plugin's stage hooks, and the owner of every registry and service. Two repositories in one
process each get their own and share nothing.

## Constructors

### Constructor

```ts
new RmanApplication(options?): RmanApplication;
```

`info` until `--log-level` or `.rmanrc "logLevel"` is resolved - which cannot happen here,
 since reading the config is itself work the application does.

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

\{ `logLevel?`: [`LogLevel`](../type-aliases/LogLevel.md); \}

</td>
</tr>
<tr>
<td>

`options.logLevel?`

</td>
<td>

[`LogLevel`](../type-aliases/LogLevel.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`RmanApplication`

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-logger"></a> `logger`

</td>
<td>

`readonly`

</td>
<td>

[`Logger`](Logger.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-logsink"></a> `logSink?`

</td>
<td>

`public`

</td>
<td>

`LogSink`

</td>
<td>

Where the run's log goes besides the screen - the global `--json` and `--log-file`. Set and
closed by `cli.ts` around each command, like `statusRegion`; absent for a caller that did not
come through the CLI, which writes no log.

</td>
</tr>
<tr>
<td>

<a id="property-platforms"></a> `platforms`

</td>
<td>

`readonly`

</td>
<td>

[`Registry`](Registry.md)\<[`Platform`](../interfaces/Platform.md)\>

</td>
<td>

The **technologies** this invocation knows about - the `platforms` the configs declared, in
the order they were registered.

</td>
</tr>
<tr>
<td>

<a id="property-plugins"></a> `plugins`

</td>
<td>

`readonly`

</td>
<td>

[`Registry`](Registry.md)\<[`Plugin`](../interfaces/Plugin.md)\>

</td>
<td>

The **plugins** the configs declared in `plugins`, in declaration order. Their
`afterInitApplication` / `afterInitRepository` hooks run in this order.

</td>
</tr>
<tr>
<td>

<a id="property-publishtargets"></a> `publishTargets`

</td>
<td>

`readonly`

</td>
<td>

[`Registry`](Registry.md)\<[`PublishTarget`](../interfaces/PublishTarget.md)\>

</td>
<td>

Where a package's artifact can ship, in registration order.

A registry rather than a field because the answer is a *sum*: a package may ship to npm and
Docker Hub at once, and `publish` runs every target a package declares. The core contributes
`docker` (nobody's ecosystem), the `node` built-in contributes `npm`, and a plugin for any other
technology adds its own without either of them changing - see `PublishTarget`.

</td>
</tr>
<tr>
<td>

<a id="property-statusregion"></a> `statusRegion?`

</td>
<td>

`public`

</td>
<td>

`StatusRegion`

</td>
<td>

The live status line, while a command is running under one - `cli.ts` sets it and clears it.

Read by whatever spawns a child process: a region draws a block at the bottom of the terminal
and redraws it in place, so a child writing straight to the terminal scrolls the screen and the
next redraw erases the wrong rows. `runBin` therefore pipes the child while this is set and
routes its output through `passThrough`.

</td>
</tr>
<tr>
<td>

<a id="property-versionplanner"></a> `versionPlanner?`

</td>
<td>

`public`

</td>
<td>

[`VersionPlanService`](VersionPlanService.md)

</td>
<td>

**The planner that orchestrates a run**, not the one that answers for each package.

One answer, not a sum - so a field rather than a registry, and last registration wins. What it
decides is the shape of the whole plan: groups, the commit→size reading, the cross-group ripple
and the root's release identity, none of which belongs to any one technology.

The two decisions that *are* a technology's - `detectBoundary` and `cascade` - are asked of
each package's own `Platform.versionPlanner` instead (`VersionPlanService.plannerFor`), so a
polyglot repository no longer resolves both through whichever plugin registered last.

</td>
</tr>
</tbody>
</table>

## Accessors

### repository

#### Get Signature

```ts
get repository(): Repository;
```

The repository this application serves.

##### Throws

Error until a repository is attached - for example inside a plugin's
`afterInitApplication`, which runs before any package is known.

##### Returns

[`Repository`](Repository.md)

## Methods

### attachRepository()

```ts
attachRepository(repository): void;
```

Called by `Repository.create`, after the plugins that find the packages have run.

**One application, one repository**, and a second is refused. It was briefly "last one wins",
because a single shared application made two repositories in one test collide; each
`Repository.create` makes its own now, so the rule holds again and nothing in a process is
shared by accident.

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

`repository`

</td>
<td>

[`Repository`](Repository.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### getService()

```ts
getService<K>(name): ServiceMap[K];
```

The single instance of a service, built on first use.

**Lazy, and for two reasons.** `rman info` has no business constructing the changelog, version
and release services, which is the same laziness the config scope's `git` getter was measured
to need (0 git reads with property descriptors, 1 with a spread). And services call each other -
`VersionService` reaches for `RunService` and `ChangelogService`, which reaches for
`ChangeHashService` - so resolving at call time is what keeps that from being a construction
cycle.

#### Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-k"></a> `K` *extends* keyof [`ServiceMap`](../interfaces/ServiceMap.md)

</td>
</tr>
</tbody>
</table>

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

`name`

</td>
<td>

`K`

</td>
</tr>
</tbody>
</table>

#### Returns

[`ServiceMap`](../interfaces/ServiceMap.md)\[`K`\]

***

### platformFor()

```ts
platformFor(dir): Platform;
```

Which platform claims a directory - the first whose manifest provider recognizes it, because
 before a package is read there is nothing else to go on. `basePlatform` when none does, so the
 caller needs no guard.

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

`dir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Platform`](../interfaces/Platform.md)

***

### setService()

```ts
setService<K>(name, factory): void;
```

Registers how a service is built. A plugin replacing one of the core's - a version planner that
knows its own ecosystem's dependency ranges - does it here, which is why that no longer needs a
seam of its own on the plugin interface.

Refused once the service has been built: something is already holding the old instance, and
swapping the factory then would leave two answers to one question in play.

#### Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-k-1"></a> `K` *extends* keyof [`ServiceMap`](../interfaces/ServiceMap.md)

</td>
</tr>
</tbody>
</table>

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

`name`

</td>
<td>

`K`

</td>
</tr>
<tr>
<td>

`factory`

</td>
<td>

[`ServiceFactory`](../type-aliases/ServiceFactory.md)\<[`ServiceMap`](../interfaces/ServiceMap.md)\[`K`\]\>

</td>
</tr>
</tbody>
</table>

#### Returns

`void`
