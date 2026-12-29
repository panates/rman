import fs from 'node:fs';
import path from 'node:path';
import fastGlob from 'fast-glob';
import { Package } from '../core/classes/package.js';
import { Service } from '../core/classes/service.js';
import { dirtyReason, GitHelper } from '../utils/git.js';
import { ROOT_SELECTOR } from '../utils/package-filter.js';
import {
  followedGroupKey,
  groupReleaseTag,
  isCalendarVersion,
  releasesPerGroup,
  releaseTagPattern,
  repositoryReleaseTag,
  versionGroupsOf,
} from '../utils/release-version.js';
import { groupNameOf } from '../utils/version-group.js';
import { ChangeHashService } from './change-hash.service.js';

/**
 * Plans and creates the repository's GitHub Release for the version `version` tagged. Reach it
 * with `app.getService('githubRelease')`.
 */
/* A service class - see `ListService` for the shape and `Service` for the three measured
 * consequences a namespace had. `repository` left the signature because the application carries
 * it. */
export class GithubReleaseService extends Service {
  /** The longest release body GitHub accepts; `fitBody` cuts to it. */
  protected readonly bodyLimit: number = 125_000;

  /** What `quoteMentions` wraps: an `@name` (optionally `/pkg` and `@version`) not preceded by a
   *  word character, a path separator or a backtick. A trailing `.` stays outside the quote. */
  protected readonly mentionPattern: RegExp =
    /(^|[^\w`/.@-])(@[A-Za-z0-9][\w.-]*?(?:\/[\w.-]*?[\w-])?(?:@[\w.+-]*?[\w+-])?)(\.*(?=[^\w/@.-]|$))/g;

  /**
   * Computes what `github-release` *would* do - **one** release per run, or one per group under `githubRelease.perGroup`.
   *
   * A GitHub Release is a property of the repository, not of a package: the tag covers the whole
   * source tree, so everything that shipped under it belongs in it. There is **no opt-in**.
   * Re-running is harmless - an existing release for the tag reads `'up-to-date'`.
   *
   * The release is identified by the repository's own version (the root's - see
   * `VersionPlanService`'s `buildRootEntry`): its release tag when that version is a calendar one, and
   * otherwise the tag of the single shared version, which is the group's own tag. Whether a release
   * exists for that tag decides `'up-to-date'` vs `'publish'`.
   *
   * Uncommitted changes anywhere make it `'error'` unless `options.ignoreDirty` downgrades it to
   * `'skip'`. An unresolvable `owner/repo`, or a lookup that fails for any reason other than "no
   * such release", is `'error'` too.
   *
   * - `owner/repo` comes from `options.repository`, then the root's `githubRelease.repository`,
   *   then the `origin` remote. Only a `github.com` remote is understood, in SSH
   *   (`git@github.com:owner/repo.git`) or HTTPS form.
   * - A release tag that does not exist in this clone is `'error'`: run `version` first, or fetch
   *   the tags.
   * - Only a 404 from GitHub means "not released". The lookup needs `GITHUB_TOKEN` or `GH_TOKEN` in
   *   the environment; without one the entry is `'error'`. `deps.releaseExists` replaces the lookup.
   * - The dirty check comes before the tag check, so with `ignoreDirty` a dirty tree is `'skip'`
   *   even when the tag is missing.
   * - Under `githubRelease.perGroup` there is one entry per version group, the followed group
   *   (`githubRelease.latest`) first; with several groups and no `latest` naming one of them, the
   *   plan is one `'error'` entry. Each entry's version is the highest of its members'. A group
   *   whose members would be tagged under several names is `'error'`. A group whose tag is missing
   *   is `'skip'`; when every group's tag is missing, the plan is one `'error'` entry.
   *
   * Problems are reported as `'error'` entries, not thrown.
   *
   * @example
   * ```ts
   * const service = app.getService('githubRelease');
   * const plan = await service.getPlan({ ignoreDirty: false });
   * if (plan.some(e => e.status === 'publish')) await service.applyPlan(plan);
   * ```
   */
  /* There is deliberately no opt-in: a GitHub Release isn't a place a package ships to (that's
   * `publish.target`, which is about registries - npm, Docker Hub, GitHub Packages), it's the
   * repository's own record that a release happened, and a repository always wants that record.
   *
   * Using the group's own tag means a repo with one version line gets no second name for the
   * release it already has.
   *
   * An unresolvable `owner/repo` or a failed lookup is `'error'` because it is a blocking
   * misconfiguration rather than a silent "not released yet" that only fails later. */
  async getPlan(
    options: GithubReleaseService.Options = {},
    deps: GithubReleaseService.Deps = {},
  ): Promise<GithubReleaseService.Entry[]> {
    const repository = this.repository;
    const root = repository.rootPackage;
    const git = new GitHelper({ cwd: repository.dirname });
    const base = { package: root, version: root.version };

    const repo =
      options.repository ?? root.config?.githubRelease?.repository ?? repoFromRemoteUrl(await git.remoteUrl());
    if (!repo) {
      return [
        {
          ...base,
          status: 'error',
          reason: 'cannot resolve "owner/repo" - set "githubRelease.repository" or an "origin" remote',
        },
      ];
    }

    if (releasesPerGroup(root)) return this.getGroupPlan(repo, git, options, deps);

    const tag = repositoryReleaseTag(root, root.version);
    const dirtyFiles = await git.listDirtyFiles();
    if (dirtyFiles.length) {
      return [
        {
          ...base,
          tag,
          repository: repo,
          status: options.ignoreDirty ? 'skip' : 'error',
          reason: dirtyReason(dirtyFiles, repository.dirname),
        },
      ];
    }

    // The tag is `version`'s to create, so a missing one means either it never ran or this clone
    // simply doesn't have the tags. Both are refused rather than released: the notes are bounded by
    // the *previous* release tag, which can't be found without it either, so the release would
    // silently come out covering the entire history instead of what actually shipped.
    if (!(await git.tagExists(tag))) {
      return [
        {
          ...base,
          tag,
          repository: repo,
          status: 'error',
          reason: `release tag "${tag}" does not exist here - run "version" first, or fetch tags into this clone`,
        },
      ];
    }

    const releaseExists = deps.releaseExists ?? defaultReleaseExists;
    try {
      const exists = await releaseExists(repo, tag);
      return [
        {
          ...base,
          tag,
          repository: repo,
          status: exists ? 'up-to-date' : 'publish',
          reason: exists ? `${repo} already has a release for ${tag}` : 'never released',
        },
      ];
    } catch (e: any) {
      return [{ ...base, tag, repository: repo, status: 'error', reason: e.message }];
    }
  }

  /**
   * Creates the repository's GitHub Release, then uploads whatever `githubRelease.assets` globs
   * match, across every package. The body covers **every** package that shipped under this
   * release, since the tag covers all of their code either way.
   *
   * Each package's notes are bounded by the *previous repository release*, and headed with that
   * package's own version, so a repo whose packages sit on different version lines still reads
   * correctly. A package with nothing in that range simply contributes no section, which is also
   * how a package that didn't ship in this release is left out.
   *
   * Under `githubRelease.perGroup` it creates one release per `'publish'` entry instead: notes and
   * assets from that group's packages only (the root's go with the followed group), and every
   * group but the followed one is created with GitHub's `make_latest: false`.
   *
   * An existing release for the tag is updated rather than treated as a failure, so a re-run after
   * a partial failure converges.
   *
   * - Only `'publish'` entries are acted on; the others come back unchanged.
   * - Notes start after the previous repository release. Without one, each package starts after
   *   its own previous tag, or at the first commit when it has none. Under `perGroup` each package
   *   always starts after its own previous tag. In both cases a monorepo's root starts after the
   *   newest previous tag among the packages the release covers.
   * - The root's section holds the commits that belong to no single package: those touching only
   *   files outside every package, and those touching more than half of the packages. A commit
   *   another section of the same body carries is not repeated in it.
   * - The release is named after its tag. `githubRelease.draft` sets the draft flag.
   *   `githubRelease.prerelease` sets the prerelease flag; unset, it is whether the version is a
   *   prerelease (never for a calendar version).
   * - Every `@name` outside code in the body is put in backticks, so GitHub notifies nobody. A body
   *   over 125,000 characters is cut at a line break and ends with a note pointing at the
   *   changelog files.
   * - `githubRelease.assets` globs are resolved against each package's own directory. Each file is
   *   uploaded under its base name.
   * - Needs `GITHUB_TOKEN` or `GH_TOKEN` in the environment.
   *
   * @returns The plan, with each entry that failed turned into `'error'` and the GitHub error as
   * its `reason`. Nothing is thrown for a failed release.
   */
  /* Leaving out a package with nothing in the range is how a package that didn't ship is excluded -
   * no ancestry arithmetic needed. */
  async applyPlan(plan: GithubReleaseService.Entry[]): Promise<GithubReleaseService.Entry[]> {
    const repository = this.repository;
    const root = repository.rootPackage;
    const failed = new Map<GithubReleaseService.Entry, string>();

    for (const entry of plan) {
      if (entry.status !== 'publish') continue;
      try {
        const packages = entry.members
          ? entry.latest
            ? [...entry.members, root]
            : entry.members
          : [root, ...repository.getPackages()];
        const notes = entry.members
          ? await this.groupReleaseNotes(entry.tag!, packages)
          : await this.releaseNotes(entry.tag!);
        const release = await this.createOrUpdateRelease(entry.repository!, entry.tag!, {
          name: entry.tag!,
          body: this.fitBody(this.quoteMentions(notes)),
          draft: !!root.config?.githubRelease?.draft,
          prerelease: resolvePrerelease(root, entry.version),
          ...(entry.latest === false ? { make_latest: 'false' as const } : {}),
        });
        await this.uploadAssets(entry.repository!, release.id, packages);
      } catch (e: any) {
        failed.set(entry, e.message);
      }
    }
    return plan.map(e => (failed.has(e) ? { ...e, status: 'error' as const, reason: failed.get(e) } : e));
  }

  /**
   * The release body for `releaseTag`: one changelog section per package that shipped since the
   * previous repository release, each package once - the root included.
   */
  /* Generated per package rather than in one call, because each carries its own version - under
   * independent versioning they differ, and a single shared label would misname all but one.
   *
   * The boundary is deliberately the previous *release*, not `changelog`'s own auto-detection: the
   * tag being released already exists by the time `publish` runs, so auto-detection would resolve to
   * it and correctly report nothing at all.
   *
   * **Each package once, and a single-package repository is why.** There `Repository.packages` is
   * `[rootPackage]`, so the list `[...getPackages(), root]` named the root twice and every release
   * body carried its entry twice. Reported from panates/postgrejs-kysely v1.2.4; valgen v7.0.14,
   * ts-gems v4.0.5 and lightning-pool v4.15.0 had the same doubled body, while the postgrejs
   * monorepo (root not in `packages`) was right. */
  protected async releaseNotes(releaseTag: string): Promise<string> {
    const repository = this.repository;
    const git = new GitHelper({ cwd: repository.dirname });
    const root = repository.rootPackage;
    const previousRelease = await git.describeTag(releaseTagGlob(root), `${releaseTag}^`);
    const firstCommit = await git.rootCommit();
    if (!previousRelease && !firstCommit) return '';

    const packages = [...repository.getPackages(), root];
    return this.packageSections(
      packages,
      async pkg => previousRelease ?? (await this.notesBoundary(git, pkg, packages, releaseTag)) ?? firstCommit,
    );
  }

  /**
   * The plan under `githubRelease.perGroup`: one entry per version group, named after the group's
   * own tag at its version, the followed group's first (`followedGroupKey`). A group whose tag is
   * not here yet is `'skip'` - a line not released under its pattern so far - unless no group's tag
   * is, which is an `'error'` as the repository-wide plan's missing tag is.
   */
  /* **`'skip'` for one missing tag, not `'error'`.** `github-release` runs in CI after every
   * `version`, and a group that has never been released under its own pattern (the postgrejs
   * gateway before its first `gateway-v*` tag) would otherwise fail every release of the others.
   * When none of the tags is here, the clone has no tags or `version` never ran, which the
   * repository-wide plan already refuses rather than releasing off the whole history. */
  protected async getGroupPlan(
    repo: string,
    git: GitHelper,
    options: GithubReleaseService.Options,
    deps: GithubReleaseService.Deps,
  ): Promise<GithubReleaseService.Entry[]> {
    const root = this.repository.rootPackage;
    const fail = (reason: string): GithubReleaseService.Entry[] => [
      { package: root, version: root.version, repository: repo, status: 'error', reason },
    ];
    const groups = versionGroupsOf(this.repository);
    let followed: string;
    try {
      followed = followedGroupKey(root, [...groups.keys()]);
    } catch (e: any) {
      return fail(e.message);
    }
    const dirtyFiles = await git.listDirtyFiles();
    if (dirtyFiles.length) {
      const reason = dirtyReason(dirtyFiles, this.repository.dirname);
      if (!options.ignoreDirty) return fail(reason);
      return [{ package: root, version: root.version, repository: repo, status: 'skip', reason }];
    }

    const releaseExists = deps.releaseExists ?? defaultReleaseExists;
    const keys = [followed, ...[...groups.keys()].filter(k => k !== followed)];
    const entries: GithubReleaseService.Entry[] = [];
    let missing = 0;
    for (const key of keys) {
      const members = groups.get(key)!;
      const version = members[0]!.versionScheme.highestVersion(members.map(m => m.version)) ?? members[0]!.version;
      const base = {
        package: members[0]!,
        version,
        repository: repo,
        group: groupNameOf(key),
        latest: key === followed,
        members,
      };
      let tag: string;
      try {
        tag = groupReleaseTag(members, version);
      } catch (e: any) {
        entries.push({ ...base, status: 'error', reason: `group "${base.group}": ${e.message}` });
        continue;
      }
      if (!(await git.tagExists(tag))) {
        missing++;
        entries.push({ ...base, tag, status: 'skip', reason: `no tag "${tag}" here - not released under it yet` });
        continue;
      }
      try {
        const exists = await releaseExists(repo, tag);
        entries.push({
          ...base,
          tag,
          status: exists ? 'up-to-date' : 'publish',
          reason: exists ? `${repo} already has a release for ${tag}` : 'never released',
        });
      } catch (e: any) {
        entries.push({ ...base, tag, status: 'error', reason: e.message });
      }
    }
    if (missing === keys.length) {
      return fail(
        `no group's release tag exists here (${entries.map(e => e.tag).join(', ')}) - run "version" ` +
          'first, or fetch tags into this clone',
      );
    }
    return entries;
  }

  /**
   * The body of one group's release: a changelog section per package in `packages` (the group's,
   * and the root with the followed group), each starting after its `notesBoundary` before `tag`.
   */
  /* Each package's own previous tag rather than a previous *release* tag: under per-group releases
   * the group's tag is the release tag, and `previousPackageTag` steps back from it for every
   * member - the boundary the repository-wide notes use when no earlier repository release exists.
   * A package never tagged before starts at the first commit, as there. */
  protected async groupReleaseNotes(tag: string, packages: readonly Package[]): Promise<string> {
    const git = new GitHelper({ cwd: this.repository.dirname });
    const firstCommit = await git.rootCommit();
    if (!firstCommit) return '';
    return this.packageSections(
      packages,
      async pkg => (await this.notesBoundary(git, pkg, packages, tag)) ?? firstCommit,
    );
  }

  /**
   * The changelog sections of `packages` as one text, each package once and the root last.
   * `boundaryOf` gives the ref a package's section starts after. The root's section leaves out the
   * commits another section already carries.
   */
  /* **The root last, without what the others said.** A commit touching a package and a root file
   * (`docs/`, a workflow) belongs to both, which is right for changelog files - each is read on its
   * own - and a repetition in one body. Until the root's section was written at all (#98) nobody
   * could see it; rman's own v2.52.2 then carried its one commit in two identical sections.
   *
   * **By the commits written, not by who owns them** (`Entry.commits`): a package may ignore a type
   * the root does not, and a commit owned by a package of another group is in another release's
   * body. Going by ownership would leave both out of this one entirely. */
  protected async packageSections(
    packages: readonly Package[],
    boundaryOf: (pkg: Package) => Promise<string | undefined>,
  ): Promise<string> {
    const members = [...new Set(packages)];
    const written = new Set<string>();
    const sections: string[] = [];
    for (const pkg of [...members.filter(p => !p.isRoot), ...members.filter(p => p.isRoot)]) {
      const entries = await this.repository.app.getService('changelog').getEntries({
        from: await boundaryOf(pkg),
        fromRoot: true,
        includeSkipped: true,
        scope: this.changelogScope(pkg),
        version: pkg.version,
        omitCommits: pkg.isRoot ? written : undefined,
      });
      for (const entry of entries) {
        sections.push(entry.content.trim());
        for (const sha of entry.commits) written.add(sha);
      }
    }
    return sections.join('\n\n');
  }

  /** The `scope` that selects `pkg`, and only it, in a `ChangelogService.getEntries` call. */
  /* **The root is addressed structurally, never by name.** A name selects no root in a monorepo, so
   * asking for it by name returned no entries and no error, and every commit owned by the root
   * alone was missing from the release body. Reported from panates/sqb v6.11.3 (#98): its main fix
   * touched 13 of 18 packages, so it was the root's, while `CHANGELOG.md` had it.
   *
   * `selector` rather than `name` for the others: it is what a scope is matched against. */
  protected changelogScope(pkg: Package): string {
    return pkg.isRoot ? ROOT_SELECTOR : pkg.selector;
  }

  /**
   * The tag `pkg`'s notes start after when no earlier repository release bounds them: its own
   * previous tag, or for the repository root the newest previous tag among `packages`. `undefined`
   * when there is none.
   */
  /* **The root often has no tag of its own.** On a calendar version its tag is the repository
   * release's, and under per-group releases the followed group may be tagged under another pattern
   * than the root's `v*`. Its own previous tag alone then fell back to the first commit, or to a
   * `v*` left from before the repository split its versions - the whole root history in one body,
   * which is what GitHub refused with 422 for the packages (see `previousPackageTag`). The newest
   * tag the others start after is where the last release before this one ended. */
  protected async notesBoundary(
    git: GitHelper,
    pkg: Package,
    packages: readonly Package[],
    releaseTag: string,
  ): Promise<string | undefined> {
    if (!pkg.isRoot) return this.previousPackageTag(git, pkg, releaseTag);
    let newest: string | undefined;
    for (const candidate of new Set([pkg, ...packages])) {
      const tag = await this.previousPackageTag(git, candidate, releaseTag);
      if (tag && (!newest || (await git.isAncestor(newest, tag)))) newest = tag;
    }
    return newest;
  }

  /**
   * The release tag `pkg` had before the one `releaseTag` carries: the package's nearest tag
   * reachable from `releaseTag`, then the nearest one before that, under any of the package's tag
   * patterns. `undefined` when the package has no earlier tag.
   */
  /* **The boundary when the repository has no earlier release.** `releaseNotes` bounds every
   * package by the previous *repository* release, and fell back to the first commit when there was
   * none - every package's whole history. A repository that moves to calendar releases has
   * no `release-*` tag yet, though each package has tags of its own: panates/rx-peacox-ui's first
   * `release-2026.12.2-751` carried `packages/ui`'s history back to 0.1.x, 200,858 characters, and
   * GitHub refused the body with 422 (measured on a clone at that tag). Each package's own previous
   * tag is the boundary that release really had; the first commit stays the answer for a package
   * that was never released.
   *
   * **Two steps back, not one from `releaseTag^`.** `version` tags the packages on its version
   * commit and the repository release can sit on a later commit, so searching from `releaseTag^`
   * found the package's *new* tag and an empty range - measured on the same clone: icons 2.0.1 had
   * no section. Without an earlier repository release there is no telling whether a package
   * shipped this time, so each one reports its latest release. */
  protected async previousPackageTag(git: GitHelper, pkg: Package, releaseTag: string): Promise<string | undefined> {
    for (const pattern of ChangeHashService.releaseTagPatterns(pkg)) {
      const current = await git.describeTag(pattern, releaseTag);
      if (current) return git.describeTag(pattern, `${current}^`);
    }
    return undefined;
  }

  /**
   * Creates the release for `tag` in `repository`, or updates the one that already exists, and
   * returns its id.
   */
  /* 422 is how the API reports "a release for this tag already exists" - converge onto it instead
   * of failing, so re-running after a partially failed release finishes the job. A `protected` step
   * rather than a module function so a spec can see what is sent without GitHub. */
  protected async createOrUpdateRelease(
    repository: string,
    tag: string,
    fields: GithubReleaseService.ReleaseFields,
  ): Promise<{ id: number }> {
    const res = await fetch(`${GITHUB_API}/repos/${repository}/releases`, {
      method: 'POST',
      headers: { ...githubHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag_name: tag, ...fields }),
    });
    if (res.ok) return (await res.json()) as { id: number };
    if (res.status !== 422) {
      throw new Error(`Unable to create GitHub release "${tag}": ${res.status} ${res.statusText}`);
    }
    const existing = await fetch(`${GITHUB_API}/repos/${repository}/releases/tags/${encodeURIComponent(tag)}`, {
      headers: githubHeaders(),
    });
    if (!existing.ok) {
      throw new Error(`Unable to create GitHub release "${tag}": ${res.status} ${res.statusText}`);
    }
    const release = (await existing.json()) as { id: number };
    const updated = await fetch(`${GITHUB_API}/repos/${repository}/releases/${release.id}`, {
      method: 'PATCH',
      headers: { ...githubHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    if (!updated.ok) {
      throw new Error(`Unable to update GitHub release "${tag}": ${updated.status} ${updated.statusText}`);
    }
    return release;
  }

  /**
   * Uploads every file the `githubRelease.assets` globs of `packages` match to release `releaseId`,
   * each glob resolved against its own package's directory.
   */
  /* An app ships its artifacts from its own folder. Under per-group releases each group's go to that
   * group's release; otherwise every package's land on the one release the repository cut. */
  protected async uploadAssets(repo: string, releaseId: number, packages: readonly Package[]): Promise<void> {
    for (const pkg of new Set(packages)) {
      const patterns = pkg.config.githubRelease?.assets;
      if (!patterns?.length) continue;

      const files = await fastGlob(patterns, { cwd: pkg.dirname, absolute: true, onlyFiles: true });
      for (const file of files) {
        const name = path.basename(file);
        const res = await fetch(
          `${GITHUB_UPLOADS}/repos/${repo}/releases/${releaseId}/assets?name=${encodeURIComponent(name)}`,
          {
            method: 'POST',
            headers: { ...githubHeaders(), 'Content-Type': 'application/octet-stream' },
            body: fs.readFileSync(file),
          },
        );
        if (!res.ok) throw new Error(`Unable to upload asset "${name}": ${res.status} ${res.statusText}`);
      }
    }
  }

  /**
   * `body` cut to `bodyLimit` characters at a line break, with a closing line pointing at the
   * changelog files, when it is longer; unchanged otherwise.
   */
  /* GitHub refuses a release body over 125,000 characters with 422, and the release is then not
   * created at all - the tags and packages are already out by that point. A shortened body with a
   * pointer is better than no release. */
  protected fitBody(body: string): string {
    if (body.length <= this.bodyLimit) return body;
    const note = `\n\n_The notes were cut to fit GitHub's ${this.bodyLimit.toLocaleString('en-US')}-character limit. Each package's CHANGELOG.md has the rest._\n`;
    const room = this.bodyLimit - note.length;
    const cut = body.lastIndexOf('\n', room);
    return body.slice(0, cut > 0 ? cut : room).trimEnd() + note;
  }

  /**
   * `text` with every `@name` outside code wrapped in backticks, so GitHub renders it as code and
   * notifies nobody: `@scope/pkg@1.2.3`, `@scope/pkg`, `@name`. Fenced blocks and inline code spans
   * are left alone, as is an `@` inside a word or a path (`a@b.com`, `github.com/@x`).
   */
  /* **A release body is the one place a bare `@` costs something.** GitHub turns `@name` in a release
   * body into a mention and notifies that user or organization; the same text committed in
   * `CHANGELOG.md` notifies nobody. The changelog heading is the package name
   * (`## @syncbridge/builtins@2.5.0 (2026-11-29)`, syncbridge-io/extensions
   * release-2026.11.29-1155), and commit subjects carry scoped names too (`bump @types/node`). An
   * opra PR once notified the unrelated user `sqb` this way. So the body is quoted here, on its way
   * to GitHub, rather than in the changelog: the file keeps reading as written. */
  protected quoteMentions(text: string): string {
    let fenced = false;
    return text
      .split('\n')
      .map(line => {
        if (/^\s*(```|~~~)/.test(line)) {
          fenced = !fenced;
          return line;
        }
        if (fenced) return line;
        // Odd-indexed parts are inline code spans (the backtick runs kept by the capture group).
        return line
          .split(/(`+[^`]*`+)/)
          .map((part, i) =>
            i % 2 ? part : part.replace(this.mentionPattern, (_m, lead, name, tail) => `${lead}\`${name}\`${tail}`),
          )
          .join('');
      })
      .join('\n');
  }
}

const GITHUB_API = 'https://api.github.com';
const GITHUB_UPLOADS = 'https://uploads.github.com';

/** The glob matching the tags `repositoryReleaseTag` produces - for stepping back to the previous one. */
function releaseTagGlob(root: Package): string {
  const pattern = isCalendarVersion(root.version) ? releaseTagPattern(root) : ChangeHashService.tagPattern(root);
  return pattern.replace('{name}', root.name);
}

function resolvePrerelease(root: Package, version: string): boolean {
  const configured = root.config?.githubRelease?.prerelease;
  // A calendar version's time part is a semver prerelease identifier by construction - it says
  // nothing about the release being a preview, so it must not be read as one.
  /** The root's own scheme decides what a preview looks like - `semver.prerelease` was that
   *  question with semver's answer baked in. */
  return configured ?? (!isCalendarVersion(version) && root.versionScheme.isPrerelease(version));
}

/** `owner/repo` out of either remote URL form git hands back - `git@github.com:owner/repo.git`
 *  (SSH) or `https://github.com/owner/repo.git` (HTTPS, credentials and all). `undefined` for
 *  anything that isn't recognizably a GitHub remote. */
function repoFromRemoteUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const match = /github\.com[:/]([^/]+)\/(.+?)(?:\.git)?\/?$/.exec(url.trim());
  return match ? `${match[1]}/${match[2]}` : undefined;
}

function githubToken(): string {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN (or GH_TOKEN) environment variable is required to publish to GitHub');
  return token;
}

function githubHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${githubToken()}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

/** `GET /repos/{owner}/{repo}/releases/tags/{tag}` - `false` only for a genuine 404 (no release
 *  for that tag yet). Anything else throws rather than reading as "not published": a bad token or
 *  a typo'd repository would otherwise silently plan a publish that only fails much later. */
async function defaultReleaseExists(repository: string, tag: string): Promise<boolean> {
  const res = await fetch(`${GITHUB_API}/repos/${repository}/releases/tags/${encodeURIComponent(tag)}`, {
    headers: githubHeaders(),
  });
  if (res.ok) return true;
  if (res.status === 404) return false;
  throw new Error(`GitHub release lookup for "${tag}" failed: ${res.status} ${res.statusText}`);
}

/** Types used by {@link GithubReleaseService}. */
export namespace GithubReleaseService {
  /** Injectable "does this release already exist" check - mainly for tests, so they don't depend
   *  on network access or a real GitHub token. Same shape as `DockerPublishService.Deps`' own
   *  `imageExists`. */
  export interface Deps {
    /** Resolves `true` when `repository` (`owner/repo`) already has a release for `tag`. Default:
     *  a GitHub API lookup. A rejection makes the entry `'error'`. */
    releaseExists?: (repository: string, tag: string) => Promise<boolean>;
  }

  /** What `createOrUpdateRelease` sends GitHub besides the tag. */
  export interface ReleaseFields {
    /** The release title - the tag. */
    name: string;
    /** The release notes, Markdown, already quoted and cut to fit. */
    body: string;
    /** Create the release as a draft. */
    draft: boolean;
    /** Mark the release as a prerelease. */
    prerelease: boolean;
    /** GitHub's own spelling, a string: sent only as `'false'`, for a group the repository does not
     *  follow, so GitHub's default leaves every other release Latest as it does today. */
    make_latest?: 'false';
  }

  /** Options of `GithubReleaseService.getPlan`. */
  export interface Options {
    /** Uncommitted local changes anywhere in the repository make the release `'skip'` instead of
     *  `'error'` - same as `version`/`publish`'s other targets. */
    ignoreDirty?: boolean;
    /** `owner/repo` override - otherwise the root's own `githubRelease.repository`, falling back
     *  to the `origin` remote's URL. */
    repository?: string;
  }

  /** One release outcome - see `getPlan`. At most one of these, for the repository, unless it
   *  releases per group (`githubRelease.perGroup`): then one per version group. */
  export interface Entry {
    /** The repository root - a release covers the whole source tree, not one package. Under
     *  per-group releases, the group's first package. */
    package: Package;
    /** The repository's own release version (see `buildRootEntry`), or the group's. */
    version: string;
    /** Under per-group releases: the group's name - `default`, or the one `.rmanrc group` gave. */
    group?: string;
    /** Under per-group releases: whether this is the group the repository follows, whose release
     *  GitHub marks Latest. */
    latest?: boolean;
    /** Under per-group releases: the group's packages, whose notes and assets the release carries. */
    members?: Package[];
    /** `'publish'` to create, `'up-to-date'` when GitHub already has a release for the tag,
     *  `'skip'` when it is left out on purpose, `'error'` when it cannot go ahead. */
    status: 'publish' | 'skip' | 'up-to-date' | 'error';
    /** The tag this release belongs to - the repository release tag on a calendar version, the
     *  single shared version's tag otherwise. */
    tag?: string;
    /** `owner/repo` this release lands in - unset only when it couldn't be resolved (an `'error'`). */
    repository?: string;
    /** Why the entry has its status, in words. Set for every status the service produces. */
    reason?: string;
  }
}

declare module '../core/classes/service.js' {
  interface ServiceMap {
    /** The {@link GithubReleaseService}. */
    githubRelease: GithubReleaseService;
  }
}
