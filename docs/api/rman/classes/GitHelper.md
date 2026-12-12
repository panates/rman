[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / GitHelper

# GitHelper

Thin async wrappers over the `git` command line, all run in one directory.

Most queries git cannot answer - outside a repository, no upstream, an unknown ref - return
`undefined`, `false` or an empty list. A method that changes something (`commit`, `createTag`,
`push`, `formatPatches`, `applyPatches`) or needs a given ref (`listChangedSince`, `listCommits`
with a `hash`, `diff`) throws an `Error` carrying git's message instead.

Paths git reports are relative to the repository root, and the `absolute` forms join them to
`cwd` - so construct it with the repository root when you want absolute paths.

## Example

```ts
const git = new GitHelper({ cwd: repository.dirname });
const branch = await git.currentBranch();
const commits = await git.listCommits({ hash: 'v1.2.0' });
```

## Constructors

### Constructor

```ts
new GitHelper(options?): GitHelper;
```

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

`options?`

</td>
<td>

[`GitOptions`](../interfaces/GitOptions.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`GitHelper`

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

<a id="property-cwd"></a> `cwd`

</td>
<td>

`string`

</td>
<td>

The directory every git command runs in - `options.cwd`, else `process.cwd()` at construction.

</td>
</tr>
</tbody>
</table>

## Methods

### applyPatches()

```ts
applyPatches(patchFiles): Promise<void>;
```

Applies `patchFiles` (as produced by `formatPatches`, in order) via `git am`, preserving each
 original commit's author/date/message. `--3way` lets a patch that no longer applies cleanly
 fall back to a content-level three-way merge instead of failing outright.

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

`patchFiles`

</td>
<td>

`string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>

***

### commit()

```ts
commit(files, message): Promise<string>;
```

Stages and commits exactly `files` (relative to `cwd`, or absolute) with `message` - never a
blanket `git add -A`, so the commit only ever contains what the caller explicitly asked for.

Returns the **short sha** of the commit it made.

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

`files`

</td>
<td>

`string`[]

</td>
</tr>
<tr>
<td>

`message`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`\>

***

### commitDate()

```ts
commitDate(ref): Promise<string | undefined>;
```

The date a ref points at, as `YYYY-MM-DD` - the **committer** date, not the author's.
 `undefined` for a ref that resolves to nothing.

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

`ref`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### createTag()

```ts
createTag(name, message?): Promise<void>;
```

Creates an annotated tag `name` pointing at HEAD, with `message` (defaults to `name`).
 Throws if a tag with that name already exists - callers wanting idempotent tagging should
 check `tagExists` first.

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

`name`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`message?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>

***

### currentBranch()

```ts
currentBranch(): Promise<string | undefined>;
```

The current branch name, or `undefined` in detached HEAD state (or outside a git repository).

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### describeTag()

```ts
describeTag(pattern, ref?): Promise<string | undefined>;
```

The most recent tag matching the glob `pattern` that `ref` (default HEAD) actually descends
 from - unlike `listTags`, this follows commit ancestry rather than just sorting tag names.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`pattern`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`ref?`

</td>
<td>

`string`

</td>
<td>

`'HEAD'`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### diff()

```ts
diff(hash, pathspec?): Promise<string>;
```

Raw `git diff <hash>..HEAD` text (committed changes plus any uncommitted local ones, same as
 plain `git diff <hash>`) - unlike `listChangedSince`, the actual patch content, not just
 which files changed. `pathspec`, if given, narrows it to just that file/directory.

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

`hash`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`pathspec?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`\>

***

### formatPatches()

```ts
formatPatches(outputDir): Promise<string[]>;
```

`git format-patch --root -o <outputDir> HEAD` - one `.patch` file per commit reachable from
 HEAD (oldest first), `--root` included so the very first commit gets one too. Returns the
 patch file paths, in commit order - what `import` replays into another repository.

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

`outputDir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>

***

### headSha()

```ts
headSha(): Promise<string | undefined>;
```

HEAD's own sha, or `undefined` in a repository with no commits yet (or none at all) - the
 same "answer nothing rather than throw" shape `rootCommit` and `describeTag` take, because
 every caller here already has a "nothing to go on" branch.

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### isAncestor()

```ts
isAncestor(sha, ref?): Promise<boolean>;
```

Whether `sha` is a commit `ref` descends from - `false` for one this repository does not have
 at all (history brought over without its commits, a rewritten branch).

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`sha`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
</tr>
<tr>
<td>

`ref?`

</td>
<td>

`string`

</td>
<td>

`'HEAD'`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`boolean`\>

***

### lastCommitTouching()

```ts
lastCommitTouching(file): Promise<string | undefined>;
```

The most recent commit that changed `file` (tracked history only) - `undefined` if it has
 never been committed. Answers "since when has this file last been updated", independent of
 any tag/version scheme - e.g. to check whether a changelog file has fallen behind.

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

`file`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### listAllCommits()

```ts
listAllCommits(options?): Promise<CommitInfo[]>;
```

Every commit reachable from HEAD, oldest first - for a boundary-free "everything so far"
 view, such as a package that has never been tagged or released.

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

`options?`

</td>
<td>

\{ `onProgress?`: [`CommitProgress`](../namespaces/GitHelper/type-aliases/CommitProgress.md); \}

</td>
</tr>
<tr>
<td>

`options.onProgress?`

</td>
<td>

[`CommitProgress`](../namespaces/GitHelper/type-aliases/CommitProgress.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`CommitInfo`](../interfaces/CommitInfo.md)[]\>

***

### listChangedSince()

```ts
listChangedSince(hash, options?): Promise<string[]>;
```

Files changed since `hash` (committed diffs plus any uncommitted local changes).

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

`hash`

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

\{ `absolute?`: `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.absolute?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>

***

### listCommits()

```ts
listCommits(options?): Promise<CommitInfo[]>;
```

Real commits only (never uncommitted/dirty changes - those have no message and can't be
described in a changelog), oldest first: with `hash`, everything committed since that ref;
without one, whatever's committed on the current branch but not yet in its upstream (same
source as `listCommittedFiles`, via `git cherry`).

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

`options?`

</td>
<td>

\{ `hash?`: `string`; `onProgress?`: [`CommitProgress`](../namespaces/GitHelper/type-aliases/CommitProgress.md); \}

</td>
</tr>
<tr>
<td>

`options.hash?`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options.onProgress?`

</td>
<td>

[`CommitProgress`](../namespaces/GitHelper/type-aliases/CommitProgress.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<[`CommitInfo`](../interfaces/CommitInfo.md)[]\>

***

### listCommittedFiles()

```ts
listCommittedFiles(options?): Promise<string[]>;
```

Files committed on the current branch but not yet in its upstream.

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

`options?`

</td>
<td>

\{ `absolute?`: `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.absolute?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>

***

### listDirtyFiles()

```ts
listDirtyFiles(options?): Promise<string[]>;
```

Files with uncommitted local changes (working tree + index).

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

`options?`

</td>
<td>

\{ `absolute?`: `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.absolute?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>

***

### listTagCommits()

```ts
listTagCommits(pattern): Promise<object[]>;
```

Every tag matching `pattern`, paired with the **commit** it points at - newest version first,
the same order `listTags` returns. An annotated tag is paired with the commit it points at, not
with the tag object.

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

`pattern`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`object`[]\>

***

### listTags()

```ts
listTags(pattern): Promise<string[]>;
```

Tag names matching the glob `pattern` (e.g. `"v*"`, `"pkg-a@*"`), newest version first - by
 semver over the part the pattern's `*` covers, so a release sorts above its own prereleases.
 Tags whose version is not semver follow, in git's own version order.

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

`pattern`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string`[]\>

***

### mergeBase()

```ts
mergeBase(a, b): Promise<string | undefined>;
```

The best common ancestor of `a` and `b` - `undefined` if none exists (unrelated histories,
 an invalid ref, ...).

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

`Promise`\<`string` \| `undefined`\>

***

### movedShare()

```ts
movedShare(
   sha, 
   fromDir, 
   toDir
): Promise<number>;
```

Of the files `fromDir` held just before `sha`, the share `sha` renamed into `toDir` - `0` to `1`.
Both directories relative to `cwd`, in git's `/` form.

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

`sha`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`fromDir`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`toDir`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`number`\>

***

### moveHistory()

```ts
moveHistory(file): Promise<object[]>;
```

Every time `file` was **moved together with its directory**, newest first - `{ sha, from, to }`,
absolute paths of the file, and the commit that moved it. Empty for a file that never moved, or
one git has no history of. Meant for a package manifest: where it went, its package went.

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

`file`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`object`[]\>

***

### push()

```ts
push(options?): Promise<void>;
```

Pushes the current branch to `remote` (default `"origin"`) together with `options.tags`, by
name, in **one atomic push**: the branch and every tag go up, or none of them does.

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

`options?`

</td>
<td>

\{ `remote?`: `string`; `tags?`: readonly `string`[]; \}

</td>
</tr>
<tr>
<td>

`options.remote?`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options.tags?`

</td>
<td>

readonly `string`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>

***

### remoteUrl()

```ts
remoteUrl(remote?): Promise<string | undefined>;
```

`git remote get-url <remote>` (default `"origin"`) - `undefined` when that remote isn't
 configured at all.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Default value</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`remote?`

</td>
<td>

`string`

</td>
<td>

`'origin'`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### resolveCommit()

```ts
resolveCommit(ref): Promise<string | undefined>;
```

The commit `ref` names - a sha, a tag, a branch - or `undefined` when git does not recognize
 it. An annotated tag answers with the commit rather than the tag object, and a tree or blob
 answers with `undefined`.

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

`ref`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### rootCommit()

```ts
rootCommit(): Promise<string | undefined>;
```

The repository's very first commit (the oldest root commit, for a history with several) -
 `undefined` for a repository with no commits at all. The "since the beginning" boundary for
 a package being released for the first time, with no earlier tag to measure from.

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### tagExists()

```ts
tagExists(tag): Promise<boolean>;
```

Whether `tag` exists as an exact git tag name (not a glob - a literal ref check).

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

`tag`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`boolean`\>
