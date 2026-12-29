import fs from 'node:fs';
import path from 'node:path';
import type { Package } from '../core/classes/package.js';
import type { Repository } from '../core/classes/repository.js';
import { Service } from '../core/classes/service.js';
import { bundledPackages } from '../utils/bundled-packages.js';
import { type CommitInfo, GitHelper } from '../utils/git.js';
import { filterPackages, type PackageFilterOptions } from '../utils/package-filter.js';
import { groupKeyOf } from '../utils/version-group.js';
import { ChangeHashService } from './change-hash.service.js';
import { ConventionalCommitsService } from './conventional-commits.service.js';

/**
 * Generates changelog entries from commits and writes them into each package's changelog file.
 * Reach it with `app.getService('changelog')`.
 */
/* A service class - see `ListService` for the shape and `Service` for the three measured
 * consequences a namespace had. `repository` left the signature because the application carries
 * it. */
export class ChangelogService extends Service {
  /**
   * Same as `getEntries`, and additionally - for every returned entry -
   * prepends `entry.content` into that package's own changelog file (see `ChangelogService.Entry.filePath`).
   * Reporting what happened is the caller's job; the only output is the stale-marker warning below.
   *
   * - A missing file is created, with any missing directory, under a `# Changelog` heading. A new
   *   entry goes right below that heading, and a `---` line separates it from the older ones.
   * - Each written file carries one `<!-- rman:documented-up-to <sha> -->` marker below the
   *   heading: the last commit it documents. The next run starts after that commit.
   * - A file that does not exist yet is filled from the whole history. A file without a marker
   *   falls back to the usual detection. A marker naming a commit that is not in HEAD's history is
   *   ignored, with a warning on stderr.
   * - `options.rebuild` deletes every file this run has an entry for before writing, and ignores
   *   the markers: each file is rebuilt from the whole history. An explicit `options.from` still
   *   sets the start.
   *
   * @returns The entries written, oldest first per file.
   * @throws Error for the same reasons as `getEntries`.
   *
   * @example
   * ```ts
   * const entries = await app.getService('changelog').generateToFile({ scope: '@my/pkg', fromRoot: true });
   * for (const entry of entries) console.log(`${entry.label}: ${entry.file}`);
   * ```
   */
  /* Still pure with respect to console output: writing a file is a real, callable-for-its-own-
   * sake side effect (a "save this" request), not presentation, so it stays here rather than in
   * the CLI command - printing what happened is the command's job. */
  async generateToFile(options: ChangelogService.Options = {}): Promise<ChangelogService.Entry[]> {
    const entries = await this.getEntries({ ...options, write: true });
    /**
     * **`rebuild` empties each file before anything is prepended, once.** Without it the
     * regenerated history lands *on top of* the history already in the file - every release
     * written twice, which is the one outcome a rebuild must not produce.
     *
     * Only files this run actually produced an entry for: a file the run has nothing to say about
     * is left alone rather than deleted, since emptying it would lose what is there and put
     * nothing back.
     */
    if (options.rebuild) {
      for (const file of new Set(entries.map(e => e.file))) fs.rmSync(file, { force: true });
    }
    /**
     * **Where each file is documented up to, recorded in the file itself.** Read back by
     * `resolveBoundary` on the next run, which is what makes a second `--write` append the commits
     * since this one rather than re-emitting everything since the last tag.
     *
     * **Each entry's own last commit, not HEAD** - and that distinction is not bookkeeping.
     * Measured with HEAD: under `changelog.unreleased: false` the run wrote the released history
     * and then marked the file as documented up to HEAD, so the commits it had deliberately *not*
     * written fell behind the boundary. The release that followed found nothing after the marker
     * and produced no entry at all - the work silently gone from the changelog for good.
     *
     * Entries are ordered oldest first and each prepend rewrites the one marker, so the last write
     * for a file leaves the newest documented commit behind it.
     */
    for (const entry of entries) {
      prependToChangelogFile(entry.file, entry.content, entry.documentedUpTo);
    }
    return entries;
  }

