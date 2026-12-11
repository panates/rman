[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / GitHelper

# GitHelper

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

`GitOptions`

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

Returns the **short sha** of the commit it made. It used to return nothing, which left every
caller unable to say what it had just done: `version` made up to one commit per group and
reported none of them.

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

The date a ref points at, as `YYYY-MM-DD`. The **committer** date, not the author's: a
 rebased or cherry-picked release commit was authored earlier than it shipped, and what a
 changelog heading states is when the release happened. `undefined` for a ref that resolves to
 nothing.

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

The current branch name, or `undefined` in detached HEAD state (or outside a git repository) -
 what `branch-guard.ts` checks `allowBranch`/`ignoreBranch` against.

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### describeTag()

```ts
describeTag(pattern, ref?): Promise<string | undefined>;
```

The most recent tag matching the glob `pattern` that HEAD actually descends from (unlike
 `listTags`, this follows commit ancestry rather than just sorting tag names - the right
 choice for a single repo-wide tag scheme, where a package has no tag of its own).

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
 view (e.g. a package that's never been tagged/released at all, so there's no "since" ref to
 measure from and `listCommits()`'s own no-hash fallback, upstream push status, doesn't apply -
 a repo with no configured remote at all is common and shouldn't read as "nothing happened").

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

`Promise`\<`CommitInfo`[]\>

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

`Promise`\<`CommitInfo`[]\>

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
the same order `listTags` returns.

`%(*objectname)` is the dereferenced target and is empty for a lightweight tag, so the commit
is that or `%(objectname)`. rman's own tags are lightweight; a repository's existing ones may
not be, and an annotated tag's `objectname` is the *tag object*, which matches no commit and
would make the tag silently invisible to anything comparing shas.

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

Tag names matching the glob `pattern` (e.g. `"v*"`, `"pkg-a@*"`), newest version first.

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
 configured at all, which is a perfectly normal state for a local-only repository.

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
 it. `^{commit}` so an annotated tag answers with the commit rather than the tag object, and
 so a tree or blob answers with nothing rather than a sha that matches no commit.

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

#### Returns

`Promise`\<`string` \| `undefined`\>

***

### tagExists()

```ts
tagExists(tag): Promise<boolean>;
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
