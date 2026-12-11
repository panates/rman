[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ChangelogExtraKeys

# ChangelogExtraKeys

**What a `CommandOption` cannot say**, which is the only thing `Extra` is for: `titles` is a map
from commit type to section heading, and an option says `type: 'string'`.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-groupfiles"></a> `groupFiles?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

Where each **named** group's changelog is written under `groupBy: 'group'`, relative to the
repository root - `{ core: 'packages/core/CHANGELOG.md', dialects: 'docs/dialects.md' }`.
Read off the repository root only.

A group not listed keeps the default rule, `CHANGELOG-<group>.md` beside the default file; the
default group's own file is `changelog.filePath`. A key naming no group, a path outside the
repository, and two groups resolving to one file are all refused before anything is written.
An explicit `--file-path` overrides the whole map for that run.

**Move an existing file with `git mv`, not by changing the path here.** A file's
`documented-up-to` marker is what the next `--write` starts from; at a new path there is none,
and the write reads the group's entire history.

</td>
</tr>
<tr>
<td>

<a id="property-scopes"></a> `scopes?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

Gives a commit to a package or group by its Conventional Commits scope, whatever files it
touches - `{ gateway: 'gateway' }`. Each value is a named group (`.rmanrc group`) or a package
name. Read off the repository root only.

A commit whose scope is listed goes to that group's or package's changelog and nowhere else.
Its files are not looked at. A commit with no scope, or with a scope not listed, keeps the
default rule: it goes to every package its files fall under, and files outside every package
count for the root. The scope is matched exactly, case included. A value naming no group and no
package is refused.

Only the notes follow it. Which packages get a new version is still decided by the files.

</td>
</tr>
<tr>
<td>

<a id="property-sorttitles"></a> `sortTitles?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`[]\>

</td>
<td>

The order the sections come out in, as a list of commit **types** - `['fix', 'feat', 'docs']`.
Per-package cascaded.

A type left out keeps its place after the listed ones; `'*'` is always last whatever this says.

</td>
</tr>
<tr>
<td>

<a id="property-titles"></a> `titles?`

</td>
<td>

[`ConfigValue`](../type-aliases/ConfigValue.md)\<`Record`\<`string`, `string`\>\>

</td>
<td>

The heading each Conventional Commits type is listed under -
`{ feat: 'New Features', dev: 'Development Changes' }`. Per-package cascaded.

**Merged over the defaults per key, not replacing them**, the way `vars` merges: naming `dev`
adds a section without silently costing you `feat` and `fix`, and renaming `feat` leaves it
where it was in the order. The cost, stated rather than hidden - you cannot *remove* a default
section by leaving it out; `changelog.ignoreTypes` is the key that drops a type entirely.

Two types sharing a heading share one section. `'*'` is the heading for every type that is not
named here, and is always rendered last; a subject that is not Conventional Commits at all has
no type to key off and lands there too.

Sections come out in the order the types were declared, defaults first - so a repository
chooses both the wording and the running order.

</td>
</tr>
</tbody>
</table>