  /**
   * Computes a changelog entry per package (root included) from real commits only - either
   * everything since a given `--from <hash>` (applied the same way to every package), or, by
   * default, auto-detected per package instead (see `ChangeHashService.detect`). Pure: returns the
   * entries, never prints or touches `CHANGELOG.md` - see `generateToFile` for that.
   *
   * A commit is attributed to every package its files fall under (root included, for anything
   * outside every package) - unless it's broad enough to count as a repo-wide change (see
   * `BROAD_COMMIT_THRESHOLD`/`ownersOf`), in which case it goes to root alone instead of being
   * repeated verbatim across most of the repository. Subject lines are grouped ✨ Features/🐛 Bug
   * Fixes/💬 General Changes on a best-effort Conventional Commits read; anything that doesn't parse
   * just lands in General Changes as-is, so a repo that doesn't follow that convention still gets a
   * usable list. `.rmanrc changelog.ignoreTypes` (cascaded, e.g. `[chore, dev]`) drops commits of
   * those types entirely instead - see `ignoreTypesConfig`. A release marker - a bare version-bump
   * commit (`"6.0.1"`), or any of the messages `version` itself writes - is always dropped
   * outright, regardless of `ignoreTypes`; see `isReleaseCommit`.
   *
   * By default (or with `--from auto` explicitly), the boundary is auto-detected per package
   * instead of one shared one - see `ChangeHashService.detect`. A package that can't be resolved this way
   * (unpublished, no network, no matching tag) has never been released at all, so its whole
   * history counts as unreleased - the same view `version` takes, so a first-ever release still
   * produces a real changelog.
   *
   * Formatting comes from `.rmanrc changelog.template` - a *path* to a template file (not the
   * template text itself). The default is
   * `## {{title}} ({{date}})\n\n{{commits}}`. Placeholders:
   *
   * - `{{title}}` - the entry's heading: the release tag that closes it. For the untagged segment
   *   it is the tag `options.version` will get, or `Unreleased — <label>` without `options.version`.
   *   Under `groupBy: 'group'` with a `{name}` tag pattern, a group of several packages is headed
   *   `<label> <version>` instead of one member's tag;
   * - `{{date}}` - `YYYY-MM-DD`: the tagged commit's committer date, or today (UTC) for the untagged
   *   segment;
   * - `{{commits}}` - the full grouped block, every section with its heading;
   * - `{{features}}` / `{{fixes}}` / `{{other}}` - the bullet lists alone, for a template with its
   *   own headings;
   * - `{{package}}` / `{{version}}` / `{{tag}}` - still bound, for a template that assembles its
   *   own heading. `{{package}}` for the repository root is `"<repo dir name> repository"`.
   *   `{{version}}` is the version of the release tag that closes the entry (see
   *   `.rmanrc changelog.tagPattern`); for the untagged segment it is `options.version`, or the
   *   manifest's version without it.
   *
   * Run from inside a single package's own directory, it only covers that package unless
   * `options.fromRoot` says otherwise (see `Repository.currentPackage`).
   *
   * More rules a caller may meet:
   *
   * - A commit counts as repo-wide when it touches at least 3 packages and more than half of all
   *   packages. It then goes to the root's entry only.
   * - A package that moved keeps its older commits: the move is followed through the manifest's
   *   renames (`git log --follow`).
   * - A release tag inside the range ends a release, so one package can get several entries,
   *   oldest first. `generateToFile` prepends them in that order, so the file reads newest first.
   * - A package with `.rmanrc "publish.skip"` is left out unless `options.includeSkipped` is set.
   *
   * @throws Error when `changelog.template` names a file that does not exist.
   * @throws Error when `changelog.startingAt` is not a version, release tag, date or commit.
   * @throws Error when `changelog.scopes` or `changelog.groupFiles` is malformed, names a group or
   * package that does not exist, points outside the repository, or makes two groups share a file.
   * @throws Error when `options.from` is not a commit git can list commits from.
   * @throws Error when `options.platform` names a platform no package belongs to.
   *
   * @example
   * ```ts
   * const entries = await app.getService('changelog').getEntries({ from: 'v1.2.0' });
   * console.log(entries.map(e => e.content).join('\n'));
   * ```
   */
  /* Packages that end up resolving to the same hash (an explicit one, or several packages sharing
   * one tag under fixed versioning) only have their commits fetched once, not once per package.
   *
   * `changelog.template` is a path rather than the template text itself, to keep `.rmanrc`
   * readable. */
  async getEntries(options: ChangelogService.Options = {}): Promise<ChangelogService.Entry[]> {
    const repository = this.repository;
    const cwdScope = options.fromRoot ? undefined : repository.currentPackage;
    const packages = repository.getPackages().filter(p => p !== repository.rootPackage);
    const targets = (cwdScope ? [cwdScope] : filterPackages([repository.rootPackage, ...packages], options)).filter(
      pkg => options.includeSkipped || !pkg.config.publish?.skip,
    );

    const git = new GitHelper({ cwd: repository.dirname });
    const commitMessage = repository.rootPackage.config?.version?.commitMessage;
    // dropped up front, not just while grouping - a package whose only commits are release markers
    // should get no entry at all, rather than a heading with nothing real underneath it.
    const dropVersionBumps = (commits: CommitInfo[]) =>
      commits.filter(c => !ConventionalCommitsService.isReleaseCommit(c.subject, commitMessage));

    // Several packages often resolve to the identical hash (an explicit --from <hash> applies to
    // all of them the same way; under fixed versioning, npm auto-detection usually does too) - so
    // the git fetch for a given hash is cached, run once no matter how many packages share it.
    const commitsByHash = new Map<string, Promise<CommitInfo[]>>();
    /** `label` only steers the progress report, and only for the target that *triggers* the fetch:
     *  several targets sharing a boundary share one fetch, so the commits are counted under
     *  whichever asked first. Reporting it per sharer would mean either several fetches or several
     *  rows counting the same work. */
    const listCommitsCached = (hash: string | undefined, label: string): Promise<CommitInfo[]> => {
      const key = hash ?? '';
      let promise = commitsByHash.get(key);
      if (!promise) {
        const onProgress = (done: number, total: number) => options.progress?.commits?.(label, done, total);
        // No boundary at all means nothing has ever been released, so everything so far is
        // unreleased - the same fallback `VersionService` makes. (Not "not yet pushed": that reads
        // as empty the moment a first release is pushed, and for a repo with no remote at all.)
        //
        /**
         * **Release markers are dropped per segment, not here.** A release tag sits on exactly the
         * commit this filter removes, so dropping first leaves `splitByRelease` matching tags
         * against shas that are no longer in the list - every cut silently missed, and the whole
         * range rendered as one release. Measured while writing it.
         */
        promise = hash ? git.listCommits({ hash, onProgress }) : git.listAllCommits({ onProgress });
        commitsByHash.set(key, promise);
      }
      return promise;
    };

    /**
     * **The unit is a changelog group, not a package** - see `partitionTargets`. Under the default
     * `groupBy: 'package'` every target is a group of one, so everything below reads exactly as it
     * did when this loop was written against packages.
     */
    const groups = partitionTargets(repository, targets, options);
    /** **Reported, never printed** - this service stays pure with respect to the console, which is
     *  not tidiness here: `version --changelog` calls it in the middle of its own output, and a
     *  panel painted from in here would land on top of that. */
    const progress = options.progress;
    progress?.start(groups.map(g => g.label));
    /** Every boundary resolves at once - `Promise.all` over the groups, and `GitHelper` spawns
     *  through `execFile`, so nothing below serializes them. Measured on `panates/sqb`: 18 targets,
     *  18 concurrent `git describe`, 1.2s wall against 1.8s of summed duration. Within one target
     *  the steps are a chain (tag → registry → file → merge-base) and cannot be. */
    const commitsByTarget = await Promise.all(
      groups.map(async group => {
        progress?.step(group.label, 'detect');
        const from = await resolveBoundary(git, group.home, group.file, options);
        /** **Reading the range happens here, not in the loop below**, which is what makes this the
         *  phase a panel has to name: the boundary is resolved and then every commit after it is
         *  fetched, still inside this `Promise.all`. The loop below is `splitByRelease`, the
         *  grouping and the template - all in memory. */
        progress?.step(group.label, 'commits');
        return listCommitsCached(from, group.label);
      }),
    );

    /** Where each package's directory was over time - so a commit made before a package moved is
     *  still its own. See `packageHomes`. */
    const homes = await this.packageHomes(git);
    /** `changelog.scopes`, resolved to packages once - see `commitOwners`. */
    const scopes = this.scopeOwners();

    const entries: ChangelogService.Entry[] = [];
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      /** Every per-package question - the boundary, the tag pattern, the titles, the template -
       *  is asked of one member, because a group is by definition the packages that release
       *  together and therefore answer these the same way. */
      const pkg = group.home;
      const label = group.label;
      /** Cutting the range into releases, grouping the subjects and rendering - no git left, so
       *  this is the fast phase however long the list is. */
      progress?.step(label, 'render');
      const entriesBefore = entries.length;

      /**
       * **One entry per release in the range, not one entry per package.** The range is whatever
       * the boundary opened up, and a release tag inside it ends a release: a changelog that does
       * not cut there is not a changelog, it is a commit list. Measured on a real repository - a
       * first `--write` with no changelog file reaches back through twelve tags, and every commit
       * in all of them landed under a single `v2.1.6` heading.
       *
       * Ordinary runs are unaffected by construction: the boundary is the last release, so no tag
       * falls inside the range and there is exactly one segment - which is what
       * `version --changelog` and `github-release` see too, since both pass an explicit boundary.
       */
      const dirsAt = homesAt(homes, commitsByTarget[i]);
      /** A member's commits include those of the unversioned packages it carries - the same rule
       *  `version` bumps by (`bundledPackages`), or a release would be cut for a change its notes
       *  never mention. */
      const owns = new Set([...group.members].flatMap(m => [m, ...bundledPackages(m)]));
      const floor = await resolveStartingPoint(git, pkg, options);
      const floorIndex = floor?.sha ? commitsByTarget[i].findIndex(c => c.sha === floor.sha) : -1;
      const withUnreleased = resolveUnreleased(pkg, options);
      const titles = resolveTitles(pkg);
      const order = resolveOrder(pkg, titles);
      for (const segment of await splitByRelease(git, pkg, commitsByTarget[i])) {
        if (!segment.tag && !withUnreleased) continue;
        if (await isBelowStartingPoint(git, pkg, segment, floor, floorIndex)) continue;
        /** A commit belongs to a group when it belongs to **any** of its members - one line for a
         *  commit touching two of them, which is the whole reason a group shares a file. */
        const ignoredTypes = ignoreTypesConfig(pkg);
        const ownCommits = dropVersionBumps(segment.commits).filter(
          c =>
            !options.omitCommits?.has(c.sha) &&
            !hasIgnoredType(c, ignoredTypes) &&
            [...this.commitOwners(c, dirsAt(c), scopes)].some(owner => owns.has(owner)),
        );
        // every commit could have been dropped by ignoreTypes - skip this package's entry entirely
        // rather than rendering a heading with nothing real underneath it.
        if (!ownCommits.length) continue;
        const sections = groupCommits(ownCommits, titles, order, withCommitHash(pkg, options));

        const { version, content } = await renderEntry(
          repository,
          pkg,
          label,
          sections,
          titles,
          git,
          options.version,
          segment.tag,
          group.grouped,
        );
        entries.push({
          package: group.filePkg,
          label,
          version,
          /** The last commit this entry covers - what the file's marker records. For a tagged
           *  segment that is the release commit itself, so everything up to and including the
           *  release is documented and nothing after it is claimed. */
          documentedUpTo: segment.commits[segment.commits.length - 1]!.sha,
          commits: ownCommits.map(c => c.sha),
          sections,
          ...legacyBuckets(sections, titles),
          content,
          file: group.file,
          filePath: path.relative(group.filePkg.dirname, group.file),
        });
      }
      /** `false` where the range held nothing this target owns, or `ignoreTypes` emptied it - an
       *  answer, not a failure, which is why it is a flag rather than a status. */
      progress?.done(label, entries.length > entriesBefore);
    }
    return entries;
  }

  /**
   * The packages whose changelogs a commit belongs to. A commit whose Conventional Commits scope is
   * listed in `changelog.scopes` belongs to the packages that scope names. Any other commit belongs
   * to the packages its files fall under, and files outside every package count for the root.
   */
  /* **The scope wins outright, files and all.** The case it exists for is postgrejs: a Cargo
   * workspace in a version group of its own beside the npm driver, with the root in the driver's
   * group. A `ci(gateway): ...` commit touches only `.github/workflows/`, a root file, so by files
   * it is the driver's. Measured there since v3.17.1: 67 commits scoped `(gateway)`, 13 touching
   * only root files and 46 touching `gateway/` plus root files - 59 in the driver's notes. A rule
   * that only stopped root files from counting when a package was also touched would still leave
   * the 13.
   *
   * **Notes only.** `VersionPlanService` bumps a non-root package from commits under its own
   * directory, so a root file never bumps it and a scope has nothing to correct there. */
  protected commitOwners(
    commit: CommitInfo,
    dirOf: (pkg: Package) => string,
    scopes: ReadonlyMap<string, ReadonlySet<Package>>,
  ): ReadonlySet<Package> {
    if (scopes.size) {
      const scope = ConventionalCommitsService.parseSubject(commit.subject)?.scope;
      const owners = scope === undefined ? undefined : scopes.get(scope);
      if (owners) return owners;
    }
    return ownersOf(this.repository, commit, dirOf);
  }

  /**
   * `.rmanrc changelog.scopes`, read off the repository root and resolved: each scope to the
   * packages its value names. A value is a named group (`.rmanrc group`), a package name, or both
   * at once, in which case the scope covers all of them. Empty when the key is not set.
   *
   * @throws if the value is not a map of strings, or a value names no group and no package.
   */
  /* **The root's for the reason `groupBy` is the root's**: a commit has one scope, so which
   * changelog it belongs to has one answer for the whole repository. Cascaded per package, two
   * packages could each claim it.
   *
   * **A value naming nothing is refused, not ignored.** rman drops an unknown config key without a
   * word, and a typo here would put every commit of that scope back on the file rule with nothing
   * saying so - the very notes the key was added to fix. */
  protected scopeOwners(): Map<string, Set<Package>> {
    const repository = this.repository;
    const declared = repository.rootPackage.config?.changelog?.scopes;
    const owners = new Map<string, Set<Package>>();
    if (declared === undefined || declared === null) return owners;
    if (typeof declared !== 'object' || Array.isArray(declared)) {
      throw new Error(
        `.rmanrc "changelog.scopes" must map a commit scope to a group or package name, e.g. { gateway: "gateway" }.`,
      );
    }
    const all = [repository.rootPackage, ...repository.packages];
    for (const [scope, target] of Object.entries(declared as Record<string, unknown>)) {
      if (typeof target !== 'string' || !target) {
        throw new Error(`.rmanrc "changelog.scopes.${scope}" must be a group or package name.`);
      }
      const named = `named:${target}`;
      const matched = all.filter(pkg => pkg.name === target || groupKeyOf(pkg) === named);
      if (!matched.length) {
        const groups = [...new Set(all.map(groupKeyOf))].map(namedGroupOf).filter((g): g is string => !!g);
        throw new Error(
          `.rmanrc "changelog.scopes.${scope}" names "${target}", which is neither a group nor a package. ` +
            (groups.length ? `Named groups here: ${groups.join(', ')}.` : 'This repository has no named groups.'),
        );
      }
      owners.set(scope, new Set(matched));
    }
    return owners;
  }

  /**
   * Where each member package's directory was over time, newest first - `since` is the commit that
   * moved it there, absent for the oldest. A package that never moved has one entry, its own
   * directory. Read from the moves of the package's manifest (`GitHelper.moveHistory`).
   */
  /* **Why a commit cannot simply be matched against today's directories**: measured on
   * `panates/syncbridge`, whose last commit moved every package under `packages/<scope>/`. Every
   * earlier commit touched the old paths, which no package sits at any more, so all of them were
   * attributed to the root - `changelog --write` under `groupBy: package` wrote one root file and
   * nothing for any package, while git still held 259 commits of hl7's and 283 of iomt's.
   *
   * **The manifest, not the files**: one file per package says where its directory was, so this is
   * one `git log --follow` per package, run at once - 40ms each there, 120ms on `panates/sqb`. A
   * single-package repository has nothing to follow: its package is the root, which does not move. */
  protected async packageHomes(git: GitHelper): Promise<PackageHomes> {
    const homes: PackageHomes = new Map();
    const packages = this.repository.monorepo ? this.repository.packages : [];
    await Promise.all(
      packages.map(async pkg => {
        if (!pkg.manifestFileName) return;
        const moves = await git.moveHistory(pkg.manifestFileName);
        const periods: Home[] = [{ dir: pkg.dirname, since: moves[0]?.sha }];
        moves.forEach((move, k) => periods.push({ dir: path.dirname(move.from), since: moves[k + 1]?.sha }));
        homes.set(pkg, periods);
      }),
    );
    return homes;
  }
}

