[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / stampVersionConstant

# stampVersionConstant()

```ts
function stampVersionConstant(
   content, 
   version, 
   name?
): string | undefined;
```

Rewrites the **quoted string assigned to `name`** (default `version`, matched as a whole
identifier) to `version`, keeping its quotes, and returning the
new content - or `undefined` when nothing matched. A file that already holds `version` returns
its content unchanged, so a caller that wants to skip the write compares the two. Both an assignment and an object property are matched:

```ts
export const version = '1';   ->   export const version = '6.0.10';
{ name: 'app', version: '1' } ->   { name: 'app', version: '6.0.10' }
```

**A helper, not a policy**: which shape a language declares a version in is
`ManifestProvider.stampVersion`'s answer, and this is the one most of them share. It reaches a Go
`const version = "…"`, a Gradle/TOML `version = "…"` and a JS/TS `const version = '…'`.

**What it does not reach**: an identifier with anything between it and the value
(`pub const VERSION: &str = "…"`, and equally TypeScript's own `const version: string = '…'`), an
unquoted value (`pom.xml`'s `<version>1.0.0</version>`), and - unless `name` says so - any other
spelling (`VERSION`, `Version`, `__version__`, `appVersion`).

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`content`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`version`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`name?`

</td>
<td>

`string`

</td>
<td>

`'version'`

</td>
</tr>
</tbody>
</table>

## Returns

`string` \| `undefined`
