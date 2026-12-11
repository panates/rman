[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / FileScope

# FileScope

`file` in a `${{ ... }}` expression: what is actually on disk, resolved against **the package
the config was resolved for** - so one declaration in a `"[*]"` block asks each package about
its own directory.

```yaml
"[*]":
  run:
    build:
      # first of these that exists, and an error naming the config path if none do
      exec: 'tsc -b ${{ file.exists("tsconfig-build.json") || file.resolve("tsconfig.json") }}'
```

Every member only asks a question; none changes anything on disk. Work belongs in a step
(`run.<script>`'s slots, `version`'s hooks).

## Methods

### exists()

```ts
exists(target): string;
```

The absolute path if it exists, **`''` if it does not** - so `a || b || c` picks the first one
present, and so a miss never reaches the "nullish inside a string" guard that `undefined` would
trip. Accepts a relative path (against the package directory) or an absolute one.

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

The same thing an `exists() || exists() || resolve()` chain does, said once.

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
