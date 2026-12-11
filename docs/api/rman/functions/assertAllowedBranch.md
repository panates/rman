[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / assertAllowedBranch

# assertAllowedBranch()

```ts
function assertAllowedBranch(repository, options?): Promise<void>;
```

Refuses to let the command continue when the current branch doesn't satisfy `options` - an
explicit CLI `allowBranch`/`ignoreBranch` replaces the root's own (cascade-free) `.rmanrc`
equivalent entirely, same as `packageManager`'s own CLI-over-config precedence; with neither
set anywhere, every branch is allowed (this is purely opt-in, same as GitHub Actions' workflows
running on every branch until a `branches:` filter is added). A detached HEAD (or a directory
that isn't a git repository at all) is never blocked - there's no branch name to check against.

Already prints its own message and marks the error `logged` before throwing (matching every
other guard check's convention in this codebase, e.g. `version`'s own dirty-check) - callers
just need to `await` it before doing anything else.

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

`repository`

</td>
<td>

[`Repository`](../classes/Repository.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`BranchGuardOptions`](../interfaces/BranchGuardOptions.md)

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`void`\>
