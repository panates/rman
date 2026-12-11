[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [Workspace](../README.md) / walk

# walk()

```ts
function walk(
   app, 
   rootDir, 
   options?
): Promise<Node>;
```

**The walk**: descend from `rootDir`, asking each directory's own technology where its children
are, and repeating for each answer.

One step, applied recursively:

1. take the directory's **declared** platform if it has one, and otherwise the first registered
   platform whose manifest provider recognizes it (`app.platformFor`, `basePlatform` if none);
2. ask **that** platform's `getWorkspace` for the directories below it holding packages;
3. do the same for each of them.

**A declaration wins, and is then held to it.** A platform named for a directory it does not
recognize is a statement that is simply untrue, and the failure it would otherwise become is
invisible: the manifest reads as nothing, so the package is named after its directory at
`0.0.0` and the repository looks like it works. The error names the directory, the platform and
the file that platform looked for.

The root node always exists - a repository is a package whatever its technology - so this never
returns `undefined`. A repository nobody recognizes is a root with no children, which is the
single-package answer arrived at rather than guessed.

**A directory is visited once.** A provider may legitimately name a directory another one
already claimed (two globs overlapping, a symlinked package), and a provider naming an ancestor
would otherwise recurse forever. First visit wins, so a package sits where it was first found.

`deep` bounds the descent for the same reason `findRoot` bounds its climb: a provider computing
paths rather than reading them can produce a chain that never ends, and a guessed depth is
better than a hang with nothing printed.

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

`app`

</td>
<td>

[`RmanApplication`](../../../classes/RmanApplication.md)

</td>
</tr>
<tr>
<td>

`rootDir`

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

\{ `declared?`: [`DeclaredPlatform`](../type-aliases/DeclaredPlatform.md); `deep?`: `number`; \}

</td>
</tr>
<tr>
<td>

`options.declared?`

</td>
<td>

[`DeclaredPlatform`](../type-aliases/DeclaredPlatform.md)

</td>
</tr>
<tr>
<td>

`options.deep?`

</td>
<td>

`number`

</td>
</tr>
</tbody>
</table>

## Returns

`Promise`\<[`Node`](../interfaces/Node.md)\>
