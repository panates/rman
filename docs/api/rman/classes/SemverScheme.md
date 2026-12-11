[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / SemverScheme

# SemverScheme

Semver, exported as a class so a scheme that numbers in semver but decides one thing differently
can subclass it instead of restating all of it.

## Extends

- [`VersionScheme`](VersionScheme.md)

## Constructors

### Constructor

```ts
new SemverScheme(): SemverScheme;
```

#### Returns

`SemverScheme`

#### Inherited from

[`VersionScheme`](VersionScheme.md).[`constructor`](VersionScheme.md#constructor)

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-bumpnames"></a> `bumpNames`

</td>
<td>

`readonly`

</td>
<td>

readonly \[`"patch"`, `"minor"`, `"major"`\]

</td>
<td>

`...`

</td>
<td>

Every bump this scheme accepts by name, **smallest first** - semver's
`['patch', 'minor', 'major']`, a four-part `major.minor.build.revision` scheme's
`['revision', 'build', 'minor', 'major']`.

The scheme's, not rman's, because these are names for how a *version number* moves and only the
scheme knows what parts it has. This is what `rman version <bump>` validates against and what
`--help` lists, so a repository is offered the bumps its own numbering actually has.

**The order is the default ranking** read by `highestBump` and `smallestBump`.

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

`"semver"`

</td>
<td>

`'semver'`

</td>
<td>

For error messages, and for `info`.

</td>
</tr>
</tbody>
</table>

## Methods

### bumpFor()

```ts
bumpFor(kind): string;
```

Which of `bumpNames` a change of this kind calls for - the translation from what a commit said
 to how this scheme's numbers move. A scheme that does not distinguish them may answer all
 three the same.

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

`kind`

</td>
<td>

[`ChangeKind`](../type-aliases/ChangeKind.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`string`

#### Overrides

[`VersionScheme`](VersionScheme.md).[`bumpFor`](VersionScheme.md#bumpfor)

***

### compare()

```ts
compare(a, b): number;
```

Negative, zero or positive - `Array.prototype.sort`'s contract.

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

`a`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`b`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`number`

#### Overrides

[`VersionScheme`](VersionScheme.md).[`compare`](VersionScheme.md#compare)

***

### highestBump()

```ts
highestBump(bumps): string | undefined;
```

The largest of `bumps` - what a group takes when its changed members ask for different sizes.
Empty in, `undefined` out.

A name this scheme does not declare ranks **below** every name it does, rather than throwing -
a comparison helper is the wrong place to fail a release. It is a second line of defence, not
the guard: `detectBump` already drops an unrecognized `Release-As:` footer before it gets here,
because ranking such a word low is not the same as ignoring it (ranked low it still *replaces*
what the commit's own subject said - measured, and it turned a `feat:` into a patch).

Override for bumps that are not totally ordered, or to refuse an unknown name outright.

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

`bumps`

</td>
<td>

readonly `string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

#### Inherited from

[`VersionScheme`](VersionScheme.md).[`highestBump`](VersionScheme.md#highestbump)

***

### highestVersion()

```ts
highestVersion(versions): string | undefined;
```

The highest of `versions` - a group's current version is the highest among its members, and a
monorepo root's release identity the highest among the groups.

Empty in, `undefined` out: a group with no versions has no highest one, and guessing `0.0.0`
would put a real version line at risk. Override to answer differently - a repository
maintaining parallel lines (a 1.x still receiving fixes beside a 2.x) may want the line being
released rather than the numerically largest.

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

`versions`

</td>
<td>

readonly `string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

#### Inherited from

[`VersionScheme`](VersionScheme.md).[`highestVersion`](VersionScheme.md#highestversion)

***

### isPrerelease()

```ts
isPrerelease(version): boolean;
```

Is this version a preview rather than a release? `github-release` reads it.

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

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`boolean`

#### Overrides

[`VersionScheme`](VersionScheme.md).[`isPrerelease`](VersionScheme.md#isprerelease)

***

### isValid()

```ts
isValid(version): boolean;
```

Is this a version this scheme recognizes? Used to accept an explicitly given version.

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

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`boolean`

#### Overrides

[`VersionScheme`](VersionScheme.md).[`isValid`](VersionScheme.md#isvalid)

***

### next()

```ts
next(
   current, 
   bump, 
   options?
): string;
```

The version after `current`, given one of this scheme's own `bumpNames`. `preid` asks for a
 prerelease line (`--preid`), which a scheme without such a concept may ignore.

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

`current`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`bump`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

\{ `preid?`: `string`; \}

</td>
</tr>
<tr>
<td>

`options.preid?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`string`

#### Overrides

[`VersionScheme`](VersionScheme.md).[`next`](VersionScheme.md#next)

***

### prereleaseId()

```ts
prereleaseId(version): string | undefined;
```

semver's first prerelease identifier, when it is a word: `2.0.0-beta.1` → `'beta'`.

**`undefined` for a numeric-only prerelease** (`2.0.0-1`, whose identifiers are `[1]`), because
there is no name there to use - and a caller turning that into a dist-tag called `1` would be
inventing one. Same answer for a release, which has no prerelease at all.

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

`version`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`string` \| `undefined`

#### Overrides

[`VersionScheme`](VersionScheme.md).[`prereleaseId`](VersionScheme.md#prereleaseid)

***

### smallestBump()

```ts
smallestBump(): string;
```

What a package bumped *only* because a dependency of it moved receives - there being nothing
about the package itself for a larger bump to describe. `bumpNames`' first entry by default.

Throws when this scheme declares no bumps at all: such a scheme cannot express a release, and
finding out here beats silently leaving every rippled package unbumped. Override to nominate a
different one - a four-part scheme may reserve `revision` for something else and want `build`.

#### Returns

`string`

#### Inherited from

[`VersionScheme`](VersionScheme.md).[`smallestBump`](VersionScheme.md#smallestbump)
