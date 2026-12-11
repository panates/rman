[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ProgressPanel

# ProgressPanel

Shared live progress panel for any command that fans work out across packages: a spinner
header (progress bar, running/failed counts, elapsed time) plus one or two lines per
currently-running item, redrawn in place instead of scrolling - the panel `run`/`build` and
other package-fanning commands (e.g. `ci`) use.

A failed item stays listed, one line each, below the running ones.

Renders nothing when `enabled` is false (a non-TTY, or a command's own `--no-progress`) -
callers are expected to fall back to their own plain logging in that case, the way `run`
falls back to its "classic" per-step log.

For work that runs once per package, use [RunService.forEachPackage](RunService.md#foreachpackage) instead: it builds
and drives a panel, with concurrency, bail and console capture. Drive a panel by hand only for
work that is not a per-package run.

## Implements

- `TerminalRegion`

## Constructors

### Constructor

```ts
new ProgressPanel(
   title, 
   enabled, 
   stream?
): ProgressPanel;
```

`title` heads the panel; `enabled` false makes it render nothing. `stream` is where the panel
is drawn - **stdout by default**. A command whose *answer* goes to stdout passes
`process.stderr`, or redirecting that answer into a file captures the panel's cursor-movement
codes along with it.

The usual `enabled` is `!!stream.isTTY && progress !== false && !app.logSink?.json`: on a
terminal, not turned off by the command's own `--no-progress`, and not during a `--json` run.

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

`title`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`enabled`

</td>
<td>

`boolean`

</td>
</tr>
<tr>
<td>

`stream?`

</td>
<td>

`WriteStream`

</td>
</tr>
</tbody>
</table>

#### Returns

`ProgressPanel`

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

<a id="property-detail"></a> `detail?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

What the run is about - the repository name, shown beside the title. Assign it after
construction.

</td>
</tr>
<tr>
<td>

<a id="property-live"></a> `live`

</td>
<td>

`readonly`

</td>
<td>

`LiveRegion`

</td>
<td>

The terminal region the panel draws into.

</td>
</tr>
</tbody>
</table>

## Accessors

### enabled

#### Get Signature

```ts
get enabled(): boolean;
```

Whether the panel draws anything - the `enabled` value given to the constructor.

##### Returns

`boolean`

## Methods

### addItem()

```ts
addItem(name, stepsTotal?): ProgressItem;
```

Registers an item and returns it - callers mutate the returned object directly (`status`,
 `currentStep`, `lastLine`, ...) to drive the next render tick.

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

`string`

</td>
</tr>
<tr>
<td>

`stepsTotal?`

</td>
<td>

`number`

</td>
</tr>
</tbody>
</table>

#### Returns

[`ProgressItem`](../interfaces/ProgressItem.md)

***

### passThrough()

```ts
passThrough(text): void;
```

Writes `text` above the panel without corrupting it - erase, write, redraw underneath. The
 `TerminalRegion` half of the takeover: a `runBin` child's output goes here while a panel is
 up. Always writes to stdout, whatever stream the panel draws on; when the panel is disabled it
 only writes `text` to stdout.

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

`text`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

#### Implementation of

`TerminalRegion.passThrough`

***

### printSummary()

```ts
printSummary(): ProgressSummary;
```

Prints the final per-item recap (✓/X/○) and the "N succeeded, M failed (Xs)" summary line,
and returns the tally. Any item still 'pending' is counted (and printed) as 'skipped'. The
per-item recap lines are only printed when the live panel was actually on - with it off, the
caller's own plain logging already showed each item's outcome as it happened.

#### Returns

[`ProgressSummary`](../interfaces/ProgressSummary.md)

***

### start()

```ts
start(statusRegion?): void;
```

Starts the redraw loop. No-op (and no timer) when disabled.

**Pass `statusRegion` wherever one exists** - `app.statusRegion`, which every command has while
it runs. The panel takes the terminal over for as long as it draws and hands it back in `stop`.
See `StatusRegion.suspend`.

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

`statusRegion?`

</td>
<td>

`StatusRegion`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### stop()

```ts
stop(): void;
```

Stops the redraw loop and erases the panel, leaving the cursor where it started.

#### Returns

`void`

***

### tally()

```ts
tally(): ProgressSummary;
```

The tally `printSummary` reports, without printing anything - for a run whose output is not
prose (`--json`). Settles every still-pending item as skipped, exactly as `printSummary` does, so
the two can never count differently.

#### Returns

[`ProgressSummary`](../interfaces/ProgressSummary.md)