/**
 * What one changelog file is about - `.rmanrc changelog.groupBy`, `'package'` when nothing says.
 *
 * **Read off the repository root and nowhere else.** It decides a *layout*, so there is one answer
 * for the whole repository, exactly as `run`'s `concurrency` is the root's because there is one
 * scheduler. Cascaded per package it would mean two packages of one group disagreeing about which
 * file they share, which has no answer.
 *
 * `VersionService` asks too, so that `version --changelog` makes one call per file rather than one
 * per package - the same entry prepended once per member otherwise.
 */
export function changelogGroupBy(repository: Repository, options: ChangelogService.Options = {}): 'package' | 'group' {
  const declared = options.groupBy ?? repository.rootPackage.config?.changelog?.groupBy;
  return declared === 'group' ? 'group' : 'package';
}

interface Section {
  title: string;
  lines: string[];
}

/** `.rmanrc changelog.ignoreTypes` (cascaded, per-package overridable) - Conventional Commits
 *  `type`s to drop entirely (e.g. `[chore, dev]`), not just fold into "General Changes". Only
 *  applies to commits that actually parse as `type: ...` - a non-conventional message always
 *  still lands in General Changes, since it has no `type` to match against. */
function ignoreTypesConfig(pkg: Package): Set<string> {
  const v = pkg.config?.changelog?.ignoreTypes;
  return new Set(Array.isArray(v) ? v.map(t => String(t).toLowerCase()) : []);
}

/** Whether `commit` parses as a Conventional Commit of one of `ignored`'s types. */
function hasIgnoredType(commit: CommitInfo, ignored: Set<string>): boolean {
  const parsed = ConventionalCommitsService.parseSubject(commit.subject);
  return !!parsed && ignored.has(parsed.type);
}

/**
 * **The headings, and the order they come out in** - `.rmanrc changelog.titles`, merged **per key**
 * over the defaults rather than replacing them.
 *
 * Merging is the `vars` rule rather than a new exception, and it is what the shape of the key asks
 * for: naming `dev` adds a section, and should not silently cost a repository its `feat` and `fix`.
 * Renaming `feat` leaves it where it was, so the running order survives a rename. The cost, stated:
 * a default section cannot be *removed* by leaving it out - `changelog.ignoreTypes` is the key that
 * drops a type entirely.
 *
 * `'*'` is the heading for every type nobody named, and is always last however it was declared -
 * a catch-all in the middle of the order would silently swallow the sections after it.
 */
function resolveTitles(pkg: Package): Map<string, string> {
  const titles = new Map(DEFAULT_TITLES);
  const cfg = pkg.config?.changelog?.titles;
  if (cfg && typeof cfg === 'object') {
    for (const [type, title] of Object.entries(cfg)) {
      if (typeof title === 'string' && title) titles.set(type.toLowerCase(), title);
    }
  }
  return titles;
}

/**
 * One list of lines per heading, in the heading order, empty ones dropped.
 *
 * **The type prefix is stripped for every section, not just two.** It used to be `push(line)` for
 * `feat`/`fix` and `push(subject)` for everything else, so Features read `- the first feature`
 * while General Changes read `- chore: write changelog` - the heading naming the type and the
 * bullet repeating it. With every type able to have a heading of its own that asymmetry has no
 * defence left. A subject that is not Conventional Commits at all has no prefix to strip and is
 * kept whole.
 */
/* **A message repeated inside one section is written once.** Real histories hold runs of identical
 * subjects - measured on `panates/postgrejs`, whose v2.22.1 entry read `Updated config` five times
 * under one heading - and the repetition states nothing the first line did not. Deduplicated **per
 * section**, not per entry: `feat: x` and `fix: x` are different claims that land under different
 * headings, and collapsing those would lose a fact rather than a repetition.
 *
 * **Keyed on the message, before the sha is appended**, which is the whole subtlety: with the sha on
 * the line every duplicate is textually unique and the check would never fire. So the survivor keeps
 * the *first* commit's sha - and since `listCommits` returns oldest-first, that is the earliest of
 * the run. The others are dropped entirely, which is the point rather than a cost: the entry says
 * what changed, and `git log` says how many times it was committed.
 *
 * **The sha is written plain, never as a Markdown link.** GitHub autolinks an abbreviated sha
 * wherever it renders Markdown inside the repository, so `(a1b2c3d)` is already a link on the page
 * and still readable in a terminal; a hand-built URL would need to know the forge, which nothing
 * here does. Seven characters because that is what `git log --abbrev-commit` and GitHub both show.
 */
function groupCommits(
  commits: CommitInfo[],
  titles: Map<string, string>,
  order: string[],
  commitHash: boolean,
): Section[] {
  const CATCH_ALL = '*';
  const byTitle = new Map<string, string[]>();
  const seenByTitle = new Map<string, Set<string>>();
  const titleFor = (type: string) => titles.get(type) ?? titles.get(CATCH_ALL) ?? DEFAULT_TITLES.get(CATCH_ALL)!;
  const push = (title: string, message: string, sha: string) => {
    let seen = seenByTitle.get(title);
    if (!seen) seenByTitle.set(title, (seen = new Set()));
    if (seen.has(message)) return;
    seen.add(message);
    const line = commitHash ? `${message} (${sha.slice(0, SHORT_SHA_LENGTH)})` : message;
    const lines = byTitle.get(title);
    if (lines) lines.push(line);
    else byTitle.set(title, [line]);
  };

  for (const { subject, sha } of commits) {
    const parsed = ConventionalCommitsService.parseSubject(subject);
    if (!parsed) {
      push(titleFor(CATCH_ALL), subject, sha);
      continue;
    }
    const { type, scope, description } = parsed;
    push(titleFor(type), scope ? `**${scope}:** ${description}` : description, sha);
  }

  /**
   * Only a type with a heading of its own takes a position. A type nobody named resolves to the
   * catch-all, so ordering by it would drag the catch-all to wherever that type was listed -
   * measured: `sortTitles: ['docs', 'fix', 'feat']` with no `docs` heading put "General Changes"
   * first and swallowed the sections after it.
   */
  const ordered = [...new Set(order.filter(t => t !== CATCH_ALL && titles.has(t)).map(titleFor))];
  ordered.push(titleFor(CATCH_ALL));
  const sections: Section[] = [];
  for (const title of ordered) {
    const lines = byTitle.get(title);
    if (lines?.length) sections.push({ title, lines });
    byTitle.delete(title);
  }
  /** A heading a repository named for a type nobody used is not rendered; one it named that the
   *  ordering above somehow missed still is, rather than being dropped on the floor. */
  for (const [title, lines] of byTitle) if (lines.length) sections.push({ title, lines });
  return sections;
}

