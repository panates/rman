import path from 'node:path';
import { RmanApplication } from '../core/application.js';
import type { Package } from '../core/classes/package.js';
import type { Repository } from '../core/classes/repository.js';
import { assertOneScheme, type ChangeKind, semverScheme, VersionScheme } from '../core/classes/version-scheme.js';
import { Manifest } from '../core/interfaces/manifest.js';
import { bundledPackages, unversionedReason } from '../utils/bundled-packages.js';
import { type CommitInfo, dirtyReason, filesUnder, GitHelper } from '../utils/git.js';
import { filterPackages, type PackageFilterOptions } from '../utils/package-filter.js';
import {
  findLastReleaseVersion,
  followedGroupKey,
  formatCalendarVersion,
  groupReleaseTag,
  isCalendarVersion,
  releasesPerGroup,
  usesCalendarVersion,
} from '../utils/release-version.js';
import { groupKeyOf, groupNameOf, ROOT_GROUP_KEY } from '../utils/version-group.js';
import { ConventionalCommitsService } from './conventional-commits.service.js';

/**
 * Question A, computed and nothing else: **which packages have changed since their last release,
 * and what version would each get.** Reads git, the packages' current versions and `.rmanrc`;
 * writes nothing, touches no manifest, makes no commit. `VersionService.applyPlan` does the writes.
 *
 * **Abstract** - a repository gets its planner from its platform (the `node` built-in's
 * `NodeVersionPlanService` for a Node repository); reach it with
 * `VersionPlanService.getPlanner(app)`. `getPlan` is a template over `protected` pieces; a
 * technology it does not fit overrides it outright and keeps the pieces it still wants.
 *
 * The two abstract members are the ones a plugin must answer. They are asked of each package's own
 * platform planner (`Platform.versionPlanner`), falling back to the instance running `getPlan`;
 * that instance (`app.versionPlanner`, the last one registered) only orchestrates - groups, the
 * reading of commits, the cross-group ripple and the root's release identity. A group whose members'
 * planners answer `cascade` differently takes the widest answer.
 *
 * - **`detectBoundary`** - since when is a package unreleased. Git tags are the usual answer and
 *   `ChangeHashService.detect` is exported for it; which registry to fall back to when a package
 *   has no tag yet is the plugin's choice.
 * - **`cascade`** - which of a group's other members a bump of a given size has to reach, named in
 *   the scheme's own `bumpNames`. The `node` built-in reaches a patch's and a minor's in-group
 *   dependents and a major's whole group (see `NodeVersionPlanService.cascade`).
 */
/* **Abstract, so the core cannot produce a plan on its own.** That is not ceremony: what a release
 * *is* differs by ecosystem, and two of the decisions below have no answer that is true of
 * repositories in general.
 *
 * What stays here is what is true of any repository rman manages, and would only be copied by every
 * plugin if it were moved out: groups, the reading of a commit as a `ChangeKind`, the in-group and
 * cross-group cascade *mechanics*, and the monorepo root's own release identity. The bump *names*
 * are not here either - they are the `VersionScheme`'s, so nothing in this file spells
 * `patch`/`minor`/`major`. `getPlan` is a template holding
 * those together - it is a plain method, not `final`, so a technology this shape genuinely does not
 * fit overrides it outright and keeps the pieces (they are all `protected`) it still wants.
 *
 * - `detectBoundary`: *which* registry to fall back to when a package has no tag yet is the
 *   ecosystem's business (npm's `npm view`, another's something else).
 * - `cascade`: named in the scheme's own `bumpNames` so a planner and the scheme it ships with
 *   share one vocabulary and the core needs none of its own. The answer is a statement about how an
 *   ecosystem's packages refer to each other, not about versions; an ecosystem resolving
 *   dependencies from source may need less. */
