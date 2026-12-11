[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / evaluateIf

# evaluateIf()

```ts
function evaluateIf(
   repository, 
   pkg, 
   node, 
   statusCache
): Promise<boolean>;
```

Evaluates a parsed `if` expression for one package. `statusCache` avoids repeat `git` calls
for the same reference hash across packages/scripts in a single run.

The known atoms are `changed`, `dirty` and `committed`, each optionally `= <commit>`; they test
the package's change status (see `Repository.listStatus`). `and` and `or` stop at the first
operand that decides the answer.

- An atom whose `= <value>` is empty (an unset `{NAME}`) is false, with a warning.
- An unknown atom is true, with a warning printed once per name: the package still runs.
- With `= <commit>`, `committed` never matches: that status exists only against the upstream
  branch.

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

[`Repository`](../../../classes/Repository.md)

</td>
</tr>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](../../../classes/Package.md)

</td>
</tr>
<tr>
<td>

`node`

</td>
<td>

[`IfNode`](../type-aliases/IfNode.md)

</td>
</tr>
<tr>
<td>

`statusCache`

</td>
<td>

`Map`\<`string`, `Record`\<`string`, [`PackageStatus`](../../Repository/type-aliases/PackageStatus.md)\>\>

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<`boolean`\>