/**
 * **The order the sections come out in** - `.rmanrc changelog.sortTitles`, a list of commit types.
 *
 * Separate from `titles` because they are separate decisions. Order used to fall out of the order
 * `titles` was written in, which quietly meant a repository renaming `feat` was also re-deciding
 * where it sits; a key that patches wording should not move things.
 *
 * Types it leaves out keep their place **after** the listed ones, in the order `titles` knows them
 * (the defaults first, then anything the repository added) - it is a sort, not a filter, and
 * `ignoreTypes` is what drops a type. `'*'` is appended by `groupCommits` whatever this says.
 */
function resolveOrder(pkg: Package, titles: Map<string, string>): string[] {
  const cfg = pkg.config?.changelog?.sortTitles;
  const listed = Array.isArray(cfg) ? cfg.map(t => String(t).toLowerCase()) : [];
  return [...new Set([...listed, ...titles.keys()])];
}

/**
 * `features`/`fixes`/`other` derived back out of the sections, for `{{features}}`/`{{fixes}}`/
 * `{{other}}` and for `Entry`'s own three fields.
 *
 * Both were the public surface before headings were configurable, so they keep meaning what they
 * meant: whatever `feat` and `fix` are listed under, and everything else together. A repository
 * that renames those headings still gets them here; one that adds `dev` finds it in `other`, which
 * is the only honest place for it in a shape that has three slots.
 */
function legacyBuckets(sections: Section[], titles: Map<string, string>) {
  const of = (type: string) => sections.find(s => s.title === titles.get(type))?.lines ?? [];
  const features = of('feat');
  const fixes = of('fix');
  const other = sections.filter(s => s.lines !== features && s.lines !== fixes).flatMap(s => s.lines);
  return { features, fixes, other };
}

/** `feat`/`fix`/everything else, which is what rman shipped before `changelog.titles` existed and
 *  so is what a repository that sets nothing still gets, wording and order alike. */
/**
 * The heading each commit type is listed under, and - because `resolveOrder` falls back to
 * `titles.keys()` - the order the sections come out in. `.rmanrc changelog.titles` is merged over
 * this **per key**, so a repository renaming one keeps the rest and keeps its position.
 */
/* **Three entries was too few, and the measurement is what says so.** `feat`, `fix` and a catch-all
 * were all rman named, so every other type fell into one heap: counted across four of this
 * organization's repositories (rman, postgrejs, panates-javascript, syncbridge-public), that heap
 * held 194 `chore`, 86 `docs`, 68 `refactor`, 29 `test`, 27 `ci` and 24 `perf` - more commits than
 * the two named types put together, under a heading that says only "not one of the two".
 *
 * The set is Conventional Commits' own standard types and stops there. `dev` (32 across the same
 * four) and `bench` (9) are this organization's inventions, and a repository names those in its own
 * `changelog.titles` - or a shared preset does it once for all of them. rman shipping a heading for
 * a type no convention defines would be guessing on everyone else's behalf.
 *
 * **These add sections; they do not hide anything.** `ignoreTypes` is what drops a type, and it
 * stays the only thing that does - which is the one place this parts from conventional-changelog,
 * whose default preset silently hides `chore`, `ci`, `build`, `style` and `test`. A changelog that
 * quietly omits a third of the history is the failure mode worth avoiding; a reader who does not
 * want those sections can say so in one key.
 *
 * Order: Features, Bug Fixes, Performance and Reverts first, as conventional-changelog has them -
 * the four a reader is looking for - then the rest, then the catch-all, which `groupCommits` pins
 * last whatever anyone writes.
 *
 * **Every emoji here is checked for U+FE0F and none carries it.** A variation selector survives
 * github-slugger, so `### ♻️ Refactoring` gets an anchor nobody types by hand and every link to it
 * silently lands at the top of the page - the trap already recorded for `⬆️`. That is why refactor
 * is `🔧` (U+1F527, free now that the catch-all is `💬`) rather than `♻️`, and ci is `🤖` rather
 * than `⚙️`.
 *
 * "General Changes", not "Other Changes", for the catch-all: even with eleven named types it holds
 * whatever convention a repository invented for itself, and "Other" reads as the leftovers after
 * the interesting part. */
const DEFAULT_TITLES = new Map([
  ['feat', '✨ Features'],
  ['fix', '🐛 Bug Fixes'],
  ['perf', '⚡ Performance and Optimizations'],
  ['revert', '⏪ Reverts'],
  ['refactor', '🔧 Refactoring'],
  ['docs', '📚 Documentation'],
  ['test', '🧪 Tests'],
  ['build', '📦 Build System'],
  ['ci', '🤖 Continuous Integration'],
  ['chore', '🧹 Chores'],
  ['style', '🎨 Code Style'],
  ['*', '💬 General Changes'],
]);

/** What `git log --abbrev-commit` prints and what GitHub autolinks. */
const SHORT_SHA_LENGTH = 7;

function bulletList(lines: string[]): string {
  return lines.map(l => `- ${l}`).join('\n');
}

function renderCommitsBlock(sections: Section[]): string {
  return sections.map(s => `### ${s.title}\n\n${bulletList(s.lines)}`).join('\n\n');
}

/**
 * **`{{title}}`, not `{{package}} {{version}}`** - an entry that a release tag closes is headed by
 * that tag, because the tag is what it describes.
 *
 * The old heading was assembled out of two things that do not always belong together, and the
 * repository root is where that showed: `## panates-javascript repository 2.1.6 (2026-04-30)`
 * states a version the repository does not have - its root package was `panates-style` at `0.0.5`,
 * and `2.1.6` was read off the `v2.1.6` tag. It also reads as one package's notes when the tag
 * covers the whole repository.
 *
 * `{{package}}`, `{{version}}` and `{{tag}}` are all still bound, so a repository that wants the
 * old shape - or the package's name kept beside the tag - writes its own `changelog.template`.
 */
const DEFAULT_TEMPLATE = '## {{title}} ({{date}})\n\n{{commits}}\n';

/** `.rmanrc changelog.template` is a *path* to a template file (resolved relative to the
 *  repository root, regardless of which level's `.rmanrc` declared it), not the template text
 *  itself - keeping multi-line Markdown out of `.rmanrc` so it stays readable. Falls back to a
 *  small built-in template when unset. */
function resolveTemplate(repository: Repository, pkg: Package): string {
  const templatePath = pkg.config?.changelog?.template;
  if (typeof templatePath !== 'string' || !templatePath) return DEFAULT_TEMPLATE;
  const abs = path.resolve(repository.dirname, templatePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`changelog.template not found for "${pkg.name}": "${templatePath}" (resolved to "${abs}")`);
  }
  return fs.readFileSync(abs, 'utf-8');
}

function render(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key] ?? '');
}

const DEFAULT_CHANGELOG_FILE = 'CHANGELOG.md';

/** Where `write` prepends this package's entry, relative to its own directory. An explicit
 *  `optionsFilePath` (`Changelog.Options.filePath`, CLI `--file-path`) applies the same way to
 *  every package and wins over `.rmanrc changelog.filePath` (cascaded, per-package overridable),
 *  which in turn wins over the default `'CHANGELOG.md'`. */
/**
 * Whether the commits that are not released yet get an entry of their own -
 * `.rmanrc changelog.unreleased`, or the flag, **defaulting to `true`**.
 *
 * `auto-changelog` defaults the equivalent off, and the opposite default here is not an oversight:
 * that tool documents a finished history, while `rman changelog` exists to answer what is *not*
 * released yet, down to the message it prints when there is none. Off by default would make the
 * common case need a flag.
 *
 * **A named release is never dropped by it.** `options.version` means the caller is describing the
 * release it is about to cut - `version --changelog` writes that entry before it commits and tags,
 * so the segment is only "unreleased" for the few seconds until it is. Without this, a repository
 * setting `unreleased: false` would find its releases silently documenting nothing.
 */
function resolveUnreleased(pkg: Package, options: ChangelogService.Options): boolean {
  if (options.version) return true;
  const cfg = pkg.config?.changelog?.unreleased;
  return options.unreleased ?? (typeof cfg === 'boolean' ? cfg : true);
}

/** Whether each line carries its commit's short sha - `.rmanrc changelog.commitHash`, or the flag,
 *  which wins as everywhere. Defaults to `true`; `--no-commit-hash` is what turns it off. */
function withCommitHash(pkg: Package, options: ChangelogService.Options): boolean {
  const cfg = pkg.config?.changelog?.commitHash;
  return options.commitHash ?? (typeof cfg === 'boolean' ? cfg : true);
}

