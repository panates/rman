import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import semver from 'semver';

/** What {@link GitHelper} is constructed with. */
export interface GitOptions {
  /** The directory every git command runs in. Defaults to `process.cwd()`. */
  cwd?: string;
}

/** One commit, as {@link GitHelper.listCommits} and {@link GitHelper.listAllCommits} return it. */
export interface CommitInfo {
  /** The commit's full sha. */
  sha: string;
  /** The first line of the message, trimmed. */
  subject: string;
  /** Everything after the subject line (blank line included) - where Conventional Commits'
   *  footers/trailers live (`BREAKING CHANGE:`, `Release-As:`, ...) - see `conventional-commits.ts`. */
  body: string;
  /** Absolute paths of every file this commit touched. */
  files: string[];
}

/**
 * Thin async wrappers over the `git` command line, all run in one directory.
 *
 * Most queries git cannot answer - outside a repository, no upstream, an unknown ref - return
 * `undefined`, `false` or an empty list. A method that changes something (`commit`, `createTag`,
 * `push`, `formatPatches`, `applyPatches`) or needs a given ref (`listChangedSince`, `listCommits`
 * with a `hash`, `diff`) throws an `Error` carrying git's message instead.
 *
 * Paths git reports are relative to the repository root, and the `absolute` forms join them to
 * `cwd` - so construct it with the repository root when you want absolute paths.
 *
 * @example
 * ```ts
 * const git = new GitHelper({ cwd: repository.dirname });
 * const branch = await git.currentBranch();
 * const commits = await git.listCommits({ hash: 'v1.2.0' });
 * ```
 */
export class GitHelper {
  /** The directory every git command runs in - `options.cwd`, else `process.cwd()` at construction. */
  cwd: string;

  /** `movedShare`'s per-commit rename lists. */
  private _renames = new Map<string, Promise<{ from: string; to: string }[]>>();

  constructor(options?: GitOptions) {
    this.cwd = options?.cwd || process.cwd();
  }

