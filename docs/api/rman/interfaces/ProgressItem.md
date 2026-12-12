[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ProgressItem

# ProgressItem

One row of a [ProgressPanel](../classes/ProgressPanel.md), usually one package. [ProgressPanel.addItem](../classes/ProgressPanel.md#additem) returns
it; the caller sets its fields and the panel shows them on the next redraw.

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

<a id="property-currentcommand"></a> `currentCommand?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

**What the current step actually runs** - the shell command, or a function step's name - shown
beside the label so a silent step says what it is. Set it as well as `status`. Changing it clears
`lastLine`.

</td>
</tr>
<tr>
<td>

<a id="property-currentstep"></a> `currentStep?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

Label of the step currently running, for work with more than one step (e.g. `run`'s
 npm-script steps) - omit `stepsTotal` entirely for single-step work like a plain command.
 Changing it clears `lastLine`, so the previous step's output never sits under the new one.

</td>
</tr>
<tr>
<td>

<a id="property-finishedat"></a> `finishedAt?`

</td>
<td>

`public`

</td>
<td>

`number`

</td>
<td>

When the item ended, in milliseconds since the epoch (`Date.now()`). Absent until set. A
 duration is shown only when both this and `startedAt` are set.

</td>
</tr>
<tr>
<td>

<a id="property-lastline"></a> `lastLine?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

Last captured output line, shown dimmed under the item while it's running.

</td>
</tr>
<tr>
<td>

<a id="property-log"></a> `log`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

Captured output, printed back out if the item ends up failing.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

The label shown for the row, as given to `addItem`. Items are keyed by it.

</td>
</tr>
<tr>
<td>

<a id="property-startedat"></a> `startedAt?`

</td>
<td>

`public`

</td>
<td>

`number`

</td>
<td>

When the item started, in milliseconds since the epoch (`Date.now()`). Absent until set.

</td>
</tr>
<tr>
<td>

<a id="property-status"></a> `status`

</td>
<td>

`public`

</td>
<td>

[`ProgressStatus`](../type-aliases/ProgressStatus.md)

</td>
<td>

Where the item stands. Starts as `pending`.

</td>
</tr>
<tr>
<td>

<a id="property-stepindex"></a> `stepIndex?`

</td>
<td>

`public`

</td>
<td>

`number`

</td>
<td>

The 0-based index of the step now running. The row shows it as `index + 1` of `stepsTotal`.

</td>
</tr>
<tr>
<td>

<a id="property-steps"></a> `steps?`

</td>
<td>

`public`

</td>
<td>

[`StepLog`](StepLog.md)[]

</td>
<td>

The same output split by the step that printed it, when the driver reports steps (`run`'s
scheduler does). A failed item's recap then names the steps that passed in a line each and
prints the output of the one that failed; without it, `log` is printed whole.

</td>
</tr>
<tr>
<td>

<a id="property-stepstotal"></a> `stepsTotal?`

</td>
<td>

`public`

</td>
<td>

`number`

</td>
<td>

How many steps the item has, from `addItem`. Absent for single-step work.

</td>
</tr>
</tbody>
</table>