/**
 * **Where this package's changelog begins** - `.rmanrc changelog.startingAt`, or the CLI flag,
 * which wins as everywhere.
 *
 * The need is a package whose early development is noise: a first `--write` reaches back through
 * every release there has ever been, and for something that has shipped for years most of that is
 * not what a changelog is for. `auto-changelog` spells this as two options, `--starting-version`
 * and `--starting-date`; one key taking whichever form the answer has reads better, and admits a
 * third that neither covers - a commit, for a package whose history does not begin at a tag.
 *
 * **Three forms, decided in this order**, because the shapes overlap and a rule nobody can see is
 * a trap:
 *
 * 1. `YYYY-MM-DD` - a date. Checked first because that shape is unambiguous.
 * 2. a **version or release tag** - `2.0.0`, `v2.0.0`, `@scope/pkg@2.0.0` all resolve to a version,
 *    so a repository does not have to know which spelling this key wants.
 * 3. a **commit** anything else git can resolve.
 *
 * A string that is none of the three is a configuration mistake and says so, naming all three. The
 * one genuine collision is a tag whose name is also hex (`deadbee`): the tag wins, because a
 * repository that named a tag that has said what it means.
 *
 * **Not `--from`.** That is this run's boundary, applies identically to every package and overrides
 * detection; this is a lasting fact about one package, cascaded like any other config key, and
 * still holds on the run after next. They read alike for a commit and are not the same thing.
 */
async function resolveStartingPoint(
  git: GitHelper,
  pkg: Package,
  options: ChangelogService.Options,
): Promise<StartingPoint | undefined> {
  const cfg = pkg.config?.changelog?.startingAt;
  const value = options.startingAt ?? (typeof cfg === 'string' ? cfg : '');
  if (!value) return undefined;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return { date: value };

  if (pkg.versionScheme.isValid(value)) return { version: value };
  const asTagVersion = ChangeHashService.extractVersion(
    value,
    ChangeHashService.tagPattern(pkg).replace('{name}', pkg.name),
  );
  if (pkg.versionScheme.isValid(asTagVersion)) return { version: asTagVersion };

  const sha = await git.resolveCommit(value);
  if (sha) return { sha };

  throw new Error(
    `Invalid "changelog.startingAt" for "${pkg.name}": "${value}" is not a ${pkg.versionScheme.name} ` +
      'version or release tag, a YYYY-MM-DD date, or a commit in this repository',
  );
}

interface StartingPoint {
  version?: string;
  date?: string;
  sha?: string;
}

/**
 * Whether this segment's release falls below the floor, and so is left out.
 *
 * **Only a tagged segment can**, and that is the rule rather than an edge case: the unreleased
 * segment is happening now, so no past floor is above it, and dropping it would hide the very
 * commits the run was asked about.
 *
 * All three forms are **inclusive**, matching `auto-changelog`: naming 2.0.0 keeps 2.0.0, and
 * naming a commit keeps the release that commit belongs to.
 */
async function isBelowStartingPoint(
  git: GitHelper,
  pkg: Package,
  segment: { tag?: string; endIndex: number },
  floor: StartingPoint | undefined,
  floorIndex: number,
): Promise<boolean> {
  if (!floor || !segment.tag) return false;

  if (floor.version) {
    const expanded = ChangeHashService.tagPattern(pkg).replace('{name}', pkg.name);
    const version = ChangeHashService.extractVersion(segment.tag, expanded);
    /** A tag carrying no version the scheme can read is kept - a floor is for leaving out history,
     *  never for losing what it cannot classify. */
    if (pkg.versionScheme.isValid(version) && pkg.versionScheme.compare(version, floor.version) < 0) return true;
  }
  if (floor.date) {
    const date = await git.commitDate(segment.tag);
    if (date && date < floor.date) return true;
  }
  /** The commit's own place in the range decides, so no second git call: a release that ended
   *  before the floor commit is below it. `-1` means the floor is not in this range at all -
   *  older than everything here, so nothing is below it. */
  if (floor.sha && floorIndex >= 0 && segment.endIndex < floorIndex) return true;
  return false;
}

function resolveFilePath(pkg: Package, optionsFilePath?: string): string {
  if (optionsFilePath) return optionsFilePath;
  const cfg = pkg.config?.changelog?.filePath;
  return typeof cfg === 'string' && cfg ? cfg : DEFAULT_CHANGELOG_FILE;
}

/** One changelog file's worth of packages - what `getEntries` iterates instead of packages. */
interface ChangelogGroup {
  /** The member whose config, tags, template and boundary answer every per-package question. The
   *  root when it is in the group, since that is the level a group-wide file is configured at. */
  home: Package;
  /** Whose directory holds the file, which is not always `home`: a named group's members are all
   *  below the root while its file sits at the root. */
  filePkg: Package;
  /** Absolute. */
  file: string;
  label: string;
  members: Set<Package>;
  /** Several packages share this file, so nothing written into it may name just one of them - see
   *  `resolveHeading`. */
  grouped: boolean;
}

/**
 * The targets cut into the files they will be written to.
 *
 * **One rule, not two.** A changelog belongs to the set of packages that version and release
 * together - `.rmanrc group`, the same key `version` batches its plan by - and `group: false`
 * already makes a package a group of itself. So a solo group's file is its package's own, and
 * anything wider goes to the repository root, where it is the one file describing that release.
 *
 * Under the default `groupBy: 'package'` every target is made a group of one, so this returns
 * exactly what the loop saw when it was written against packages. That is the whole of the
 * opt-out: no repository's layout changes until it asks.
 *
 * The default group is unsuffixed (`CHANGELOG.md`), since a repository releasing along one line has
 * nothing to distinguish it from; a named group takes its name (`CHANGELOG-core.md`). The name is
 * checked where it is read - see `groupKeyOf` - so nothing has to be escaped here.
 */
function partitionTargets(
  repository: Repository,
  targets: Package[],
  options: ChangelogService.Options,
): ChangelogGroup[] {
  const grouping = changelogGroupBy(repository, options);
  const groupFiles = grouping === 'group' ? readGroupFiles(repository, options) : {};
  /** Checked against the **whole** repository, not against `targets`: a collision is a fact about
   *  the configuration, and a `--scope` that happens to leave one of the two groups out must not be
   *  what lets it through. */
  if (grouping === 'group') assertGroupFiles(repository, groupFiles, options);

  const repositoryLabel = `${path.basename(repository.dirname)} repository`;
  return [...groupTargets(targets, grouping)].map(([key, members]) => {
    /** `targets` starts at the root, so a group holding it has it first - which is what makes the
     *  root the `home` of the default group without a second rule saying so. */
    const home = members[0];
    const grouped = !key.startsWith('solo:');
    const named = namedGroupOf(key);
    return {
      home,
      filePkg: grouped ? repository.rootPackage : home,
      grouped,
      members: new Set(members),
      label: named ?? (home === repository.rootPackage ? repositoryLabel : home.name),
      file: groupFile(repository, key, home, groupFiles, options),
    };
  });
}

/** The packages cut into what each file is about - by `.rmanrc group` under `groupBy: 'group'`, one
 *  package each otherwise. Insertion order, so the first member of each group is the first of
 *  `packages` to belong to it. */
function groupTargets(packages: Package[], grouping: 'package' | 'group'): Map<string, Package[]> {
  const byKey = new Map<string, Package[]>();
  for (const pkg of packages) {
    const key = grouping === 'group' ? groupKeyOf(pkg) : `solo:${pkg.name}`;
    const members = byKey.get(key);
    if (members) members.push(pkg);
    else byKey.set(key, [pkg]);
  }
  return byKey;
}

/** `named:core` → `core`; `undefined` for the default group and for a package that is its own. */
function namedGroupOf(key: string): string | undefined {
  return key.startsWith('named:') ? key.slice('named:'.length) : undefined;
}

/**
 * Where one group's changelog is written, absolute.
 *
 * In order: a named group listed in `changelog.groupFiles` goes where it says, relative to the
 * repository root; any other named group takes the default file's name with its own suffixed
 * (`CHANGELOG-core.md`), at the root; the default group takes the root's `changelog.filePath`; and a
 * package that is a group of itself takes its own, in its own directory.
 *
 * **An explicit `--file-path` beats `groupFiles`**, as it already beats `changelog.filePath`: it
 * names this run's file, and a run asking for one shape of name should not find half its groups
 * somewhere a config put them. Named groups are still suffixed under it, so two cannot collide.
 */
function groupFile(
  repository: Repository,
  key: string,
  home: Package,
  groupFiles: Record<string, string>,
  options: ChangelogService.Options,
): string {
  if (key.startsWith('solo:')) return path.join(home.dirname, resolveFilePath(home, options.filePath));
  const named = namedGroupOf(key);
  const listed = named && !options.filePath ? groupFiles[named] : undefined;
  if (listed) return path.resolve(repository.dirname, listed);
  return path.join(repository.dirname, suffixFileName(resolveFilePath(home, options.filePath), named));
}

/**
 * `.rmanrc changelog.groupFiles`, off the repository root and nowhere else - a map from a named
 * group to the file its changelog is written to, relative to the repository root.
 *
 * **The root's for the reason `groupBy` is the root's**: which file a group shares is a layout, and
 * cascaded per package two members of one group could disagree about it, which has no answer.
 */