export abstract class VersionPlanService {
  /**
   * Computes what a version bump *would* do, across every package `.rmanrc group` puts together -
   * never writes anything (no manifest edits, no git commits/tags) and safe to call any time,
   * including as the "preview" a bare `rman version` (no bump given) stops at.
   *
   * Packages are partitioned into groups by their resolved `group` value (cascaded): `true`
   * (the default) puts every such package into one implicit repo-wide group; a string joins
   * exactly the other packages sharing that same string, regardless of the repo's default; `false`
   * makes a package its own solo group. Each group's "current version" is always the highest
   * version currently found among its own members (never persisted anywhere) - see
   * `resolveGroupKey`.
   *
   * Within a group, a member with real commits since its own last release (or an explicit `bump`)
   * contributes a bump; the group takes the largest of them (`VersionScheme.highestBump`) and its
   * new version is the current one advanced by that. Which members actually receive it is
   * `cascade`'s answer, applied by `computeGroupPlan`.
   *
   * Across groups: a package depending on another group's bumped package always gets its scheme's
   * **smallest** bump of its own (never inheriting the source's) - the dependency reference itself
   * is the only thing that changed for it. That bump does not cascade inside the receiving group:
   * its in-group dependents stay where they are. It can ripple on into a third group, and so on,
   * until nothing new is affected - see `rippleCrossGroup`.
   *
   * A monorepo's root package is never a real member of any group (it's never published on its
   * own) - it gets one trailing entry instead, carrying the repository's own release identity: the
   * single group's version when there is one, a calendar version once there are several - see
   * `buildRootEntry`.
   *
   * "Since its own last release" is `detectBoundary`'s answer.
   *
   * More rules a caller may meet:
   *
   * - **An exact version** in `options.bump` becomes the new version of every group with an
   *   eligible package, changed or not. Commits are not read and the registry is not asked.
   * - **The registry is a floor.** When something bumps, each package's published versions are
   *   read (`publishedVersions`). A computed version that is not above the highest one on the same
   *   line is planned past it instead, and the reason says so:
   *   `registry has 1.0.0, so 1.0.0 -> 2.0.0`. Releases always count; prereleases count only under
   *   the `preid` being planned.
   * - **A `Release-As: <bump>` footer** sets that commit's bump, when the scheme knows the word. A
   *   commit with such a footer that touches no package counts for every package.
   * - **`.rmanrc "version.cascade"`** can widen how far a bump reaches inside a group, never narrow
   *   it.
   * - **A package with uncommitted changes** is `'error'` (with the `to` it would get), or `'skip'`
   *   under `options.ignoreDirty`.
   * - **The number of version lines is counted repo-wide**, whatever `scope` this run has. It decides
   *   whether a monorepo root takes a calendar version.
   * - **Under `githubRelease.perGroup`** the root follows the version of the group
   *   `githubRelease.latest` names, and is `'no-change'` when only another group moves.
   *
   * Entries come in the order of the selected packages, with the monorepo root's entry last.
   *
   * @param repository - The repository to plan for.
   * @throws Error when `options.bump` is neither one of the root scheme's bump names nor a version
   * it recognizes.
   * @throws Error when a group's members declare different `version.preid` values, or use
   * different version schemes.
   * @throws Error when a registry cannot be read while something bumps.
   * @throws Error when `options.platform` names a platform no package belongs to.
   *
   * @example
   * ```ts
   * const planner = VersionPlanService.getPlanner(app);
   * const plan = await planner.getPlan(repository, { bump: 'minor', preid: 'beta' });
   * for (const e of plan) console.log(e.package.name, e.status, e.from, e.to ?? '');
   * ```
   */
  /* For every platform so far `detectBoundary` is the shared `ChangeHashService.detect` - the same
   * boundary `changelog` measures from, so the two never disagree about which commits are
   * unreleased. */
  async getPlan(repository: Repository, options: VersionPlanService.Options = {}): Promise<VersionPlanService.Entry[]> {
    const bump = options.bump?.trim();
    /**
     * Both halves are the *root* scheme's to judge: an explicit `rman version <bump|version>` is one
     * value for the whole run, so there is no per-package scheme to ask. (A group numbering
     * differently from the root would have to be given its own run - `assertOneScheme` only promises
     * that a group agrees with itself.)
     */
    const scheme = repository.rootPackage.versionScheme;
    const explicitBump = bump && scheme.bumpNames.includes(bump) ? bump : undefined;
    const explicitVersion = bump && !explicitBump && scheme.isValid(bump) ? bump : undefined;
    if (bump && !explicitBump && !explicitVersion) {
      /**
       * Every word here comes from the scheme that rejected it - the bump names as well as the
       * format's name. Neither is rman's to state: `patch`/`minor`/`major` are semver's words for
       * how a number moves, and a `major.minor.build.revision` scheme has four sizes and no `patch`
       * at all. Listing the scheme's own names also beats a vague "a valid version", which leaves
       * the reader to guess which spelling they missed.
       */
      throw new Error(
        `Invalid "bump": "${bump}" (expected ${scheme.bumpNames.map(n => `"${n}"`).join(', ')}, ` +
          `or a valid ${scheme.name} version)`,
      );
    }

    const git = new GitHelper({ cwd: repository.dirname });
    const packages = filterPackages(repository.getPackages(), options);

    /** Each package with the unversioned packages it carries - see `bundledPackages`. Their files
     *  are the package's own for every question below: commits, and a dirty tree. */
    const carried = new Map(
      packages.map(pkg => [pkg, bundledPackages(pkg, p => !!this.notVersionedReason(p))] as const),
    );
    const homesOf = (pkg: Package) => [pkg, ...(carried.get(pkg) ?? [])].map(p => p.dirname);
    const dirtyFiles = await git.listDirtyFiles({ absolute: true });
    const dirtyOf = (pkg: Package) => [...new Set(homesOf(pkg).flatMap(dir => filesUnder(dirtyFiles, dir)))];
    const isDirty = (pkg: Package) => dirtyOf(pkg).length > 0;
    const dirtyReasonOf = (pkg: Package) => dirtyReason(dirtyOf(pkg), repository.dirname);
    const dirty = packages.filter(isDirty);

    const entries = new Map<string, VersionPlanService.Entry>();
    /**
     * **A dirty package is removed from the plan only when the run is going to proceed without it.**
     * The two answers are not symmetric, and treating them as one is what left the `To` column
     * blank on the command that exists to show it.
     *
     * - `--ignore-dirty` **writes**. The package is deliberately excluded, so it must not reach a
     *   group either: a number its clean siblings receive cannot be derived from commits nobody is
     *   releasing, and a `to` printed beside `skip` would name a version that package is not
     *   getting. Diverted here, before `eligible`.
     * - Aborting writes **nothing** - `getPlan` is pure and the command throws after printing - so
     *   there is no number to keep safe, and the one thing the reader wants is what each package
     *   would have got once it is committed. The plan is computed in full and the dirty entries are
     *   marked at the very end, below.
     *
     * Excluding them from the abort case cost more than the column. `buildRootEntry` reads
     * `e.to ?? e.from`, and its `groupCount` comes from the groups that were actually built - so a
     * dirty tree quietly moved the repository's own release identity: measured on a four-package
     * repo with `group: false`, three dirty packages left one group standing, which is
     * `usesCalendarVersion`'s "one line" case, and the root reported `0.0.5 -> 2.1.6` on the
     * *semver* path instead of the calendar version it takes with four.
     */
    /** Not versioned at all - see `notVersionedReason`. Out before `eligible`, for the reason a
     *  skipped dirty package is: a number its group's other members get cannot come from it. */
    const unversioned = new Map<Package, string>();
    for (const pkg of packages) {
      const reason = this.notVersionedReason(pkg);
      if (reason) unversioned.set(pkg, reason);
    }
    for (const [pkg, reason] of unversioned) {
      entries.set(pkg.name, {
        package: pkg,
        groupKey: this.resolveGroupKey(pkg),
        group: this.groupLabel(this.resolveGroupKey(pkg)),
        status: 'skip',
        from: pkg.version,
        reason,
      });
    }
    const versioned = packages.filter(pkg => !unversioned.has(pkg));
    const eligible = options.ignoreDirty ? versioned.filter(pkg => !dirty.includes(pkg)) : versioned;
    for (const pkg of options.ignoreDirty ? dirty.filter(d => !unversioned.has(d)) : []) {
      entries.set(pkg.name, {
        package: pkg,
        groupKey: this.resolveGroupKey(pkg),
        group: this.groupLabel(this.resolveGroupKey(pkg)),
        status: 'skip',
        from: pkg.version,
        reason: dirtyReasonOf(pkg),
      });
    }

    const commitMessage = repository.rootPackage.config?.version?.commitMessage;
    /** Every package's directory, the root excluded - what `releasesEveryPackage` checks a commit
     *  against. All of the repository's, not this run's filtered ones: a commit under a package the
     *  run left out still belongs to that package. */
    const packageDirs = repository
      .getPackages()
      .filter(pkg => pkg !== repository.rootPackage)
      .map(pkg => pkg.dirname);
    const changeByPackage = new Map<string, VersionPlanService.Change>();
    await Promise.all(
      eligible.map(async pkg => {
        if (explicitVersion) {
          changeByPackage.set(pkg.name, { bump: undefined, reason: `explicit version ${explicitVersion}` });
          return;
        }
        const since = await this.plannerFor(pkg).detectBoundary(git, pkg, options);
        const commits = since ? await git.listCommits({ hash: since }) : await git.listAllCommits();
        const homes = homesOf(pkg);
        const under = (dir: string, f: string) => !path.relative(dir, f).startsWith('..');
        const belongsToPkg = (c: CommitInfo) =>
          c.files.some(f => homes.some(dir => under(dir, f))) ||
          this.releasesEveryPackage(c, pkg.versionScheme, packageDirs);
        const real = commits.filter(
          c => belongsToPkg(c) && !ConventionalCommitsService.isReleaseCommit(c.subject, commitMessage),
        );
        if (!real.length) return;
        /** Named when a carried package is all that changed, or part of it - the one thing that
         *  explains a bump with no commit under the package's own directory. */
        const via = (carried.get(pkg) ?? []).filter(dep => real.some(c => c.files.some(f => under(dep.dirname, f))));
        const base = since ? `changed since ${since}` : 'unreleased commits';
        changeByPackage.set(pkg.name, {
          bump: explicitBump ?? this.detectBump(real, pkg.versionScheme),
          reason: via.length ? `${base} (via ${via.map(d => d.name).join(', ')})` : base,
        });
      }),
    );

    const groups = new Map<string, Package[]>();
    for (const pkg of eligible) {
      const key = this.resolveGroupKey(pkg);
      const list = groups.get(key);
      if (list) list.push(pkg);
      else groups.set(key, [pkg]);
    }

    /** Only when something is going to be bumped, and only for a computed number - an explicit
     *  `rman version <v>` is the reader's own choice. Asked of every eligible package, since the
     *  cross-group ripple can bump a group none of whose members changed. */
    const published = new Map<string, readonly string[]>();
    if (changeByPackage.size && !explicitVersion) {
      await Promise.all(
        eligible.map(async pkg => published.set(pkg.name, await this.plannerFor(pkg).publishedVersions(pkg))),
      );
    }

    for (const [key, members] of groups) {
      const preid = options.preid ?? this.declaredPreid(members, this.groupLabel(key));
      this.computeGroupPlan(key, members, changeByPackage, explicitVersion, preid, entries, published);
    }

    this.rippleCrossGroup(packages, entries, options.preid, published);
    this.checkKeptRanges(packages, entries);

    const result = packages.map(pkg => entries.get(pkg.name)!);
    if (repository.monorepo) {
      result.push(
        this.buildRootEntry(repository, result, {
          groupCount: this.versionLines(repository),
          lastReleaseVersion: await findLastReleaseVersion(git, repository.rootPackage),
          now: options.now ?? (() => new Date()),
        }),
      );
    }

    /**
     * The abort case, marked **after** the root entry so the whole table reads as one coherent
     * "if this were committed" preview rather than a mixture of two.
     *
     * `to` survives the overwrite; `status` is what every writer filters on (`VersionService`),
     * so an `'error'` entry carrying a version cannot be applied by any of them - and
     * `version` throws on the first error before it would reach `applyPlan` anyway. The reason
     * keeps the boundary it was computed from, because the status column already says `error` and
     * a reader losing `changed since <tag>` loses the only thing that explains the number.
     */
    if (!options.ignoreDirty) {
      for (const pkg of dirty) {
        const entry = entries.get(pkg.name);
        /** A package that is not versioned has nothing to protect from a dirty tree. */
        if (!entry || unversioned.has(pkg)) continue;
        entry.status = 'error';
        entry.reason = entry.reason ? `${dirtyReasonOf(pkg)} (${entry.reason})` : dirtyReasonOf(pkg);
      }
    }
    return result;
  }