  /** The current branch name, or `undefined` in detached HEAD state (or outside a git repository). */
  /* What `branch-guard.ts` checks `allowBranch`/`ignoreBranch` against. */
  async currentBranch(): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: this.cwd });
      const branch = stdout.trim();
      return branch && branch !== 'HEAD' ? branch : undefined;
    } catch {
      return undefined;
    }
  }

  /** Files with uncommitted local changes (working tree + index). */
  async listDirtyFiles(options?: { absolute?: boolean }): Promise<string[]> {
    let stdout: string;
    try {
      ({ stdout } = await execFileAsync('git', ['status', '--porcelain'], { cwd: this.cwd }));
    } catch {
      return [];
    }
    /** Don't trim the whole output first - porcelain lines have a fixed-width status
     *  prefix (e.g. " M "), and trimming would eat the leading space of the first line. */
    const lines = stdout.split(/\r?\n/).filter(Boolean);
    const files = lines.map(line => line.slice(3).trim());
    return options?.absolute ? files.map(f => path.join(this.cwd, f)) : files;
  }

  /** Files committed on the current branch but not yet in its upstream. */
  async listCommittedFiles(options?: { absolute?: boolean }): Promise<string[]> {
    let shaList: string;
    try {
      ({ stdout: shaList } = await execFileAsync('git', ['cherry'], { cwd: this.cwd }));
    } catch {
      /** No upstream configured, or not a git repository - nothing to report. */
      return [];
    }
    const shas = Array.from(shaList.matchAll(/[a-f0-9]{7,40}/gi)).map(m => m[0]);
    const files: string[] = [];
    for (const sha of shas) {
      const { stdout } = await execFileAsync('git', ['show', sha, '--name-only', '--pretty=format:'], {
        cwd: this.cwd,
      });
      files.push(...(stdout.trim() ? stdout.trim().split(/\r?\n/) : []));
    }
    return options?.absolute ? files.map(f => path.join(this.cwd, f)) : files;
  }

  /** Files changed since `hash` (committed diffs plus any uncommitted local changes). */
  async listChangedSince(hash: string, options?: { absolute?: boolean }): Promise<string[]> {
    let stdout: string;
    try {
      ({ stdout } = await execFileAsync('git', ['diff', '--name-only', hash], { cwd: this.cwd }));
    } catch (e: any) {
      throw new Error(`Unable to compute changes since "${hash}": ${e.message}`, { cause: e });
    }
    const files = stdout.trim() ? stdout.trim().split(/\r?\n/) : [];
    return options?.absolute ? files.map(f => path.join(this.cwd, f)) : files;
  }

  /**
   * Real commits only (never uncommitted/dirty changes - those have no message and can't be
   * described in a changelog), oldest first: with `hash`, everything committed since that ref;
   * without one, whatever's committed on the current branch but not yet in its upstream (same
   * source as `listCommittedFiles`, via `git cherry`).
   */
  async listCommits(options?: { hash?: string; onProgress?: GitHelper.CommitProgress }): Promise<CommitInfo[]> {
    const hash = options?.hash;
    let shas: string[];
    if (hash) {
      let stdout: string;
      try {
        ({ stdout } = await execFileAsync('git', ['log', '--reverse', '--format=%H', `${hash}..HEAD`], {
          cwd: this.cwd,
        }));
      } catch (e: any) {
        throw new Error(`Unable to list commits since "${hash}": ${e.message}`, { cause: e });
      }
      shas = stdout.trim() ? stdout.trim().split(/\r?\n/) : [];
    } else {
      let cherryOut: string;
      try {
        ({ stdout: cherryOut } = await execFileAsync('git', ['cherry'], { cwd: this.cwd }));
      } catch {
        return [];
      }
      shas = Array.from(cherryOut.matchAll(/[a-f0-9]{7,40}/gi)).map(m => m[0]);
    }
    return this._commitInfoFor(shas, options?.onProgress);
  }

  /** Every commit reachable from HEAD, oldest first - for a boundary-free "everything so far"
   *  view, such as a package that has never been tagged or released. */
  /* E.g. a package that's never been tagged/released at all, so there's no "since" ref to measure
   * from and `listCommits()`'s own no-hash fallback, upstream push status, doesn't apply - a repo
   * with no configured remote at all is common and shouldn't read as "nothing happened". */
  async listAllCommits(options?: { onProgress?: GitHelper.CommitProgress }): Promise<CommitInfo[]> {
    let stdout: string;
    try {
      ({ stdout } = await execFileAsync('git', ['log', '--reverse', '--format=%H'], { cwd: this.cwd }));
    } catch {
      return [];
    }
    const shas = stdout.trim() ? stdout.trim().split(/\r?\n/) : [];
    return this._commitInfoFor(shas, options?.onProgress);
  }

  /* **The slow loop, and the only one worth reporting.** Two `git show` per commit, one commit at
   * a time - measured on `panates/sqb`, 156 invocations at peak concurrency 1 for a four-release
   * range, and 1825 commits for a full rebuild. Everything around it is either concurrent across
   * targets or in memory, which is why `onProgress` is here and nowhere else. */
  /**
   * `tags` (in git's version-sort order) re-sorted newest version first by semver, where the part of
   * the tag `pattern`'s `*` stands for is a semver version. Tags whose version is not semver follow,
   * in the order git gave them.
   */
  /* **git's version sort puts a prerelease above its own release.** Without `versionsort.suffix`,
   * `--sort=-v:refname` lists `pkg@2.0.0-beta.32` before `pkg@2.0.0` (and `v2.0.0-rc.1` before
   * `v2.0.0`), so the first tag - which `findLatestTag` and `findLastReleaseVersion` take as the
   * last release - was the beta. A repository graduating from a prerelease line then measured its
   * changes from the beta and planned a needless bump. Reported from panates/rx-peacox-ui
   * (`@panates-prv/peacox-icons@2.0.0` vs `@2.0.0-beta.32`, rman 2.47.2).
   *
   * Not `-c versionsort.suffix=-`: the same lists hold calendar release tags
   * (`release-2026.11.29-1155`), whose `-` is the time, not a prerelease, and that setting would sort
   * every one of them below a bare date. A calendar version is valid semver with the time as a
   * numeric prerelease, so semver orders those correctly too. */
  protected sortByVersion<T>(tags: T[], pattern: string, nameOf: (tag: T) => string): T[] {
    const star = pattern.indexOf('*');
    if (star < 0) return tags;
    const prefix = pattern.slice(0, star);
    const suffix = pattern.slice(pattern.lastIndexOf('*') + 1);
    const versionOf = (tag: T): string | null => {
      const name = nameOf(tag);
      if (!name.startsWith(prefix) || !name.endsWith(suffix)) return null;
      return semver.valid(name.slice(prefix.length, name.length - suffix.length));
    };
    const versioned: { tag: T; version: string }[] = [];
    const rest: T[] = [];
    for (const tag of tags) {
      const version = versionOf(tag);
      if (version) versioned.push({ tag, version });
      else rest.push(tag);
    }
    versioned.sort((a, b) => semver.rcompare(a.version, b.version));
    return [...versioned.map(v => v.tag), ...rest];
  }

  private async _commitInfoFor(shas: string[], onProgress?: GitHelper.CommitProgress): Promise<CommitInfo[]> {
    const commits: CommitInfo[] = [];
    /** Reported before the first commit, so a caller knows the total while the count is still 0 -
     *  otherwise a panel has nothing to draw for the whole of the first commit. */
    onProgress?.(0, shas.length);
    for (const sha of shas) {
      // subject and body in one call (NUL-separated, since a commit message itself never
      // contains one) - halves the process-spawns per commit compared to two separate `git show`s.
      const { stdout: header } = await execFileAsync('git', ['show', sha, '--no-patch', '--format=%s%x00%b'], {
        cwd: this.cwd,
      });
      const [subject = '', body = ''] = header.split('\0');
      const { stdout: filesOut } = await execFileAsync('git', ['show', sha, '--name-only', '--pretty=format:'], {
        cwd: this.cwd,
      });
      const files = filesOut.trim() ? filesOut.trim().split(/\r?\n/) : [];
      commits.push({
        sha,
        subject: subject.trim(),
        body: body.trim(),
        files: files.map(f => path.join(this.cwd, f)),
      });
      onProgress?.(commits.length, shas.length);
    }
    return commits;
  }

  /** Tag names matching the glob `pattern` (e.g. `"v*"`, `"pkg-a@*"`), newest version first - by
   *  semver over the part the pattern's `*` covers, so a release sorts above its own prereleases.
   *  Tags whose version is not semver follow, in git's own version order. */
  async listTags(pattern: string): Promise<string[]> {
    try {
      const { stdout } = await execFileAsync('git', ['tag', '--list', pattern, '--sort=-v:refname'], {
        cwd: this.cwd,
      });
      const tags = stdout.trim() ? stdout.trim().split(/\r?\n/) : [];
      return this.sortByVersion(tags, pattern, t => t);
    } catch {
      return [];
    }
  }

  /**
   * Every tag matching `pattern`, paired with the **commit** it points at - newest version first,
   * the same order `listTags` returns. An annotated tag is paired with the commit it points at, not
   * with the tag object.
   */
  /* `%(*objectname)` is the dereferenced target and is empty for a lightweight tag, so the commit
   * is that or `%(objectname)`. rman's own tags are lightweight; a repository's existing ones may
   * not be, and an annotated tag's `objectname` is the *tag object*, which matches no commit and
   * would make the tag silently invisible to anything comparing shas. */
  async listTagCommits(pattern: string): Promise<{ tag: string; sha: string }[]> {
    try {
      const { stdout } = await execFileAsync(
        'git',
        ['tag', '--list', pattern, '--sort=-v:refname', '--format=%(refname:short)%09%(objectname)%09%(*objectname)'],
        { cwd: this.cwd },
      );
      const tags = stdout
        .trim()
        .split(/\r?\n/)
        .filter(Boolean)
        .map(line => {
          const [tag, objectname, deref] = line.split('\t');
          return { tag, sha: deref || objectname };
        })
        .filter(t => t.tag && t.sha);
      return this.sortByVersion(tags, pattern, t => t.tag);
    } catch {
      return [];
    }
  }

  /** Whether `tag` exists as an exact git tag name (not a glob - a literal ref check). */
  async tagExists(tag: string): Promise<boolean> {
    try {
      await execFileAsync('git', ['rev-parse', '--verify', '--quiet', `refs/tags/${tag}`], { cwd: this.cwd });
      return true;
    } catch {
      return false;
    }
  }

  /** The most recent commit that changed `file` (tracked history only) - `undefined` if it has
   *  never been committed. Answers "since when has this file last been updated", independent of
   *  any tag/version scheme - e.g. to check whether a changelog file has fallen behind. */
  async lastCommitTouching(file: string): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['log', '-1', '--format=%H', '--', file], { cwd: this.cwd });
      return stdout.trim() || undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Every time `file` was **moved together with its directory**, newest first - `{ sha, from, to }`,
   * absolute paths of the file, and the commit that moved it. Empty for a file that never moved, or
   * one git has no history of. Meant for a package manifest: where it went, its package went.
   */
  /* **Renames only, and the walk stops at the first copy.** `git log --follow` also crosses a *copy*
   * (`C`), and for a manifest that is the dangerous case: package manifests resemble one another, so a
   * new package created from an old one's `package.json` is followed into that package's history.
   * Measured on `panates/syncbridge`: `@syncbridge/hl7`'s manifest came back as `C054` from
   * `packages/common/package.json` - a different package, `@panates-prv/syncbridge-common`, which was
   * not even deleted in that commit - and following it would have handed hl7 137 commits of another
   * package's history. A rename (`R`) means the old file is gone, which a copy does not.
   *
   * **And a rename counts only where the directory went too** - more than half of the files the old
   * directory held landing in the new one (`movedShare`). Two manifests are similar enough to pair
   * when a directory is *split*: in the same repository `packages/builtins` was broken into ten
   * packages in one commit, git paired its `package.json` with `packages-ext/serialport`'s at
   * `R052`, and serialport had received 3 of its 43 files. The old directory belongs to no one of
   * them, so the walk stops there and its history stays the root's - unattributed rather than
   * guessed. A real move clears this easily: `iomt-connectors` took 101 of its 110 files. */
  async moveHistory(file: string): Promise<{ sha: string; from: string; to: string }[]> {
    let stdout: string;
    try {
      ({ stdout } = await execFileAsync(
        'git',
        ['log', '--follow', '--format=%x00%H', '--name-status', '--', path.relative(this.cwd, file)],
        { cwd: this.cwd },
      ));
    } catch {
      return [];
    }
    const moves: { sha: string; from: string; to: string }[] = [];
    for (const entry of stdout.split('\0').filter(Boolean)) {
      const [sha, ...lines] = entry.split(/\r?\n/).filter(Boolean);
      const [status = '', from, to] = (lines[0] ?? '').split('\t');
      if (status.startsWith('R') && from && to) {
        const fromDir = path.posix.dirname(from);
        const toDir = path.posix.dirname(to);
        /** Renamed within its own directory: the package did not move. */
        if (fromDir === toDir) continue;
        if ((await this.movedShare(sha.trim(), fromDir, toDir)) <= 0.5) break;
        moves.push({ sha: sha.trim(), from: path.join(this.cwd, from), to: path.join(this.cwd, to) });
      } else if (status.startsWith('C') || status === 'A') break;
    }
    return moves;
  }

  /**
   * Of the files `fromDir` held just before `sha`, the share `sha` renamed into `toDir` - `0` to `1`.
   * Both directories relative to `cwd`, in git's `/` form.
   */
  /* The rename list is cached per commit: a commit that moves every package is asked about once per
   * package, and it is one `git show` however many ask. */
  async movedShare(sha: string, fromDir: string, toDir: string): Promise<number> {
    let renames = this._renames.get(sha);
    if (!renames) {
      renames = execFileAsync('git', ['show', '-M', '--name-status', '--format=', sha], {
        cwd: this.cwd,
      }).then(
        ({ stdout }) =>
          stdout
            .split(/\r?\n/)
            .map(line => line.split('\t'))
            .filter(([status, from, to]) => status?.startsWith('R') && from && to)
            .map(([, from, to]) => ({ from, to })),
        () => [],
      );
      this._renames.set(sha, renames);
    }
    let held: string[];
    try {
      const { stdout } = await execFileAsync('git', ['ls-tree', '-r', '--name-only', `${sha}^`, '--', `${fromDir}/`], {
        cwd: this.cwd,
      });
      held = stdout.split(/\r?\n/).filter(Boolean);
    } catch {
      return 0;
    }
    if (!held.length) return 0;
    const into = (await renames).filter(r => r.from.startsWith(`${fromDir}/`) && r.to.startsWith(`${toDir}/`)).length;
    return into / held.length;
  }

  /** The best common ancestor of `a` and `b` - `undefined` if none exists (unrelated histories,
   *  an invalid ref, ...). */
  async mergeBase(a: string, b: string): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['merge-base', a, b], { cwd: this.cwd });
      return stdout.trim() || undefined;
    } catch {
      return undefined;
    }
  }

  /** Whether `sha` is a commit `ref` descends from - `false` for one this repository does not have
   *  at all (history brought over without its commits, a rewritten branch). */
  async isAncestor(sha: string, ref = 'HEAD'): Promise<boolean> {
    try {
      await execFileAsync('git', ['merge-base', '--is-ancestor', sha, ref], { cwd: this.cwd });
      return true;
    } catch {
      return false;
    }
  }

  /** The most recent tag matching the glob `pattern` that `ref` (default HEAD) actually descends
   *  from - unlike `listTags`, this follows commit ancestry rather than just sorting tag names. */
  /* The right choice for a single repo-wide tag scheme, where a package has no tag of its own. */
  async describeTag(pattern: string, ref = 'HEAD'): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['describe', '--tags', '--abbrev=0', '--match', pattern, ref], {
        cwd: this.cwd,
      });
      return stdout.trim() || undefined;
    } catch {
      return undefined;
    }
  }

  /** The date a ref points at, as `YYYY-MM-DD` - the **committer** date, not the author's.
   *  `undefined` for a ref that resolves to nothing. */
  /* The committer date because a rebased or cherry-picked release commit was authored earlier than
   * it shipped, and what a changelog heading states is when the release happened. */
  async commitDate(ref: string): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['log', '-1', '--format=%cI', ref], { cwd: this.cwd });
      return stdout.trim().slice(0, 10) || undefined;
    } catch {
      return undefined;
    }
  }

  /** The commit `ref` names - a sha, a tag, a branch - or `undefined` when git does not recognize
   *  it. An annotated tag answers with the commit rather than the tag object, and a tree or blob
   *  answers with `undefined`. */
  /* `^{commit}` so an annotated tag answers with the commit rather than the tag object, and so a
   * tree or blob answers with nothing rather than a sha that matches no commit. */
  async resolveCommit(ref: string): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], {
        cwd: this.cwd,
      });
      return stdout.trim() || undefined;
    } catch {
      return undefined;
    }
  }

  /** HEAD's own sha, or `undefined` in a repository with no commits yet (or none at all) - the
   *  same "answer nothing rather than throw" shape `rootCommit` and `describeTag` take, because
   *  every caller here already has a "nothing to go on" branch. */
  async headSha(): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['rev-parse', 'HEAD'], { cwd: this.cwd });
      return stdout.trim() || undefined;
    } catch {
      return undefined;
    }
  }

  /** The repository's very first commit (the oldest root commit, for a history with several) -
   *  `undefined` for a repository with no commits at all. The "since the beginning" boundary for
   *  a package being released for the first time, with no earlier tag to measure from. */
  async rootCommit(): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['rev-list', '--max-parents=0', 'HEAD'], { cwd: this.cwd });
      const shas = stdout.trim().split(/\r?\n/).filter(Boolean);
      return shas[shas.length - 1] || undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Stages and commits exactly `files` (relative to `cwd`, or absolute) with `message` - never a
   * blanket `git add -A`, so the commit only ever contains what the caller explicitly asked for.
   *
   * Returns the **short sha** of the commit it made.
   */
  /* It used to return nothing, which left every caller unable to say what it had just done:
   * `version` made up to one commit per group and reported none of them. */
  async commit(files: string[], message: string): Promise<string> {
    try {
      await execFileAsync('git', ['add', '--', ...files], { cwd: this.cwd });
      await execFileAsync('git', ['commit', '-m', message], { cwd: this.cwd });
      const { stdout } = await execFileAsync('git', ['rev-parse', '--short', 'HEAD'], { cwd: this.cwd });
      return stdout.trim();
    } catch (e: any) {
      throw new Error(`Unable to commit ${files.join(', ')}: ${e.message}`, { cause: e });
    }
  }

  /** Creates an annotated tag `name` pointing at HEAD, with `message` (defaults to `name`).
   *  Throws if a tag with that name already exists - callers wanting idempotent tagging should
   *  check `tagExists` first. */
  async createTag(name: string, message?: string): Promise<void> {
    try {
      await execFileAsync('git', ['tag', '-a', name, '-m', message ?? name], { cwd: this.cwd });
    } catch (e: any) {
      throw new Error(`Unable to create tag "${name}": ${e.message}`, { cause: e });
    }
  }

  /**
   * Pushes the current branch to `remote` (default `"origin"`) together with `options.tags`, by
   * name, in **one atomic push**: the branch and every tag go up, or none of them does.
   */
  /* **Named tags, not `--tags`.** `git push <remote> --tags` sends every tag in the clone, so one
   * stale tag from months ago - re-created locally, diverged from the remote's - failed every
   * release from then on, and failed it *after* the new tag had already gone up. Measured on
   * `postgrejs` with 2.15.0: `v3.13.0` pushed, `v3.10.0` rejected, exit 1, and in CI the publish
   * step after it never ran.
   *
   * **One command, `--atomic`.** The branch used to go first and the tags second, so a failure in
   * the second - GitHub's own `fatal error in commit_refs` did it to the same repository an hour
   * earlier - left a pushed version bump with no tag, which a re-run cannot repair because it has
   * nothing left to bump. Atomic, a failure leaves the remote exactly as it was. */
  async push(options?: { remote?: string; tags?: readonly string[] }): Promise<void> {
    const remote = options?.remote ?? 'origin';
    try {
      await execFileAsync('git', ['push', '--atomic', remote, 'HEAD', ...(options?.tags ?? [])], { cwd: this.cwd });
    } catch (e: any) {
      throw new Error(`Unable to push to "${remote}": ${e.message}`, { cause: e });
    }
  }

  /** `git remote get-url <remote>` (default `"origin"`) - `undefined` when that remote isn't
   *  configured at all. */
  /* Which is a perfectly normal state for a local-only repository. */
  async remoteUrl(remote = 'origin'): Promise<string | undefined> {
    try {
      const { stdout } = await execFileAsync('git', ['remote', 'get-url', remote], { cwd: this.cwd });
      return stdout.trim() || undefined;
    } catch {
      return undefined;
    }
  }

  /** Raw `git diff <hash>..HEAD` text (committed changes plus any uncommitted local ones, same as
   *  plain `git diff <hash>`) - unlike `listChangedSince`, the actual patch content, not just
   *  which files changed. `pathspec`, if given, narrows it to just that file/directory. */
  async diff(hash: string, pathspec?: string): Promise<string> {
    const args = ['diff', hash];
    if (pathspec) args.push('--', pathspec);
    try {
      const { stdout } = await execFileAsync('git', args, { cwd: this.cwd });
      return stdout;
    } catch (e: any) {
      throw new Error(`Unable to diff since "${hash}": ${e.message}`, { cause: e });
    }
  }

  /** `git format-patch --root -o <outputDir> HEAD` - one `.patch` file per commit reachable from
   *  HEAD (oldest first), `--root` included so the very first commit gets one too. Returns the
   *  patch file paths, in commit order - what `import` replays into another repository. */
  async formatPatches(outputDir: string): Promise<string[]> {
    try {
      const { stdout } = await execFileAsync('git', ['format-patch', '--root', '-o', outputDir, 'HEAD'], {
        cwd: this.cwd,
      });
      return stdout.trim() ? stdout.trim().split(/\r?\n/) : [];
    } catch (e: any) {
      throw new Error(`Unable to format patches: ${e.message}`, { cause: e });
    }
  }

  /** Applies `patchFiles` (as produced by `formatPatches`, in order) via `git am`, preserving each
   *  original commit's author/date/message. `--3way` lets a patch that no longer applies cleanly
   *  fall back to a content-level three-way merge instead of failing outright. */
  async applyPatches(patchFiles: string[]): Promise<void> {
    if (!patchFiles.length) return;
    try {
      await execFileAsync('git', ['am', '--3way', ...patchFiles], { cwd: this.cwd });
    } catch (e: any) {
      throw new Error(`Unable to apply patches: ${e.message}`, { cause: e });
    }
  }
}