function readGroupFiles(repository: Repository, options: ChangelogService.Options): Record<string, string> {
  /** `--file-path` takes the whole decision - see `groupFile` - so the map is not even read. A
   *  mistake in it is still a mistake, but not one this run acts on. */
  if (options.filePath) return {};
  const declared = repository.rootPackage.config?.changelog?.groupFiles;
  if (declared === undefined || declared === null) return {};
  if (typeof declared !== 'object' || Array.isArray(declared)) {
    throw new Error(
      `.rmanrc "changelog.groupFiles" must map a group name to a file path, ` +
        `e.g. { core: "packages/core/CHANGELOG.md" }.`,
    );
  }
  for (const [group, file] of Object.entries(declared)) {
    if (typeof file !== 'string' || !file) {
      throw new Error(`.rmanrc "changelog.groupFiles.${group}" must be a file path, relative to the repository root.`);
    }
  }
  return declared as Record<string, string>;
}

/**
 * Refuses a `changelog.groupFiles` that would write somewhere wrong - before anything is written.
 *
 * Three ways, and each is silent otherwise:
 *
 * - **A key naming no group.** rman drops an unknown config key without a word, so a typo here would
 *   leave the group on the default rule and nothing would say so. Here the groups are known, so the
 *   key can be checked against them.
 * - **A path leaving the repository.** `version --changelog` commits the file with the release; a
 *   file outside the working tree is one it cannot add.
 * - **Two groups sharing one file**, including the default group and any package that is a group of
 *   itself. The `rman:documented-up-to` marker is one per file, so two groups writing into it would
 *   each read the other's marker as its own boundary - entries missing or written twice, with
 *   nothing failing. The default rule cannot produce a collision; an explicit map can, and an
 *   unlisted group's suffixed name can land on a listed one's path.
 */
function assertGroupFiles(
  repository: Repository,
  groupFiles: Record<string, string>,
  options: ChangelogService.Options,
): void {
  const all = groupTargets([repository.rootPackage, ...repository.packages], 'group');
  const named = [...all.keys()].map(namedGroupOf).filter((name): name is string => !!name);

  for (const [group, file] of Object.entries(groupFiles)) {
    if (!named.includes(group)) {
      throw new Error(
        `.rmanrc "changelog.groupFiles" names a group "${group}" that no package belongs to. ` +
          (named.length ? `Named groups here: ${named.join(', ')}.` : 'This repository has no named groups.'),
      );
    }
    const rel = path.relative(repository.dirname, path.resolve(repository.dirname, file));
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      throw new Error(
        `.rmanrc "changelog.groupFiles.${group}" points outside the repository (${file}). ` +
          `The file is committed with the release, so it has to be inside the working tree.`,
      );
    }
  }

  const owner = new Map<string, string>();
  for (const [key, members] of all) {
    const file = groupFile(repository, key, members[0], groupFiles, options);
    const label = namedGroupOf(key) ?? (key === 'default' ? 'the default group' : members[0].name);
    const other = owner.get(file);
    if (other) {
      throw new Error(
        `Two changelogs would be written to one file: ${other} and ${label} both resolve to ` +
          `${path.relative(repository.dirname, file)}.\n` +
          `  Each file carries one "documented up to" marker, so two groups sharing it would read each ` +
          `other's boundary. Give each its own path in .rmanrc "changelog.groupFiles".`,
      );
    }
    owner.set(file, label);
  }
}

/** `CHANGELOG.md` + `core` → `CHANGELOG-core.md`, keeping whatever directory and extension
 *  `changelog.filePath` chose (`docs/HISTORY.md` → `docs/HISTORY-core.md`). */
function suffixFileName(filePath: string, suffix: string | undefined): string {
  if (!suffix) return filePath;
  const ext = path.extname(filePath);
  return path.join(path.dirname(filePath), `${path.basename(filePath, ext)}-${suffix}${ext}`);
}

/**
 * This package's current version, from git tags rather than its (possibly stale - see the
 * `{{version}}` doc on `Changelog.getEntries`) package.json. Falls back to package.json's version
 * if no matching tag exists at all (never tagged, or a fresh package) - see `findLatestTag`.
 */
/**
 * The version an entry is headed with, **and the date that release actually happened**.
 *
 * The two used to come from different places: the version was read back from the package's latest
 * tag while the date was `new Date()`. So regenerating notes for an already-tagged release headed
 * them with that release's number and *today's* date - measured on a real repository,
 * `## @panates/eslint-config v2.1.6 (2026-09-25)` for a v2.1.6 tagged days earlier. Two halves of
 * one heading describing two different releases.
 *
 * Today's date is still right for the case it was written for: a caller that passes `version`
 * explicitly is describing a release that **does not exist yet** (`version --changelog` writes the
 * entry before it commits and tags), so there is no tag to read a date off and the clock is the
 * only answer. That is why this is decided here, beside the version, rather than at the template.
 */
async function resolveHeading(
  git: GitHelper,
  pkg: Package,
  label: string,
  versionOverride: string | undefined,
  segmentTag: string | undefined,
  grouped: boolean,
): Promise<{ version: string; date: string; title: string }> {
  const today = new Date().toISOString().slice(0, 10);
  const pattern = ChangeHashService.tagPattern(pkg);
  const expanded = pattern.replace('{name}', pkg.name);
  /**
   * **A group's heading may not be one member's tag.** Under a repo-wide pattern the tag is already
   * package-neutral (`v1.2.3`) and is the best heading there is. Under `{name}@*` it is
   * `pkg-a@1.2.3` - one member's name over a file describing the whole group, and a different
   * member's name each time the first one changes. There the group's own label carries it.
   */
  const ownTag = !grouped || !pattern.includes('{name}');
  const groupHeading = (version: string) => `${label} ${version}`;

  /** A segment that a release tag closes is headed by **that** release, whatever the newest one
   *  is - which is the whole point of splitting, and the reason an override cannot win here: a
   *  caller naming a version is naming the *unreleased* one, the segment with no tag. */
  if (segmentTag) {
    const version = ChangeHashService.extractVersion(segmentTag, expanded);
    return {
      version,
      date: (await git.commitDate(segmentTag)) ?? today,
      title: ownTag ? segmentTag : groupHeading(version),
    };
  }

  /**
   * A caller naming the version is naming the one being **prepared** - `version --changelog` writes
   * the entry before it commits and tags. So the heading is the tag that release is about to get,
   * which keeps every heading in the file the same kind of thing, and the date is today because
   * that is when it is happening.
   */
  if (versionOverride) {
    return {
      version: versionOverride,
      date: today,
      title: ownTag ? ChangeHashService.expandTag(pkg, versionOverride) : groupHeading(versionOverride),
    };
  }

  /**
   * **Nothing else is a release**, so nothing else gets a release's heading. This used to read the
   * package's latest tag and use its version *and its date* - so the commits that are not released
   * yet were headed with the number and the day of the release before them. In the repository root
   * that produced `## panates-javascript repository 2.1.6 (2026-04-30)` sitting above the real
   * `## v2.1.6 (2026-04-30)`: the same release named twice, once wrongly.
   *
   * **The label stays in it**, which `Unreleased` alone loses: `rman changelog` prints every
   * package's entry to one stream, and three consecutive `## Unreleased` blocks say nothing about
   * which package each belongs to. Measured - 22 specs caught exactly that.
   *
   * `version` is still what it always was, for a template that wants it - only the heading changed.
   */
  return { version: pkg.version || '', date: today, title: `Unreleased — ${label}` };
}

/**
 * The range cut into releases: each **release tag inside it** closes a segment, and whatever
 * follows the last one is the unreleased segment (`tag: undefined`).
 *
 * Oldest first, because `generateToFile` prepends each entry in turn - so the last one written is
 * the one that ends up at the top of the file.
 *
 * The tagged commit belongs to the segment it **closes**: a release tag sits on the release commit,
 * which comes after the work it releases. That commit is then dropped by `dropVersionBumps` like
 * any other release marker, so it heads the segment without appearing in it.
 *
 * A tag pointing at a commit outside the range simply never matches, which is what should happen -
 * it belongs to a release this run is not describing.
 */
async function splitByRelease(git: GitHelper, pkg: Package, commits: CommitInfo[]): Promise<Segment[]> {
  if (!commits.length) return [];
  const tagBySha = new Map<string, string>();
  for (const pattern of ChangeHashService.releaseTagPatterns(pkg)) {
    /** Earlier patterns win: a package with tags under its own name is described by those, and the
     *  shared `v*` is only there to cover the releases it predates. */
    for (const { tag, sha } of await git.listTagCommits(pattern)) if (!tagBySha.has(sha)) tagBySha.set(sha, tag);
  }
  if (!tagBySha.size) return [{ commits, endIndex: commits.length - 1 }];

  const segments: Segment[] = [];
  let current: CommitInfo[] = [];
  for (const [index, commit] of commits.entries()) {
    current.push(commit);
    const tag = tagBySha.get(commit.sha);
    if (tag) {
      segments.push({ tag, commits: current, endIndex: index });
      current = [];
    }
  }
  if (current.length) segments.push({ commits: current, endIndex: commits.length - 1 });
  return segments;
}

interface Segment {
  tag?: string;
  commits: CommitInfo[];
  /** Where this segment ends in the range it was cut from - what a commit-shaped
   *  `changelog.startingAt` is compared against, with no second git call. */
  endIndex: number;
}