  /**
   * Why `pkg` takes no version at all, or `undefined` when it does - `unversionedReason`'s answer,
   * kept `protected` so a planner can override it. A package this answers for is also one whose
   * commits count toward the published packages that carry it (`bundledPackages`).
   */
  protected notVersionedReason(pkg: Package): string | undefined {
    return unversionedReason(pkg);
  }

  /**
   * How many version lines the repository has - the distinct groups of every package it versions,
   * whatever this run was filtered to. `buildRootEntry`'s `groupCount`.
   */
  /* **Structural, not the groups this run built.** It was `groups.size`, and `groups` holds only the
   * packages this run looks at: `rman version patch --scope pkg-a` on a repository with two version
   * lines built one group, so the root took the semver path and reported `1.0.1` - a shared number
   * claiming a release `pkg-b` never had. That went unseen while `version` created no root tag on
   * semver; once it creates the one `github-release` looks for (`repositoryReleaseTag`), it tagged
   * `v1.0.1`. A package the planner never versions (`notVersionedReason` - a `publish.skip` demo
   * app) is left out: it moves no number, so it is no version line of the release's. */
  protected versionLines(repository: Repository): number {
    return this.versionGroupKeys(repository).length;
  }

  /** The key of every version group the repository has, whatever this run was filtered to - the
   *  structural answer `versionLines` counts. */
  protected versionGroupKeys(repository: Repository): string[] {
    const versioned = repository.getPackages().filter(pkg => !this.notVersionedReason(pkg));
    return [...new Set(versioned.map(pkg => this.resolveGroupKey(pkg)))];
  }

  /**
   * The commit a package's changes are measured **since** - its last release boundary, or
   * `undefined` for a package that has never been released (the caller then reads the whole
   * history, since nothing in it has shipped).
   *
   * Abstract because the fallback is: git tags answer this for any repository and
   * `ChangeHashService.detect` is exported for exactly that, but a package with no tag yet (rman adopted
   * onto a repository with real release history) can only be placed by asking wherever its releases
   * actually went - which is a registry only the ecosystem knows about.
   *
   * `options` is the object `getPlan` was called with, for a planner whose boundary depends on what
   * the run asked for. A planner's *own* configuration does not come through here - it is an object
   * now, so an injectable registry lookup belongs in its constructor (the `Deps` pattern
   * `ChangelogService`/`PublishService` already use), where a test can supply one without every
   * caller's options type having to know about it.
   */
  protected abstract detectBoundary(
    git: GitHelper,
    pkg: Package,
    options: VersionPlanService.Options,
  ): Promise<string | undefined>;

  /**
   * How far into its own group a bump of this size has to reach - see
   * `VersionPlanService.Cascade`.
   *
   * Abstract because the answer is a statement about how this ecosystem's packages *refer* to each
   * other, not about versions - the `node` built-in reaches a patch's dependents, an ecosystem
   * resolving dependencies from source may not. A wrong answer here is invisible: it produces a
   * plan that simply releases too little.
   */
  protected abstract cascade(bump: string): VersionPlanService.Cascade;

  /**
   * Every version of `pkg` its registry already has - `[]` when it has none, or when the package is
   * not published to a registry at all. A computed version never lands on or below the highest of
   * these (see `computeGroupPlan`).
   *
   * The core knows no registry, so it answers `[]`; a technology overrides it.
   *
   * @throws When the registry gives no answer - a plan that cannot see the registry must not pick a
   *   number as though it had.
   */
  protected async publishedVersions(pkg: Package): Promise<readonly string[]> {
    void pkg;
    return [];
  }

  /**
   * **Which planner answers for one package: its own technology's.**
   *
   * The two abstract members above are the ecosystem's, and a repository can hold more than one.
   * `app.versionPlanner` is a single slot - last registration wins - so in a polyglot repository
   * both of them used to be answered by whichever plugin happened to register last: a Cargo
   * package's boundary fell back to `npm view`, and its cascade assumed npm's caret ranges. That is
   * the same shape of bug the hardcoded `['npm']` publish default was, and the same fix - ask the
   * technology that read the manifest.
   *
   * Falls back to `this`, which is what a single-technology repository always gets and what a
   * `Plugin` contributing no planner of its own means.
   */
  protected plannerFor(pkg: Package): VersionPlanService {
    return pkg.platform.versionPlanner ?? this;
  }

