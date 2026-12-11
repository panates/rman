[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / branchGuardOptions

# branchGuardOptions

```ts
const branchGuardOptions: object;
```

`--allow-branch`/`--ignore-branch` as a declaration, to spread into a command's `config` block.
See `packageFilterOptions` for why this is `satisfies` rather than an annotation.

**The key is the camelCase one and `cliName` carries the flag's spelling.** `allowBranch` is what
a `.rmanrc` writes and what `assertAllowedBranch` reads off the config; `--allow-branch` is what
the shell sees. The `Argv` version relied on yargs converting one into the other silently, which
is why `applyBranchGuardOptions` declares `'allow-branch'` and `readBranchGuardOptions` reads
`args.allowBranch`.

**`target: 'cli'`, even though `allowBranch` *is* a config key.** It is a repo-wide core key read
off the root, not any command's - so it belongs on `RmanConfig` directly, and a command that
reads it names it in `configKeys`. Declaring it `'both'` here would contribute `version.allowBranch`,
which nothing reads.

## Type Declaration

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Default value</th>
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
</tr>
</tbody>
</table>