/** The most specific package whose directory contains `file` - the repository root itself as the
 *  fallback for anything outside every package (e.g. root-level config files). Mirrors
 *  `Repository.currentPackage`'s longest-prefix logic, but always resolves to *something*
 *  (root), rather than `undefined`, since every file belongs to some changelog. */
function owningPackage(repository: Repository, file: string, dirOf: (pkg: Package) => string): Package {
  let best: Package = repository.rootPackage;
  let bestDir = repository.rootPackage.dirname;
  for (const pkg of repository.packages) {
    const dir = dirOf(pkg);
    const rel = path.relative(dir, file);
    const isSelfOrDescendant = rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
    if (isSelfOrDescendant && dir.length > bestDir.length) {
      best = pkg;
      bestDir = dir;
    }
  }
  return best;
}

/** Where a package's directory was over time, newest first - see `ChangelogService.packageHomes`. */
type PackageHomes = Map<Package, Home[]>;

interface Home {
  dir: string;
  /** The commit that moved the package here; absent for its first directory. */
  since?: string;
}

/**
 * For one fetched commit list, the function that answers where each package's directory was when a
 * given commit was made.
 */
/* **Ordered by position in the list, not by asking git**: the list is oldest first and runs to HEAD,
 * so a move inside it is compared by index, and a move *not* in it happened at or before the range's
 * boundary - every commit in the range is after it. One `merge-base --is-ancestor` per commit and
 * package would be the exact answer and costs a process each; this costs a Map. */
function homesAt(homes: PackageHomes, commits: CommitInfo[]): (commit: CommitInfo) => (pkg: Package) => string {
  const index = new Map(commits.map((c, i) => [c.sha, i]));
  return commit => pkg => {
    const periods = homes.get(pkg);
    if (!periods) return pkg.dirname;
    const at = index.get(commit.sha) ?? commits.length;
    for (const period of periods) {
      if (!period.since) return period.dir;
      const movedAt = index.get(period.since);
      if (movedAt === undefined || movedAt <= at) return period.dir;
    }
    return periods[periods.length - 1].dir;
  };
}

/** A commit touching more than this fraction of all packages (a repo-wide relicense, a doc
 *  update stamped into every package's README, ...) is treated as a repo-wide change rather than
 *  attributed to each of them - see `ownersOf`. Without this, one such commit would show up
 *  verbatim in every single package's changelog, making them all look identical. */
const BROAD_COMMIT_THRESHOLD = 0.5;

/** ...but only once at least this many packages are actually touched - without a floor, a repo
 *  with only 1 or 2 packages would have *every* normal commit look "broad" (100% is more than 50% of a
 *  1-package repo is trivially true), wrongly attributing ordinary changes to root alone. */
const BROAD_COMMIT_MIN_PACKAGES = 3;

/**
 * A commit can touch more than one package at once (or a package plus root-level files) - it's
 * attributed to every package its files map to, not just one. The exception is a commit broad
 * enough to touch at least `BROAD_COMMIT_MIN_PACKAGES` packages *and* more than
 * `BROAD_COMMIT_THRESHOLD` of all of them: that's a repo-wide maintenance change (relicensing, a
 * doc pass across every package, ...), not something that belongs in each package's own release
 * notes individually - it's attributed to the root alone.
 */
function ownersOf(repository: Repository, commit: CommitInfo, dirOf: (pkg: Package) => string): Set<Package> {
  const owners = new Set<Package>();
  for (const f of commit.files) owners.add(owningPackage(repository, f, dirOf));

  const totalPackages = repository.packages.length;
  const nonRootOwners = [...owners].filter(p => p !== repository.rootPackage).length;
  if (
    totalPackages > 0 &&
    nonRootOwners >= BROAD_COMMIT_MIN_PACKAGES &&
    nonRootOwners > totalPackages * BROAD_COMMIT_THRESHOLD
  ) {
    return new Set([repository.rootPackage]);
  }
  return owners;
}

async function renderEntry(
  repository: Repository,
  pkg: Package,
  label: string,
  sections: Section[],
  titles: Map<string, string>,
  git: GitHelper,
  versionOverride: string | undefined,
  segmentTag: string | undefined,
  grouped: boolean,
): Promise<{ version: string; content: string }> {
  const template = resolveTemplate(repository, pkg);
  const { version, date, title } = await resolveHeading(git, pkg, label, versionOverride, segmentTag, grouped);
  const content = render(template, {
    package: label,
    version,
    tag: segmentTag ?? '',
    title,
    date,
    commits: renderCommitsBlock(sections),
    ...Object.fromEntries(Object.entries(legacyBuckets(sections, titles)).map(([k, v]) => [k, bulletList(v)])),
  });
  return { version, content };
}

/**
 * **Where a changelog file says it is documented up to**, written by `--write` and read back by
 * `resolveBoundary`. An HTML comment, so it renders as nothing at all.
 *
 * The alternative was parsing the topmost version heading back out of the file, and it fails on the
 * one thing this has to survive: `changelog.template` is the *repository's*, so the heading is a
 * shape rman did not choose and cannot reliably read. The other alternative - the file's own last
 * modifying commit - is what `catchUpFile` already does, and it cannot be the boundary because any
 * unrelated edit (a typo, a hand-written note) would move it forward and drop every commit in
 * between, silently.
 */
const MARKER = /^<!-- rman:documented-up-to ([0-9a-f]{7,40}) -->[ \t]*\r?\n+/m;

/**
 * The boundary this package's notes start from.
 *
 * `--from` wins outright, as everywhere. Otherwise, **for a `--write` run only**, the changelog
 * file decides - it is the thing being appended to, so where it stopped is the question:
 *
 * - **A marker** - start there. Measured without it: a second `--write` re-listed every commit
 *   since the last tag on top of the entry that already held them, so one commit appeared twice
 *   under two headings carrying the same version number.
 * - **No file at all** - the whole history, because nothing has been documented. Measured without
 *   it: the first `--write` in a repository with a `v1.0.0` tag documented only the commits *after*
 *   that tag, and the ones before it were never written anywhere and never would be.
 * - **A marker naming a commit HEAD does not descend from** - the file came from another repository
 *   without its history, or its branch was rewritten - counts as no marker, with a warning.
 *   Measured on `syncbridge-io/public-modules`: seven changelogs moved in from another repository
 *   carried such a marker, and `version` died at apply time with `fatal: Invalid revision range`
 *   while the plan had looked fine.
 * - **A file with no marker** - one rman did not write, or wrote before markers existed. Fall back
 *   to ordinary detection, which is where `catchUpFile` still earns its place: it widens the tag
 *   boundary backwards to the file's last commit, so a stale changelog catches up rather than
 *   skipping. The next write leaves a marker, so this is the one run that has to guess.
 *
 * A **print** run is deliberately none of this: nothing is being appended, and answering "the notes
 * for this release" with "nothing, it is all documented" would be the wrong question answered.
 */
async function resolveBoundary(
  git: GitHelper,
  pkg: Package,
  changelogFile: string,
  options: ChangelogService.Options,
): Promise<string | undefined> {
  if (options.from && options.from !== ChangeHashService.AUTO) return options.from;

  /**
   * **A rebuild starts from nothing, on purpose.** Both of the things that narrow a boundary are
   * records of what a *previous* run wrote - the file's own marker, and `catchUpFile`'s last
   * modifying commit - so consulting either would rebuild the file from where the file already is,
   * which is the opposite of the request. The whole history it is, cut at every release tag by
   * `splitByRelease` and floored by `changelog.startingAt`.
   *
   * An explicit `--from` still wins, above: that names a boundary the caller chose for this run,
   * not one read back off disk.
   */
  if (options.rebuild) return undefined;

  if (options.write) {
    const exists = fs.existsSync(changelogFile);
    if (!exists) return undefined;
    const marker = MARKER.exec(fs.readFileSync(changelogFile, 'utf-8'));
    if (marker && (await git.isAncestor(marker[1]))) return marker[1];
    /** A marker naming a commit HEAD does not descend from is a record of somewhere else - the file
     *  was copied in from another repository, or the branch it was written on was rewritten. Read
     *  as "no marker", which is the case built to guess, and said so. */
    if (marker) {
      console.error(
        `warning: ${path.relative(pkg.repository?.dirname ?? process.cwd(), changelogFile)} is documented up to ` +
          `${marker[1].slice(0, 7)}, which is not in this branch's history - continuing from the package's last release`,
      );
    }
  }

  return ChangeHashService.detect(git, pkg, {
    from: options.from,
    catchUpFile: fs.existsSync(changelogFile) ? changelogFile : undefined,
  });
}

/** Prepends `content` right after the top-level "# Changelog" heading if the file already has
 *  one, otherwise creates the file (and any missing parent directory - `relFilePath` can nest one,
 *  e.g. `'docs/CHANGELOG.md'`) with one. Leaves everything already in the file untouched below it. */