  /**
   * `cascade` for a whole group, which is the unit it is asked about - one answer applies to every
   * member, because the group releases as one version line.
   *
   * **Members disagreeing take the widest answer**, and the direction is deliberate: a cascade that
   * is too narrow produces a plan that silently *releases too little* (the failure `cascade`'s own
   * doc calls invisible), while one that is too wide releases a package that did not strictly need
   * it - visible, and harmless. A mixed-technology group is unusual; a mixed group quietly skipping
   * a dependent that pins exact versions is a broken install.
   */
  protected cascadeFor(members: Package[], bump: string): VersionPlanService.Cascade {
    /** **A declared cascade is a floor, never a ceiling** - see `declaredCascade`. It joins the
     *  technologies' answers and the widest of the set wins, which is the rule already applied to
     *  two technologies disagreeing. */
    const answers = new Set(members.map(m => this.plannerFor(m).cascade(bump)));
    const declared = this.declaredCascade(members);
    if (declared) answers.add(declared);
    for (const widest of CASCADE_WIDEST_FIRST) if (answers.has(widest)) return widest;
    return 'changed';
  }

  /**
   * The prerelease identifier a group's members declare in `.rmanrc "version.preid"`, or `undefined`
   * when none does. Members declaring different ones are an error naming them: a group is one
   * version line, and a line cannot be on two prerelease identifiers at once.
   */
  /* **A member saying nothing agrees with whoever does.** The usual shape is one declaration above
   * the group (`"[*]"`, or a shared preset), which reaches every member; a group where only some
   * members say it is still one line, and refusing it would make adding a package to a group a way
   * to break its release. Two different words are the only disagreement, and that one has no
   * answer: `4.13.3-rev.9` and `4.13.3-beta.0` cannot both be the group's next version. */
  protected declaredPreid(members: Package[], label: string): string | undefined {
    const declared = new Map<string, string[]>();
    for (const m of members) {
      const preid = m.config?.version?.preid;
      if (typeof preid !== 'string' || !preid) continue;
      declared.set(preid, [...(declared.get(preid) ?? []), m.name]);
    }
    if (declared.size > 1) {
      const sides = [...declared].map(([preid, names]) => `"${preid}" (${names.join(', ')})`).join(' and ');
      throw new Error(
        `Group ${label} is one version line, but its members declare different "version.preid": ${sides}. ` +
          'Declare one identifier for the whole group.',
      );
    }
    return declared.keys().next().value;
  }

  /**
   * `.rmanrc "version.cascade"` for a group, or `undefined` where no member declares one - in which
   * case the technology's own `cascade` answers. Members disagreeing take the widest, the same rule
   * and the same direction `cascadeFor` applies to two technologies.
   */
  /* **Why a repository gets to say this at all.** `cascade` is abstract because two of its inputs
   * are an ecosystem's: whether a caret range already carries a patch to a dependent, and whether
   * a floor left behind is a broken install. Those npm answers are right. What they cannot answer
   * is whether a repository wants **one number across its whole product** - which is a release
   * identity decision, not a fact about a package manager, and there was nowhere to state it.
   *
   * Measured on `panates/sqb`: 17 packages, `group: true`, every one published at 6.0.10 since it
   * moved off rman 1.x's `version.unified: true` - and a `fix:` in two of them planned
   * `6.0.10 -> 6.0.11` for those two and `no-change` for the other fifteen. Correct on ranges (all
   * 39 internal edges are caret peers, so the fix reaches dependents with no republish) and still
   * the wrong answer for that repository: the divergence is permanent, since a group's next
   * baseline is `highestVersion(members)`, and every README and issue there is written in terms of
   * one number.
   *
   * **The default is unchanged**, so this costs nothing to a repository that never writes the key.
   *
   * **It is not a safety valve, and must not be documented as one.** A change that can break a
   * dependent is a `feat:` or a `feat!:`; republishing the dependent under a new number does not
   * make a behavioural break safe, it only renumbers it. The lever for that is the bump size, which
   * comes from the commit message.
   *
   * **A floor, never a ceiling, and that asymmetry is the whole safety of the key.** `cascadeFor`
   * adds this answer to the technologies' and takes the widest, so a repository can ask for a
   * *wider* release than npm requires and cannot ask for a narrower one. The direction matters
   * because the two mistakes are not symmetric, which this class's own doc already records: too
   * wide republishes a package that did not need it - visible and harmless - while too narrow
   * leaves a dependent's published range floor wrong, which is a broken install. Concretely, a
   * repository writing `cascade: changed` still gets the whole group on a **major**, because
   * `^1.0.0` does not admit `2.0.0` and an in-group dependent left at the old number would declare
   * a range its own group no longer satisfies. So `changed` means "no floor of my own", not "never
   * more than the changed packages". */
  protected declaredCascade(members: Package[]): VersionPlanService.Cascade | undefined {
    const declared = new Set(
      members.map(m => m.config?.version?.cascade).filter((c): c is VersionPlanService.Cascade => !!c),
    );
    if (!declared.size) return undefined;
    for (const widest of CASCADE_WIDEST_FIRST) if (declared.has(widest)) return widest;
    return undefined;
  }

  /**
   * Whether `dependent` keeps its range on `dependency` (`.rmanrc "version.dependentRanges": keep`)
   * and that range still accepts `version` - so the new version reaches it without a release of
   * its own. `undefined` means "release it as `rewrite` would": the key says `rewrite`, the range
   * no longer accepts the version (moved, or refused, by `checkKeptRanges`), or there is no range to
   * judge - a reference that follows the dependency by itself, or an edge
   * `.rmanrc "dependencies"` declared with no range at all.
   *
   * A prerelease is accepted whatever the range says: a range written for stable releases is not
   * meant to take a beta, and the dependent keeps resolving the stable one it was built against.
   */
  /* **Why `keep` exists**, asked for by `panates/syncbridge`: nine extensions declare
   * `"@syncbridge/common": ">=1.1.0 <2"` so that a release of `common` does not have to release
   * all nine. `rewrite` turned the range back into `^1.2.0` and released every one of them anyway.
   * That narrows the cascade npm's own table asks for, and the cost is stated rather than hidden: a
   * dependent that bundles its dependency keeps shipping the older code until it is released
   * itself. Choosing `keep` is the repository accepting that; it is not the default. */
  protected rangeVerdict(dependent: Package, dependency: Package, version: string): 'accepts' | undefined {
    if (dependent.config?.version?.dependentRanges !== 'keep') return undefined;
    /** A dynamic reference counts once it is judged as what was published for it (`publishedAs`) -
     *  `"workspace:^"` against the dependency's current version. */
    const refs = Manifest.referencesTo(dependent, dependency.name, version, dependency.version).filter(
      r => !r.dynamic || r.publishedAs,
    );
    if (!refs.length) return undefined;
    if (dependency.versionScheme.isPrerelease(version)) return 'accepts';
    return refs.every(r => r.accepts) ? 'accepts' : undefined;
  }