/** Types used by {@link GitHelper}. */
export namespace GitHelper {
  /** Called once with `(0, total)` before the first commit, then after each one - so a caller can
   *  show the total while the count is still zero. */
  export type CommitProgress = (done: number, total: number) => void;
}

/* **One buffer for every git call, not one per call site.** Node's `execFile` defaults `maxBuffer`
 * to 1 MiB and fails the call past it, and how much git prints depends on the repository, not on
 * the command. Opting in call by call left the `git show --name-only` behind `listCommittedFiles`
 * and `listCommits` on the default, so one vendored-library commit in `panates/formwave` - 28k
 * files, 2.9 MB of names - failed `rman list` with "stdout maxBuffer length exceeded". */
const GIT_MAX_BUFFER = 64 * 1024 * 1024;

const execFileP = promisify(execFile);

function execFileAsync(file: string, args: readonly string[], options: { cwd: string }) {
  return execFileP(file, args, { maxBuffer: GIT_MAX_BUFFER, ...options });
}

/** What every "you have uncommitted changes" refusal starts with - compared against by callers, so
 *  it lives once. */
export const UNCOMMITTED = 'uncommitted local changes';

/**
 * `uncommitted local changes: a, b, c (+4 more)` - the refusal with the files that cause it,
 * relative to `root`, at most three of them.
 */
/* **Named, because the bare sentence cost a release.** On `panates/syncbridge` a build rewrote a
 * Dockerfile label, `rman github-release` answered only `uncommitted local changes`, and the file was
 * found by reading every build script in the repository - the CI log had nothing else to say. */
export function dirtyReason(files: readonly string[], root: string): string {
  if (!files.length) return UNCOMMITTED;
  const shown = files.slice(0, 3).map(f => (path.isAbsolute(f) ? path.relative(root, f) : f));
  const more = files.length > shown.length ? ` (+${files.length - shown.length} more)` : '';
  return `${UNCOMMITTED}: ${shown.join(', ')}${more}`;
}

/** The files in `files` that sit inside `dir` - both absolute. */
export function filesUnder(files: readonly string[], dir: string): string[] {
  return files.filter(f => !path.relative(dir, f).startsWith('..'));
}