function prependToChangelogFile(file: string, content: string, documentedUpTo: string | undefined): void {
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : '';
  const headerMatch = /^# Changelog\r?\n+/.exec(existing);
  const header = headerMatch ? headerMatch[0] : '# Changelog\n\n';
  /** The previous marker goes with the header it sat under - there is one per file, rewritten
   *  each time, never accumulated. */
  const rest = (headerMatch ? existing.slice(headerMatch[0].length) : existing).replace(MARKER, '');
  const marker = documentedUpTo ? `<!-- rman:documented-up-to ${documentedUpTo} -->\n\n` : '';
  /** A rule **between** releases, so it is the writer's and not the template's: an entry printed
   *  to stdout, or handed to `github-release` as a body, has nothing below it to be separated
   *  from. Only written when there is something below. */
  const separator = rest.trim() ? '\n---\n\n' : '';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, header + marker + content.trimEnd() + '\n' + separator + rest);
}

/** Types used by {@link ChangelogService}. */
export namespace ChangelogService {
  /** Options of `ChangelogService.getEntries` and `ChangelogService.generateToFile`. The inherited
   *  fields select packages by name, platform and dependency edge. */
  export interface Options extends PackageFilterOptions {
    /** Generate the changelog since this commit/hash - applied the same way to every package.
     *  Default (also `"auto"` explicitly): auto-detect it per package instead, from that package's
     *  own most recent release tag first - the same lookup `version` (`VersionPlanService.detectBoundary`) and `changed` use, so this
     *  never disagrees with them - falling back to whatever its own ecosystem's registry reports
     *  only when it has no tag yet (`ManifestProvider.publishedVersion`, and only ever to guess a
     *  tag name - see `ChangeHashService.detect`); a package this can't be resolved for either way (never
     *  tagged, unpublished, no plugin) has never been released at all, so its whole history counts
     *  as unreleased - the same view `version` takes. */
    from?: string;
    /** Generate for the whole repository even when the current directory is inside a single
     *  package (which otherwise scopes it to just that package) - see `Repository.currentPackage`. */
    fromRoot?: boolean;
    /** Where a package's changelog file lives, relative to *that package's own* directory -
     *  default `'CHANGELOG.md'`. Applies the same way to every package; for a package that wants
     *  its own filename instead, use `.rmanrc changelog.filePath` (cascaded, per-package
     *  overridable) rather than this option - see `resolveFilePath`. Consulted even without
     *  `write`: when auto-detecting, if this file already exists its own last-modifying commit
     *  also lower-bounds the boundary, so a stale file (last updated for an older version than
     *  what's actually published) doesn't get changes silently skipped over - see
     *  `ChangeHashService.detect`'s `catchUpFile`. */
    filePath?: string;
    /** A package with `.rmanrc "publish.skip"` is excluded by default - little point changelogging
     *  something that's never actually released. Set true to generate for it anyway. */
    includeSkipped?: boolean;
    /** The version of the release being prepared, not tagged yet. The commits no release tag
     *  closes then get an entry headed by the tag this version will get, dated today, with
     *  `{{version}}` set to it - and that entry is written even under `unreleased: false`.
     *  Without it, that entry is headed `Unreleased — <label>` and `{{version}}` is the manifest's
     *  version. Entries a tag closes always take their version from the tag. Pass it when the notes
     *  are written before the release is tagged, as `version --changelog` does. */
    version?: string;
    /**
     * Set by `generateToFile`; there is no reason for a caller to pass it. It tells `getEntries`
     * that the entries are about to be **appended to a file**, which is what makes the file's own
     * record of where it stopped the right boundary - see `resolveBoundary`. A print run asks a
     * different question and deliberately ignores all of it.
     */
    write?: boolean;
    /** Regenerate each file from the whole history rather than appending to what is there: the
     *  file's own marker and `catchUpFile` are both ignored, and every file this run writes is
     *  emptied first. Only meaningful with `write`; an explicit `from` still wins over it. */
    rebuild?: boolean;
    /** Where this package's changelog begins - a version or release tag, a `YYYY-MM-DD` date, or a
     *  commit. Releases below it are left out. `.rmanrc changelog.startingAt` when omitted; see
     *  `resolveStartingPoint` for how the three forms are told apart. */
    startingAt?: string;
    /** Whether the not-yet-released commits get an entry - `.rmanrc changelog.unreleased` when
     *  omitted, and `true` when neither says. A caller passing `version` always gets it, since that
     *  names the release being cut; see `resolveUnreleased`. */
    unreleased?: boolean;
    /** Whether each line ends with its commit's short sha - `.rmanrc changelog.commitHash` when
     *  omitted, and `true` when neither says. See `withCommitHash`. */
    commitHash?: boolean;
    /** What one changelog file is about - a package, or the group of packages that release
     *  together. `.rmanrc changelog.groupBy` (read off the root) when omitted, and `'package'` when
     *  neither says. See `changelogGroupBy` and `partitionTargets`. */
    groupBy?: 'package' | 'group';
    /** Full shas of commits to leave out of every entry, for a caller that already shows them
     *  elsewhere - see `Entry.commits`. */
    omitCommits?: ReadonlySet<string>;
    /** Where this run reports what it is doing, so a caller can draw a panel. Left out, nothing is
     *  reported and nothing is printed - see `Progress`. */
    progress?: Progress;
  }

  /**
   * **What a run reports, for a caller that wants to render it.** `ChangelogService` prints
   * nothing itself. A caller that leaves it out pays nothing for the calls.
   *
   * A label names a **file** rather than a package - it is the same string `Entry.label` carries.
   */
  /* `ChangelogService` prints nothing itself because `version --changelog` drives it in the middle
   * of its own output, so a panel drawn from inside would land on top of that. The CLI implements
   * this against `ProgressPanel`; every other caller leaves it out and the calls cost nothing.
   *
   * A label names a file since that is the unit under `changelog.groupBy: 'group'`. */
  export interface Progress {
    /** Every label this run will work through, before any of it starts. */
    start(labels: string[]): void;
    /**
     * A label entered a phase, in this order:
     *
     * - `'detect'` - resolving its boundary. Every label enters this at once, and it is quick.
     * - `'commits'` - reading and parsing the range. **The slow one**, two `git show` per commit,
     *   one commit at a time; `commits()` counts it.
     * - `'render'` - cutting into releases, grouping and templating. No git, so however long the
     *   list is this is the fast one.
     */
    step(label: string, phase: 'detect' | 'commits' | 'render'): void;
    /**
     * How far the `'commits'` phase has got - `done` of `total`, called with `(0, total)` first so
     * the total is known while the count is still zero.
     *
     * Optional because it is the only member that fires per *commit* rather than per label: a
     * reporter that only wants the phases leaves it out and pays nothing.
     */
    commits?(label: string, done: number, total: number): void;
    /** A label is finished. `wrote` is false when the range produced no entry for it. */
    done(label: string, wrote: boolean): void;
  }

  /** One package's (root included) generated changelog entry - what `getEntries`/`generateToFile`
   *  return. */
  export interface Entry {
    /** **Whose directory holds the file**, which under `groupBy: 'group'` is the repository root
     *  for every group of more than one - the entry is about all of them. The member whose config
     *  and tags the entry was resolved from is not carried. */
    /* That member is an implementation detail of the group, and naming one member here would read
     * as the entry being that package's. */
    package: Package;
    /** Display name for this entry's heading - the group's name under `groupBy: 'group'`,
     *  `"<repo dir name> repository"` for the root package, its own name otherwise (see
     *  `getEntries`'s doc comment on `{{package}}`). */
    label: string;
    /** The version of the release tag that closes this segment. For the segment no tag closes
     *  yet: `options.version` when the caller gave one, otherwise the manifest's version. */
    version: string;
    /** The last commit this entry covers. `generateToFile` writes it into the file as the marker
     *  the next run starts from - see `Entry.filePath`. */
    documentedUpTo: string;
    /** Full shas of the commits this entry documents, oldest first. A commit whose message repeats
     *  an earlier one's is listed here even though the entry writes that message once. */
    commits: string[];
    /** Every section this entry renders, in the order it renders them - the heading a repository
     *  chose through `.rmanrc changelog.titles`, and the lines under it. */
    sections: { title: string; lines: string[] }[];
    /** Derived from `sections`: the lines under whatever heading `feat` is listed under. `fixes`
     *  holds `fix`'s and `other` everything else together, a repository's own sections included. */
    /* The three buckets `Entry` carried before headings were configurable, derived from
     * `sections` so they keep meaning what they meant: whatever `feat` and `fix` are listed under,
     * and everything else together. A repository that adds a section of its own finds it in
     * `other` - the only honest slot for it in a shape that has three. */
    features: string[];
    /** The lines under whatever heading `fix` is listed under. */
    fixes: string[];
    /** The lines of every other section, together. */
    other: string[];
    /** The fully rendered entry, via `.rmanrc changelog.template` (or the built-in default). */
    content: string;
    /** Where this entry would be (or, with `options.write`, was) written - **absolute**, and what
     *  `generateToFile` writes to. A caller needing the path resolves it from here rather than
     *  rebuilding it from `package` and `filePath`, which a group's file cannot be rebuilt from:
     *  its name carries the group. */
    file: string;
    /** `file` relative to `package`'s own directory, for display - see `Options.filePath`. */
    filePath: string;
  }
}

declare module '../core/classes/service.js' {
  interface ServiceMap {
    /** The {@link ChangelogService}. */
    changelog: ChangelogService;
  }
}
