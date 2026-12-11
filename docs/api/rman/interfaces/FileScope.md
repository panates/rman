[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / FileScope

# FileScope

`file` in a `${{ ... }}` expression: what is actually on disk, resolved against **the package
the config was resolved for** - so one declaration in a `"[*]"` block asks each package about
its own directory.

The pair exists because a config has two different questions about a path, and answering both
with one function would mean picking a wrong default for the other:

```yaml
"[*]":
  run:
    build:
      # first of these that exists, and an error naming the config path if none do
      exec: 'tsc -b ${{ file.exists("tsconfig-build.json") || file.resolve("tsconfig.json") }}'
```

**Every member asks a question, and none may ever change anything - no `copy`, no `write`, no
`mkdir`.** Not a matter of taste: this is evaluated when the config *resolves*, which every
command does, so a member that acted would act on `rman list`, `rman info` and `rman config`.

That has been tried, in the only way a missing function can be: a shared config reaching for a
`file.copyMany(...)` that does not exist made **every** rman command exit 1 - and had it existed,
the quieter outcome would have been files copied by `rman list`. Work belongs in a step
(`run.<script>`'s slots, `version`'s hooks), which is the one place rman runs anything, and a
step can now be a function - so there is nothing this would enable that is not already possible
at the right moment.

## Methods

### exists()

```ts
exists(target): string;
```

The absolute path if it exists, **`''` if it does not** - so `a || b || c` picks the first one
present, and so a miss never reaches the "nullish inside a string" guard that `undefined` would
trip. Accepts a relative path (against the package directory) or an absolute one.

It returns a path rather than a boolean on purpose: the caller almost always wants the path,
and a separate `file.path()` to fetch it after a boolean test would read the disk twice and
invite the two calls to disagree.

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

`target`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`string`

***

### resolve()

```ts
resolve(target): string;
```

The absolute path, or **throws** - for a file whose absence is a mistake rather than a case to
 handle. The error names the config path holding the expression, like any other.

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

`target`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`string`

***

### resolveFirst()

```ts
resolveFirst(...targets): string;
```

The first of several that exists, or **throws** naming every candidate it tried:

```yaml
exec: 'tsc -b ${{ file.resolveFirst("tsconfig-build.json", "tsconfig.build.json", "tsconfig.json") }}'
```

The same thing an `exists() || exists() || resolve()` chain does, said once - and it cannot be
got subtly wrong the way that chain can: ending it in `exists()` leaves `tsc -b ` with no
argument when nothing matches, and tsc then silently falls back to the directory's default
rather than reporting that the package has no build config.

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

...`targets`

</td>
<td>

`string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`string`
