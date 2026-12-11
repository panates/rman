[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / runOptions

# runOptions

```ts
const runOptions: object;
```

Everything `run`, `build` and `test` accept - the package filter, the branch guard, `--from-root`, and
the scheduling flags on top.

**In `utils/` rather than in `run.command.ts`, which is where the `Argv` version lived.** `build`
and `test` had to import it from a sibling command, which reads as a dependency between commands
and is not one: they share a declaration, the way they already share `packageFilterOptions`.

Every option is `target: 'cli'`. The `.rmanrc` half of these lives at `run.<script>.concurrency`,
`.bail`, `.topo`, `.progress` - keyed by script name, so it is the one config shape that cannot be
derived from a flat option map and stays hand-written in `RmanConfig`.

## Type Declaration

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-allowbranch"></a> `allowBranch`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`allowBranch.cliName`

</td>
<td>

`string`

</td>
<td>

`'allow-branch'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`allowBranch.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`allowBranch.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`allowBranch.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-bail"></a> `bail`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`bail.describe`

</td>
<td>

`string`

</td>
<td>

`'Stop on first failure (default: true, overridable per-package via .rmanrc run.<script>.bail)'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`bail.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`bail.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-changed"></a> `changed`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changed.alias`

</td>
<td>

`string`

</td>
<td>

`'c'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changed.describe`

</td>
<td>

`string`

</td>
<td>

`'Only run in packages you have touched but not pushed - uncommitted, or committed and not yet on the upstream branch. Not a release question; see "version --json" for that'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changed.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changed.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-changedsince"></a> `changedSince`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changedSince.cliName`

</td>
<td>

`string`

</td>
<td>

`'changed-since'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changedSince.conflicts`

</td>
<td>

`string`

</td>
<td>

`'changed'`

</td>
<td>

Declared on the option rather than as a separate `.conflicts()` call - one place says what
 this flag is and what it cannot be combined with.

</td>
</tr>
<tr>
<td>

`changedSince.describe`

</td>
<td>

`string`

</td>
<td>

`'Only run in packages that have changed since the given git commit/hash'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changedSince.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`changedSince.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-dependents"></a> `dependents`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`dependents.describe`

</td>
<td>

`string`

</td>
<td>

`'Also include every package that depends on the matched set'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`dependents.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`dependents.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-deps"></a> `deps`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`deps.describe`

</td>
<td>

`string`

</td>
<td>

`'Also include every package the matched set depends on'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`deps.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`deps.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-fromroot"></a> `fromRoot`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.alias`

</td>
<td>

`string`

</td>
<td>

`'r'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.cliName`

</td>
<td>

`string`

</td>
<td>

`'from-root'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`fromRoot.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-ignore"></a> `ignore`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignore.describe`

</td>
<td>

`string`

</td>
<td>

`'Exclude packages matching this glob (or "/" for the root) - applied after --scope'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignore.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignore.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-ignorebranch"></a> `ignoreBranch`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignoreBranch.cliName`

</td>
<td>

`string`

</td>
<td>

`'ignore-branch'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignoreBranch.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignoreBranch.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`ignoreBranch.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-parallel"></a> `parallel`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`parallel.coerce()`

</td>
<td>

(`v`) => `number` \| `boolean` \| `undefined`

</td>
<td>

&hyphen;

</td>
<td>

No `type`: the flag takes a boolean *or* a number, and `coerce` is what says so - which is
 also where `OptionValue` reads this option's type from.

</td>
</tr>
<tr>
<td>

`parallel.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`parallel.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`platform.describe`

</td>
<td>

`string`

</td>
<td>

`'Only include packages of these platforms, e.g. --platform=node,cargo (repeatable)'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`platform.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`platform.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-progress"></a> `progress`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`progress.describe`

</td>
<td>

`string`

</td>
<td>

`'Show a live progress panel (default: true; auto-disabled when not a TTY; .rmanrc run.<script>.progress)'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`progress.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`progress.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-scope"></a> `scope`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`scope.describe`

</td>
<td>

`string`

</td>
<td>

`'Only include packages whose name matches this glob, or "/" for the root package (repeatable)'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`scope.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`scope.type`

</td>
<td>

`"string"`

</td>
<td>

`'string'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-topo"></a> `topo`

</td>
<td>

`object`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`topo.describe`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`topo.target`

</td>
<td>

`"cli"`

</td>
<td>

`'cli'`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`topo.type`

</td>
<td>

`"boolean"`

</td>
<td>

`'boolean'`

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>