  /**
   * The plan's last word on kept ranges: every package that keeps its ranges is checked against
   * the versions its in-repo dependencies are getting. A range that refuses one is moved to accept
   * it where its shape allows (`^1.1.4` → `^2.0.0`, noted in the reason) - the package is then
   * released as under `rewrite` - and makes the package an `'error'` naming the field, the range
   * and the version where it does not, so `version` writes nothing and the range is fixed by hand.
   * One left out of the release because its range still accepts says so in its reason, and one
   * being released notes a range whose floor cannot be raised.
   */
  /* **Every kept package, released or not - a `publish.skip` one included.** A range that no longer
   * accepts its sibling breaks more than a publish: npm workspaces link a sibling only while the
   * range accepts its version, and otherwise install it from the registry, silently. */
  protected checkKeptRanges(packages: Package[], entries: Map<string, VersionPlanService.Entry>): void {
    for (const pkg of packages) {
      if (pkg.config?.version?.dependentRanges !== 'keep') continue;
      const entry = entries.get(pkg.name);
      if (!entry) continue;
      const refused: string[] = [];
      const moved: string[] = [];
      const kept: string[] = [];
      const unraisable: string[] = [];
      for (const dep of pkg.dependencies) {
        const depEntry = entries.get(dep.name);
        const version = depEntry?.status === 'bump' ? depEntry.to! : dep.version;
        const all = Manifest.referencesTo(pkg, dep.name, version, dep.version);
        const refs = all.filter(r => !r.dynamic);
        if (dep.versionScheme.isPrerelease(version)) continue;
        /** A dynamic reference is never moved or refused - publishing writes it afresh - but one
         *  whose published range still takes the new version is why the package stays out. */
        if (!refs.length) {
          const published = all.filter(r => r.publishedAs);
          if (depEntry?.status === 'bump' && published.length && published.every(r => r.accepts)) {
            kept.push(`${dep.name} "${published[0]!.range}" (published as "${published[0]!.publishedAs}")`);
          }
          continue;
        }
        for (const ref of refs) {
          if (!ref.accepts) {
            /** Only a version this run gives: a range already refusing the version on disk is not
             *  this run's doing, and npm reports it at install time. */
            if (depEntry?.status !== 'bump') continue;
            if (ref.rewritten) moved.push(`${dep.name} "${ref.range}" -> "${ref.rewritten}"`);
            else refused.push(`${ref.field} "${dep.name}": "${ref.range}" does not accept ${version}`);
          } else if (entry.status === 'bump' && ref.unraisable) {
            unraisable.push(`${dep.name} "${ref.range}"`);
          }
        }
        if (depEntry?.status === 'bump' && refs.every(r => r.accepts)) kept.push(`${dep.name} "${refs[0]!.range}"`);
      }
      const note = (text: string) => (entry.reason = `${entry.reason ? `${entry.reason}; ` : ''}${text}`);
      if (refused.length) {
        entry.status = 'error';
        entry.reason = `range does not accept the new version - ${refused.join('; ')}`;
        continue;
      }
      if (entry.status === 'no-change' && kept.length && !moved.length) {
        entry.reason = `range ${kept.join(', ')} still satisfied`;
      }
      if (moved.length) note(`range moved: ${moved.join(', ')}`);
      if (unraisable.length) note(`lower bound not raised: ${unraisable.join(', ')}`);
    }
  }

  /**
   * The largest bump `commits` ask for, in `scheme`'s own names.
   *
   * Two steps, and keeping them apart is the point. **What happened** comes from the commit message
   * - a `!` marker or `BREAKING CHANGE:` footer is `'breaking'`, a `feat:` is `'feature'`, anything
   * else (a `fix:`, an unrecognized type, a non-conventional subject) is `'fix'`, since something
   * changed and at least the smallest release is warranted. **How the number moves** is then
   * `scheme.bumpFor`'s answer, because "patch" is a sentence about a semver number and not about a
   * commit.
   *
   * A `Release-As:` footer (see `parseReleaseAs`) replaces what that one commit's own
   * subject/footers would otherwise imply - the escape hatch for a `feat:` that has to ship as a
   * patch right now, without waiting for the rest of a minor's worth of work. It names a bump
   * directly rather than a kind, so it is checked against `scheme.bumpNames` and a word the scheme
   * does not declare falls through to what the commit itself said - which is what keeps a typo, and
   * another tool's `Release-As: 1.2.3` in history rman was adopted onto, from deciding a release.
   *
   * Not abstract: conventional commits are a convention about *commit messages*, which no ecosystem
   * owns. A planner for a repository writing them differently overrides this.
   */
  protected detectBump(commits: CommitInfo[], scheme: VersionScheme): string {
    const asked: string[] = [scheme.bumpFor('fix')];
    for (const c of commits) {
      const override = ConventionalCommitsService.parseReleaseAs(c.body);
      /**
       * Honoured only when `scheme` actually declares it. Measured, because the obvious
       * `if (override)` is wrong in a way that looks fine: a footer the scheme does not know would
       * *replace* what the commit itself said, so a `feat:` carrying release-please's own
       * `Release-As: 1.2.3` came out a patch instead of a minor. An unrecognized word means "no
       * override", exactly as it did when only three were ever recognized.
       */
      if (override && scheme.bumpNames.includes(override)) {
        asked.push(override);
        continue;
      }
      asked.push(scheme.bumpFor(kindOf(c)));
    }
    return scheme.highestBump(asked)!;
  }

  /**
   * Whether `commit` releases every package although it changes none of them: a `Release-As:`
   * footer `scheme` recognizes, on a commit that touches no file under any package in
   * `packageDirs` - an empty commit, or one changing only root files.
   */
  /* **A footer on such a commit used to be silently ignored.** A commit counted for a package only
   * when it changed files under it, so the common `git commit --allow-empty -m "chore: release" -m
   * "Release-As: major"` reached no package and the release came out sized by the other commits.
   * Found while reproducing panates/fhir's first-release report: 0.1.0-beta.1 instead of
   * 1.0.0-beta.1. The user's choice (2026-11-24): such a commit counts for every package, so in a
   * repository with several groups it releases all of them - it names no group, and dropping it
   * with a warning was the alternative turned down.
   *
   * Only with a footer the scheme recognizes: an unknown word (another tool's `Release-As: 1.2.3`)
   * would otherwise turn a root-only commit into a patch release of every package, since
   * `detectBump` reads an unrecognized footer as no footer and falls back to the commit's type. */
  protected releasesEveryPackage(commit: CommitInfo, scheme: VersionScheme, packageDirs: readonly string[]): boolean {
    const override = ConventionalCommitsService.parseReleaseAs(commit.body);
    if (!override || !scheme.bumpNames.includes(override)) return false;
    return !commit.files.some(f => packageDirs.some(dir => !path.relative(dir, f).startsWith('..')));
  }

