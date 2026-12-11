[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangelogService](../README.md) / Progress

# Progress

**What a run reports, for a caller that wants to render it.** `ChangelogService` prints
nothing itself - `version --changelog` drives it in the middle of its own output, so a panel
drawn from inside would land on top of that. The CLI implements this against `ProgressPanel`;
every other caller leaves it out and the calls cost nothing.

A label names a **file** rather than a package, since that is the unit under
`changelog.groupBy: 'group'` - it is the same string `Entry.label` carries.

## Methods

### commits()?

```ts
commits?(
   label, 
   done, 
   total
): void;
```

How far the `'commits'` phase has got - `done` of `total`, called with `(0, total)` first so
the total is known while the count is still zero.

Optional because it is the only member that fires per *commit* rather than per label: a
reporter that only wants the phases leaves it out and pays nothing.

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

`label`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`done`

</td>
<td>

`number`

</td>
</tr>
<tr>
<td>

`total`

</td>
<td>

`number`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### done()

```ts
done(label, wrote): void;
```

A label is finished. `wrote` is false when the range produced no entry for it.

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

`label`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`wrote`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### start()

```ts
start(labels): void;
```

Every label this run will work through, before any of it starts.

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

`labels`

</td>
<td>

`string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### step()

```ts
step(label, phase): void;
```

A label entered a phase, in this order:

- `'detect'` - resolving its boundary. Every label enters this at once, and it is quick.
- `'commits'` - reading and parsing the range. **The slow one**, two `git show` per commit,
  one commit at a time; `commits()` counts it.
- `'render'` - cutting into releases, grouping and templating. No git, so however long the
  list is this is the fast one.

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

`label`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`phase`

</td>
<td>

`"detect"` \| `"commits"` \| `"render"`

</td>
</tr>
</tbody>
</table>

#### Returns

`void`
