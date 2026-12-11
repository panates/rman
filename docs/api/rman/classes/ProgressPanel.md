[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ProgressPanel

# ProgressPanel

Shared live progress panel for any command that fans work out across packages: a spinner
header (progress bar, running/failed counts, elapsed time) plus one or two lines per
currently-running item, redrawn in place instead of scrolling - the same panel `run`/`build`
use, pulled out so other package-fanning commands (e.g. `ci`) can reuse it instead of
reimplementing it.

Renders nothing when `enabled` is false (a non-TTY, or a command's own `--no-progress`) -
callers are expected to fall back to their own plain logging in that case, the way `run`
falls back to its "classic" per-step log.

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

`stream` is where the panel is drawn - **stdout by default**, which is what `run` and `exec`
have always used. A command whose *answer* goes to stdout passes `process.stderr`, or
redirecting that answer into a file captures the panel's cursor-movement codes along with it:
`rman changelog > NOTES.md` is the case, and it is the same reason the status region moved.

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

What the run is about - the repository name, shown beside the title. Assigned rather than
constructed with, the way a `ProgressItem`'s fields are: it keeps `stream` from needing an
`undefined` placeholder at four of the five call sites.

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

&hyphen;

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
 `TerminalRegion` half of the takeover, so a `runBin` child's output goes somewhere sane while
 a panel is up.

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
it runs. The panel takes the terminal over for as long as it draws and hands it back in `stop`;
without that, two regions redraw on top of each other and the bottom lines visibly swap places
several times a second. See `StatusRegion.suspend`.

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