  /** `.rmanrc group` (cascaded): `true` (the default - see `resolveConfig`'s cascade, this is what a
   *  package inherits when nobody sets it at all) puts a package in the one implicit repo-wide
   *  group; a non-empty string joins exactly the other packages sharing that string, regardless of
   *  the repo's own default; `false` makes it a solo group of one. */
  protected resolveGroupKey(pkg: Package): string {
    return groupKeyOf(pkg);
  }

  /** The human-readable name behind a `groupKey` - what a plan's `group` column shows. */
  protected groupLabel(key: string): string {
    return groupNameOf(key);
  }

  /**
   * Decides one group's new version and which of its members actually receive it, writing an
   * `Entry` per member into `entries`. `changeByPackage` holds each eligible package's own detected
   * bump (or `undefined` for one with no real commits since its last boundary) - `undefined`
   * here always means "unchanged", never "explicit version" (that path is handled separately).
   *
   * How wide the bump goes is `cascade`'s answer, and only its answer.
   *
   * **An explicit `rman version <v>` reaches every member of the group, and the old wording here
   * said the opposite.** It read "so it reaches the changed members alone", which is true of the
   * code and false as a sentence: `getPlan` marks *every* eligible package changed with reason
   * `explicit version <v>`, and a group's members are drawn from `eligible`, so "the changed
   * members" is all of them. Measured while adding `version.cascade` - a spec asserting the
   * narrow reading failed. A repository in lockstep therefore keeps it when the number is chosen
   * by hand, with no cascade involved.
   */
  protected computeGroupPlan(
    key: string,
    members: Package[],
    changeByPackage: Map<string, VersionPlanService.Change>,
    explicitVersion: string | undefined,
    preid: string | undefined,
    entries: Map<string, VersionPlanService.Entry>,
    published: ReadonlyMap<string, readonly string[]> = new Map(),
  ): void {
    const label = this.groupLabel(key);
    /** One version line, so one scheme - the members are about to be compared against each other and
     *  bumped together, which two schemes would make meaningless. */
    assertOneScheme(
      members.map(m => ({ packageName: m.name, scheme: m.versionScheme })),
      label,
    );
    const scheme = members[0]?.versionScheme ?? semverScheme;
    const changed = members.filter(m => changeByPackage.has(m.name));
    if (!changed.length) {
      for (const m of members) {
        entries.set(m.name, { package: m, groupKey: key, group: label, status: 'no-change', from: m.version });
      }
      return;
    }

    const current = scheme.highestVersion(members.map(m => m.version)) ?? members[0].version;
    let to: string;
    let bump: string | undefined;
    /** Why `to` is past what the commits alone asked for - named in every bumped member's reason. */
    let jumped: string | undefined;
    if (explicitVersion) {
      to = explicitVersion;
    } else {
      /** The largest any changed member asked for - `changed` is non-empty here, so this always
       *  resolves; the `!` is for the type. */
      bump = scheme.highestBump(changed.map(m => changeByPackage.get(m.name)!.bump!))!;
      to = scheme.next(current, bump, { preid });
      const taken = this.registryCeiling(members, scheme, preid, published, to);
      if (taken && scheme.compare(taken, to) >= 0) {
        const planned = to;
        to = scheme.next(taken, bump, { preid });
        jumped = `registry has ${taken}, so ${planned} -> ${to}`;
      }
    }

    const bumping = new Set<Package>(changed);
    /** **`'changed'` with no bump is not a narrowing, because there is nothing left to narrow.** An
     *  explicit `rman version <v>` puts *every* eligible package into `changeByPackage` (see
     *  `getPlan`), and a group's members are drawn from `eligible` alone - so `changed` already
     *  holds all of them and no cascade could add one. Measured while wiring `version.cascade`: a
     *  declared cascade consulted here is dead code, and the spec written for it asserted a reason
     *  string that never renders. */
    const cascade = bump ? this.cascadeFor(members, bump) : 'changed';
    if (cascade === 'group') {
      for (const m of members) bumping.add(m);
    } else if (cascade === 'dependents') {
      const worklist = [...changed];
      while (worklist.length) {
        const cur = worklist.pop()!;
        for (const m of members) {
          if (bumping.has(m)) continue;
          if (m.dependencies.includes(cur) && !this.rangeVerdict(m, cur, to)) {
            bumping.add(m);
            worklist.push(m);
          }
        }
      }
    }

    /** Why a member with no commits of its own is being bumped. `'group'` reaches members that
     *  depend on nothing at all, so calling those a "dependent" was simply untrue. */
    /* `bump` is always set where this string is *read*: a member reaches it only through
     * `own?.reason ?? inherited`, and the one path with no bump - an explicit version - gives every
     * member an `own.reason` of its own (`explicit version <v>`). So there is no
     * `a undefined change` to guard against here. Checked rather than assumed, because the
     * template reads as though there were. */
    const inherited =
      cascade === 'group' ? `in-group member of a ${bump} change` : `in-group dependent of a ${bump} change`;
    for (const m of members) {
      if (bumping.has(m)) {
        const own = changeByPackage.get(m.name);
        entries.set(m.name, {
          package: m,
          groupKey: key,
          group: label,
          status: 'bump',
          from: m.version,
          to,
          reason: [own?.reason ?? inherited, jumped].filter(Boolean).join('; '),
        });
      } else {
        entries.set(m.name, { package: m, groupKey: key, group: label, status: 'no-change', from: m.version });
      }
    }
  }

