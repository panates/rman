[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [ChangeHashService](../README.md) / tagPattern

# tagPattern()

```ts
function tagPattern(pkg): string;
```

`.rmanrc changelog.tagPattern` (cascaded, per-package overridable) - a glob for this package's
release tags. `{name}` (if present) is replaced with the package's own name, e.g. `{name}@*`
for independent per-package versioning (`@scope/pkg@1.2.3`, the same scheme lerna/changesets
use - `@`/`/` are both fine in a git tag name). Without `{name}`, it's a single repo-wide tag
shared by every package (`v*`).

**Undeclared, the default is derived from how many version lines the repository has**, not
fixed at `v*`. A repo-wide pattern has no `{name}`, so `findLatestTag` resolves it with
`git describe --match` - the nearest tag HEAD descends from, whichever package it belongs to.
That is exactly right while every package shares one line and **silently wrong** the moment
they do not: measured on a two-line repository, releasing `pkg-a` put `v1.1.0` on HEAD, and
`pkg-b` - which had a committed, unreleased `fix:` of its own sitting behind that tag -
reported `no-change` and shipped nothing. Under `{name}@*` the same repository answers
`bump 1.0.0 -> 1.0.1, changed since pkg-b@1.0.0`.

So the choice is not a preference and should never have been one to remember: a repo-wide tag
can only name a release that the whole repository shares. rman already decides the root's
versioning scheme structurally from the same group count (`usesCalendarVersion`) - this is that
rule applied to the other half of a release.

**The root keeps `v*`.** It is never a member of any group, so the count says nothing about
it, and the one caller that asks (`github-release`'s `releaseTagGlob`) only does so when the
root is *not* on a calendar version - which is the single-line case, where `v*` is the answer
anyway. With several lines the repository's release carries its own `version.releaseTagPattern`
instead.

## Parameters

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

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
</tbody>
</table>

## Returns

`string`
