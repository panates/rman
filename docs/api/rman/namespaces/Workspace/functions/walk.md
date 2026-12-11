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

**A declaration wins, and is then held to it.** A declared platform that does not recognize its
directory throws an error naming the directory, the platform and the file that platform looked
for.

The root node always exists, so this never returns `undefined`. A repository nobody recognizes
is a root with no children.

**A directory is visited once.** First visit wins, so a package sits where it was first found.

`deep` (default 10) bounds the descent.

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