  /**
   * A package depending on another group's bumped package always receives its scheme's **smallest**
   * bump, computed from its *own* group's current ceiling (the highest `to`/version among its group
   * right now) - never the source's version, and never the source's bump. Runs as a worklist until
   * nothing new is affected, since bumping one package can itself cross into a third group, and so
   * on; never touches a same-group dependent that `cascade` deliberately left alone.
   *
   * The smallest regardless of ecosystem, and not by oversight: nothing about the dependent changed
   * except the reference it carries, so there is nothing for a larger bump to describe. Which bump
   * *is* the smallest is the scheme's to say (`smallestBump`) - `patch` under semver, `revision` for
   * a four-part scheme. A planner for which a changed dependency is not a release at all overrides
   * this to do nothing.
   */
  protected rippleCrossGroup(
    packages: Package[],
    entries: Map<string, VersionPlanService.Entry>,
    preid: string | undefined,
    published: ReadonlyMap<string, readonly string[]> = new Map(),
  ): void {
    const worklist = [...entries.values()].filter(e => e.status === 'bump');
    while (worklist.length) {
      const source = worklist.shift()!;
      for (const pkg of packages) {
        const entry = entries.get(pkg.name)!;
        /** A skipped package stays skipped: it is out of the release on purpose (not published, or
         *  dirty under `--ignore-dirty`), and a dependency moving does not change that. */
        if (entry.status === 'bump' || entry.status === 'skip' || entry.groupKey === source.groupKey) continue;
        if (!pkg.dependencies.includes(source.package)) continue;
        /** Its range still takes the new version, so nothing it publishes is out of date; one that
         *  does not is refused by `checkKeptRanges`, after every bump is known. */
        if (this.rangeVerdict(pkg, source.package, source.to!)) continue;

        /** The group always contains `pkg` itself, so there is always at least one version here -
         *  the `!` below is for the type, not for a case that can happen. */
        const groupMembers = packages.filter(p => entries.get(p.name)!.groupKey === entry.groupKey);
        const groupPreid = preid ?? this.declaredPreid(groupMembers, entry.group ?? entry.groupKey);
        const scheme = pkg.versionScheme;
        const bump = scheme.smallestBump();
        const current = scheme.highestVersion(groupMembers.map(p => entries.get(p.name)!.to ?? p.version))!;
        const planned = scheme.next(current, bump, { preid: groupPreid });
        /** The registry's highest counts as part of the ceiling, as it does in `computeGroupPlan`. */
        const taken = this.registryCeiling(groupMembers, scheme, groupPreid, published, planned);
        const groupCeiling = taken ? scheme.highestVersion([current, taken])! : current;
        const next: VersionPlanService.Entry = {
          ...entry,
          status: 'bump',
          to: scheme.next(groupCeiling, bump, { preid: groupPreid }),
          reason: `depends on ${source.package.name}@${source.to}`,
        };
        entries.set(pkg.name, next);
        worklist.push(next);
      }
    }
  }

  /**
   * The highest version any of `members` already has on its registry, among those a bump on this
   * line could land on - releases, and prereleases under `preid` when there is one - or `undefined`
   * when there are none.
   *
   * @param planned - The version the commits alone ask for. Unused here; an override may count only
   *   the published versions that compete with it.
   */
  /* **Why a computed version is checked against the registry at all.** Reported from peacox-ui: the
   * last tag was `@panates-prv/peacox-ui@0.9.24` and breaking commits since planned 1.0.0 for both
   * packages of the lockstep group - but GitHub Packages already had `peacox-icons@1.0.0`, an
   * untagged publish from a month earlier. `publish` would have answered `up-to-date` for icons and
   * shipped ui 1.0.0 peering `^1.0.0` onto the stale package. The user's rule: the base of the bump is
   * the higher of the tag's version and the registry's highest, so the plan goes to 2.0.0 and its
   * reason says why. This is not question B leaking into A - which packages changed is still the
   * tags' answer; the registry only rules out numbers that are taken.
   *
   * **Releases always count, other prerelease lines never do.** Counting a `2.1.0-beta.3` against a
   * stable patch would turn `2.0.1` into `2.1.0`; ignoring a stable `1.0.0` against a beta would plan
   * `1.0.0-beta.0` below a release that already exists. */
  protected registryCeiling(
    members: readonly Package[],
    scheme: VersionScheme,
    preid: string | undefined,
    published: ReadonlyMap<string, readonly string[]>,
    planned: string,
  ): string | undefined {
    void planned;
    const onLine = members
      .flatMap(m => published.get(m.name) ?? [])
      .filter(v => scheme.isValid(v) && (!scheme.isPrerelease(v) || (!!preid && scheme.prereleaseId(v) === preid)));
    return scheme.highestVersion(onLine);
  }

  /**
   * A monorepo root is never published on its own, but its version is still the repository's release
   * identity - what a GitHub Release is named after. How it's computed depends on how many version
   * lines the repo has, derived rather than configured (see `usesCalendarVersion`):
   *
   * - **One group**: the root simply follows it, so the repo and its packages share one number.
   * - **Several groups** (or a repo already on calendar): a calendar version (`2026.9.15-1430`).
   *   There is no meaningful shared number to report - the old "highest version among the groups"
   *   rule would leave the root standing still whenever a *lower* line released, so a release could
   *   happen with no identity of its own, and a semver-looking identity would anyway claim something
   *   untrue about packages sitting on entirely different lines.
   *
   * Reports `'no-change'` (not `'bump'`) when nothing in the repository changed at all.
   */
  protected buildRootEntry(
    repository: Repository,
    memberEntries: VersionPlanService.Entry[],
    context: { groupCount: number; lastReleaseVersion?: string; now: () => Date },
  ): VersionPlanService.Entry {
    const root = repository.rootPackage;
    if (releasesPerGroup(root)) return this.buildFollowingRootEntry(repository, memberEntries, context);
    const anyBumped = memberEntries.some(e => e.status === 'bump');
    if (!anyBumped) {
      return { package: root, groupKey: ROOT_GROUP_KEY, group: 'root', status: 'no-change', from: root.version };
    }
    const calendar = usesCalendarVersion({
      groupCount: context.groupCount,
      rootVersion: root.version,
      lastReleaseVersion: context.lastReleaseVersion,
    });
    const finalVersions = memberEntries.map(e => e.to ?? e.from);
    const to = calendar
      ? formatCalendarVersion(context.now())
      : (root.versionScheme.highestVersion(finalVersions) ?? root.version);
    return {
      package: root,
      groupKey: ROOT_GROUP_KEY,
      group: 'root',
      status: 'bump',
      from: root.version,
      to,
      reason: calendar
        ? 'repository release identity - several version lines, so no shared number to report'
        : 'informational - monorepo root is never published on its own',
    };
  }

  /**
   * The root's entry when the repository releases per group (`.rmanrc "githubRelease.perGroup"`):
   * the version of the group it follows (`followedGroupKey`), `'no-change'` when that group does
   * not move this run, and `'error'` when the setting cannot hold - a repository already on
   * calendar releases, a missing or unknown `githubRelease.latest`, or a moving group whose members
   * would be tagged under several names.
   */
  /* **`'no-change'` when only another group moves**, and that is what keeps the run apart from a
   * calendar root: a gateway-only release leaves the driver's number, and the root following it,
   * where they are. Reporting `'bump'` with `from == to` would reach the root commit with nothing
   * to commit, which is how a second calendar run in one minute already fails.
   *
   * **A calendar repository is refused, not converted.** Going back to semver lowers the root's
   * version (`2026.9.15-1430` to `1.4.0`), the decrease `usesCalendarVersion` makes sticky.
   *
   * The checks are made here, in the plan, so `version` stops before it writes or tags anything;
   * `github-release` asks the same functions and would refuse the same things only after the tags
   * were out. */
  protected buildFollowingRootEntry(
    repository: Repository,
    memberEntries: VersionPlanService.Entry[],
    context: { lastReleaseVersion?: string },
  ): VersionPlanService.Entry {
    const root = repository.rootPackage;
    const base = { package: root, groupKey: ROOT_GROUP_KEY, group: 'root', from: root.version };
    const fail = (reason: string): VersionPlanService.Entry => ({ ...base, status: 'error', reason });
    if (
      isCalendarVersion(root.version) ||
      (context.lastReleaseVersion && isCalendarVersion(context.lastReleaseVersion))
    ) {
      return fail(
        '"githubRelease.perGroup" cannot take a repository off calendar releases - its root version ' + 'would go down',
      );
    }
    let followed: string;
    try {
      followed = followedGroupKey(root, this.versionGroupKeys(repository));
    } catch (e: any) {
      return fail(e.message);
    }

    const bumpedByGroup = new Map<string, VersionPlanService.Entry[]>();
    for (const entry of memberEntries) {
      if (entry.status !== 'bump') continue;
      const list = bumpedByGroup.get(entry.groupKey);
      if (list) list.push(entry);
      else bumpedByGroup.set(entry.groupKey, [entry]);
    }
    for (const [key, entries] of bumpedByGroup) {
      try {
        groupReleaseTag(
          entries.map(e => e.package),
          entries[0]!.to!,
        );
      } catch (e: any) {
        return fail(`group "${groupNameOf(key)}": ${e.message}`);
      }
    }

    const moving = bumpedByGroup.get(followed);
    if (!moving) return { ...base, status: 'no-change' };
    return {
      ...base,
      status: 'bump',
      to: root.versionScheme.highestVersion(moving.map(e => e.to!)) ?? root.version,
      reason: `follows the "${groupNameOf(followed)}" group - "githubRelease.perGroup"`,
    };
  }
}

