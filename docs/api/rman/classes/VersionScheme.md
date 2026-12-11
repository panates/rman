[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / VersionScheme

# VersionScheme

How a package's versions are numbered: named, ordered, validated, and advanced.

rman's release model was written in semver - tag patterns, changelog headings, release identity,
"is this version on the registry yet", `"workspace:"` range rewriting all assume versions that
can be ordered and incremented. This is the seam for an ecosystem that numbers differently (PEP
440, a date-based scheme, a build counter), and it is a *meaning* seam rather than a storage one:
`Plugin`'s manifest members answers "where is the version written", this answers "what does the next one
look like".

**`bumpNames` and `bumpFor` are the interesting part.** `fix:` → patch, `feat:` → minor,
`feat!:` → major is a sentence in *semver's* vocabulary from end to end, so a scheme that numbers
differently does not need a different `inc()` - it needs its own set of bump names and its own
answer to "what does a `feat:` mean for one of my version numbers". A CalVer scheme can
legitimately answer all three with the same name and return today's date; that is the scheme's
decision to make, which is why the seam is here and not around `semver.inc`.

**An abstract class rather than an interface**, for the reason `VersionPlanService` is one:
`highestVersion`, `highestBump` and `smallestBump` all *derive* from the members below them, so
requiring every scheme to write them would be boilerplate and a second place for two answers to
disagree - but each is a real decision a scheme may need to make differently (a repo maintaining
parallel lines has its own idea of "highest"; a four-part scheme may want the ripple bump to be
`build` rather than its actual smallest). Implemented here, overridable there. Subclass
`SemverScheme` to keep semver's numbering and change only one of these.

## Extended by

- [`SemverScheme`](SemverScheme.md)

## Constructors

### Constructor

```ts
new VersionScheme(): VersionScheme;
```

#### Returns

`VersionScheme`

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

<a id="property-bumpnames"></a> `bumpNames`

</td>
<td>

`abstract readonly`

</td>
<td>

readonly `string`[]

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

`abstract readonly`

</td>
<td>

`string`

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
abstract bumpFor(kind): string;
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

***

### compare()

```ts
abstract compare(a, b): number;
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

***

### isPrerelease()

```ts
abstract isPrerelease(version): boolean;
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

***

### isValid()

```ts
abstract isValid(version): boolean;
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

***

### next()

```ts
abstract next(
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

***

### prereleaseId()

```ts
prereleaseId(version): string | undefined;
```

Which prerelease line this version belongs to - `'beta'` for `2.0.0-beta.1` - or `undefined`
when it is not a preview, or is one with no identifier to name (`2.0.0-1`).

**The one thing a preview needs beyond "is it one", and it is a *name*, which is why it is
here rather than read out of the version with a regex by whoever wants it.** npm's publish
target derives its dist-tag from this, so a beta lands on `beta` instead of on `latest`; the
identifier is written in the version itself, so that is a reading rather than a guess.

Implemented, not abstract, and returning `undefined` by default: a scheme whose previews have
no name (or which has no previews at all) is answering honestly, and the caller's job is to
say so rather than invent one. `SemverScheme` overrides it.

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
