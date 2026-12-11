[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [PublishService](../README.md) / applyPlan

# applyPlan()

```ts
function applyPlan(
   repository, 
   plan, 
   options?, 
   deps?
): Promise<Entry[]>;
```

Publishes every `'publish'` entry in `plan`, topological order (already `plan`'s own order -
see `getPlan`), via the configured `packageManager`'s own `publish` command, one at a time.

If a package fails, every other still-pending entry that **a consumer's install needs it for**
(transitively) is marked `'error'` too and never attempted. A package's own failure doesn't stop
unrelated packages elsewhere in the plan, though, nor one that lists it only where an install
does not need it (see `consumerNeeds`).

A publish that fails for a reason that is not the package's - a Sigstore transparency-log
conflict, a registry 5xx or 429, a dropped connection - is tried again, up to
`deps.retryDelaysMs.length` more times (default after 10 and 30 seconds). Before each retry the
registry is asked whether the version landed anyway; if it did, the entry counts as published.

It does not throw for a failed package: the failure is recorded on the returned entry.

## Parameters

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

`repository`

</td>
<td>

[`Repository`](../../../classes/Repository.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`plan`

</td>
<td>

[`Entry`](../interfaces/Entry.md)[]

</td>
<td>

The entries from [PublishService.getPlan](getPlan.md). Only `publish` entries are acted on.

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`ApplyOptions`](../interfaces/ApplyOptions.md)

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

[`ApplyDeps`](../interfaces/ApplyDeps.md)

</td>
<td>

Test seams and retry delays.

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`Entry`](../interfaces/Entry.md)[]\>

The plan's entries in the same order. A failed or blocked entry has status `error` and
the reason.