/** Types used by {@link VersionPlanService}. */
export namespace VersionPlanService {
  /**
   * How far into its own group a bump reaches - `VersionPlanService.cascade`'s answer, per bump.
   *
   * - `'changed'` - only the members with commits of their own.
   * - `'dependents'` - those, plus every in-group package that (transitively) depends on one.
   * - `'group'` - every member, changed or not.
   */
  export type Cascade = 'changed' | 'dependents' | 'group';

  /** What was found for one package before groups are resolved: the bump its own commits ask for
   *  (in its scheme's names, or `undefined` when an explicit version makes the question moot) and
   *  why, which becomes the plan entry's `reason`. */
  export interface Change {
    /** The bump the commits ask for, in the scheme's own names. Absent under an explicit version. */
    bump?: string;
    /** Why the package changed, e.g. `changed since v1.2.0`. */
    reason: string;
  }

  /** Options of `VersionPlanService.getPlan`. The inherited fields select packages by name,
   *  platform and dependency edge. */
  export interface Options extends PackageFilterOptions {
    /** One of the root scheme's own `bumpNames` (applied to every group that has real changes) or a
     *  concrete version it recognizes (the new version of every group with an eligible package,
     *  changed or not) - either way, this replaces auto-detection entirely. Omit to auto-detect the
     *  bump per group from conventional-commit subjects since each package's/group's last release
     *  tag. */
    bump?: string;
    /** A package with uncommitted local changes is excluded from bumping (status `'skip'`)
     *  instead of aborting the whole plan (status `'error'`). Default false. */
    ignoreDirty?: boolean;
    /** Makes every computed bump a prerelease (`1.2.3` → `1.3.0-beta.1` for a `minor`, say)
     *  tagged with this identifier, instead of a normal release - same idea as
     *  `npm version <type> --preid <name>`. A group already sitting on a matching prerelease (same
     *  identifier) just has its prerelease counter incremented instead of jumping to a new base
     *  version - see `VersionScheme.next`. Has no effect when `bump` is an explicit semver version
     *  rather than a keyword (there's no bump left to "pre-fix" at that point).
     *
     *  A new prerelease line starts at `.1`. Switching to another identifier keeps the version when
     *  it already holds the change (`2.19.0-alpha.2` → `2.19.0-beta.1`) and moves it on when it does
     *  not (a breaking change: `3.0.0-beta.1`). Default: the group's `.rmanrc "version.preid"`. */
    preid?: string;
    /** Clock behind a monorepo root's calendar release version - injectable so tests are
     *  deterministic. Default `() => new Date()`. */
    now?: () => Date;
  }

  /** One package's outcome in a version plan - see `getPlan`. */
  export interface Entry {
    /** The package this entry is about. */
    package: Package;
    /** Internal group identity packages are batched by (not for display) - see `resolveGroupKey`. */
    groupKey: string;
    /** Human-readable group name: `'default'` for the implicit repo-wide group, the configured
     *  name for a named `group`, or the package's own name when it isn't grouped with anyone. */
    group: string;
    /** `'bump'` to write `to`, `'no-change'` when nothing calls for a release, `'skip'` when the
     *  package is left out on purpose (not versioned, or dirty under `ignoreDirty`), `'error'` when
     *  the run must not go ahead. */
    status: 'bump' | 'skip' | 'error' | 'no-change';
    /** The package's current version, from its manifest. */
    from: string;
    /** The version this package would receive. Set for `'bump'`, and for an `'error'` entry that
     *  earned one (a package with uncommitted changes). **Never** set for `'skip'`. So `status`,
     *  not `to`, is what decides whether something is applied. */
    /* An `'error'` entry gets one because a package with uncommitted changes aborts the run, and
     * `--show` exists to say what it would get. Never for `'skip'`: `--ignore-dirty` proceeds to
     * write, and a version beside an excluded package would name one it is not getting. */
    to?: string;
    /** Human-readable explanation - e.g. why a package was skipped, or why it's being bumped
     *  despite having no commits of its own (a dependency of it changed elsewhere). */
    reason?: string;
  }

  /**
   * The planner the application's platforms contribute.
   *
   * @throws Error when no registered platform contributes one - name one in `.rmanrc "platforms"`
   * or reach it through `extends`.
   */
  /* No fallback to a built-in default: `Manifest` and `Workspace` can degrade honestly (a package
   * named after its directory, a repository that is its own single package), but there is no
   * version plan that is merely a diminished one - a wrong cascade or a wrong boundary reports a
   * release that is plausible and untrue. */
  export function getPlanner(app: RmanApplication): VersionPlanService {
    const planner = app.versionPlanner;
    if (!planner) {
      throw new Error(
        'No version planner is registered, so no version plan can be computed. Name a technology ' +
          'that contributes one in .rmanrc "platforms", or reach it through "extends" - "rman:node" ' +
          'for a Node repository, which is laid down by default unless presets were turned off.',
      );
    }
    return planner;
  }
}

/** Widest reach first - what `cascadeFor` walks when a group's members answer differently. */
const CASCADE_WIDEST_FIRST = ['group', 'dependents', 'changed'] as const satisfies VersionPlanService.Cascade[];

/** What one commit says happened, with no reference to any version format - `VersionScheme.bumpFor`
 *  turns it into a number's movement. Everything unrecognized is a `'fix'`: something changed, so
 *  the smallest release is still warranted. */
function kindOf(commit: CommitInfo): ChangeKind {
  const parsed = ConventionalCommitsService.parseSubject(commit.subject);
  if (parsed?.breaking || ConventionalCommitsService.hasBreakingChangeFooter(commit.body)) return 'breaking';
  return parsed?.type === 'feat' ? 'feature' : 'fix';
}
