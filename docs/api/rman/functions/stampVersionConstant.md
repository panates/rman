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

Rewrites the **quoted string assigned to `name`** (default `version`) to `version`, returning the
new content - or `undefined` when there was nothing to change, so a caller can write nothing and
report a file that matched nothing. Both an assignment and an object property are matched:

```ts
export const version = '1';   ->   export const version = '6.0.10';
{ name: 'app', version: '1' } ->   { name: 'app', version: '6.0.10' }
```

**A helper, not a policy**: which shape a language declares a version in is
`Plugin.stampVersion`'s answer, and this is the one most of them share, exported so
every provider need not re-derive the same regex. Measured, it reaches a Go
`const version = "…"`, a Gradle/TOML `version = "…"` and a JS/TS `const version = '…'`.

**What it does not reach**, all measured, and the reason the decision is a seam: an identifier
with anything between it and the value (`pub const VERSION: &str = "…"`, and equally TypeScript's
own `const version: string = '…'`), an unquoted value (`pom.xml`'s `<version>1.0.0</version>`),
and - unless `name` says so - any other spelling (`VERSION`, `Version`, `__version__`,
`appVersion`). `name` was dead for exactly that reason: nothing passed it, so only the lowercase
word `version` was ever matched.

Stamping the *source* rather than the build output is the point: a build-time rewrite leaves the
checked-in file claiming some placeholder, so anything running from source (tests, ts-node, the
dev loop) reports that placeholder, git never records the released version, and the rewrite has
to be redone on every build.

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
