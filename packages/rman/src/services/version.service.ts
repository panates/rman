import fs from 'node:fs';
import path from 'node:path';
import type { Package } from '../core/classes/package.js';
import type { Repository } from '../core/classes/repository.js';
import { Service } from '../core/classes/service.js';
import { ConfigInterpolator } from '../core/config/config-interpolator.js';
import { Manifest } from '../core/interfaces/manifest.js';
import type { RunStepValue } from '../core/interfaces/run-step.js';
import type { ConfigScope } from '../interfaces/config-scope.interface.js';
import { GitHelper } from '../utils/git.js';
import { ROOT_SELECTOR } from '../utils/package-filter.js';
import { isCalendarVersion, releasesPerGroup, repositoryReleaseTag } from '../utils/release-version.js';
import { groupKeyOf, versionLineCount } from '../utils/version-group.js';
import { stampVersionLabel } from '../utils/version-stamp.js';
import { ChangeHashService } from './change-hash.service.js';
import { changelogGroupBy } from './changelog.service.js';
import { RunService } from './run.service.js';
import { VersionPlanService } from './version-plan.service.js';

/**
 * Applying a version plan: the writes. Every manifest edit, dependency-range refresh, stamp,
 * commit and tag lives here; **what** to write is `VersionPlanService`'s answer. Reach it with
 * `app.getService('version')`.
 */
/* Nothing here knows what a `package.json` is, names an npm script, or runs a command: the version
 * goes through `Manifest`/`Plugin`'s manifest members, refreshing a sibling's dependency range goes through
 * the same provider, and the lifecycle hooks around the write go through
 * `RunService.runLifecycleSlot` - this module only supplies the `.rmanrc version.<slot>` fallback,
 * which is its own config. What is left is git, that config, and the version stamps.
 *
 * A service class - see `ListService` for the shape and `Service` for the three measured
 * consequences a namespace had.
 *
 * **Only `applyPlan` became a method**, because only it takes a repository. `buildCommitMessage`,
 * `stampDockerfile`, `stampSourceFiles` and `normalizeScriptValue` take a `Package` or nothing and
 * stay functions on the namespace below - the same rule that leaves `ChangeHashService` a namespace
 * entirely.
 *
 * **Declared before the namespace**, which TypeScript requires: the other order is
 * `A namespace declaration cannot be located prior to a class with which it is merged`. */
export class VersionService extends Service {
  /**
   * Writes every `'bump'` entry's new version into its own manifest (and refreshes any other bumped
   * package's dependency range on it), runs that package's own version-lifecycle hooks or its
   * `.rmanrc version.before`/`.exec`/`.after` around the write, then commits and tags **once per
   * group**. Pushes only when `options.push` is set - same as a plain `npm version`, this never
   * reaches the network on its own otherwise.
   *
   * Only `'bump'` entries are written. A monorepo root's entry is not a release: its version is
   * written and committed alone, with no package in the commit.
   *
   * For each bumped package, in this order: the `before` hook; the new version and the sibling
   * ranges in the manifest; the `exec` hook; the manifest saved; the Dockerfile
   * `org.opencontainers.image.version` label and the `.rmanrc "version.stamp"` files rewritten; the
   * `after` hook.
   *
   * Then the commits, in this order:
   *
   * 1. In a monorepo whose root version moved, `chore: sync root version to <version>` with the root
   *    manifest (and the root's changelog when no group commit carries it).
   * 2. One commit per group, holding the group's manifests, the files stamped for them and, with
   *    `options.changelog`, their changelog files. Each commit gets the group's tags; a tag that
   *    already exists is kept and reported with `created: false`.
   * 3. The repository release tag, last, so it sits on HEAD. On a calendar root version it is always
   *    a new tag. On a semver one it is added only when no group tag already has that name. There is
   *    none under `githubRelease.perGroup`.
   *
   * @returns What was written, committed, tagged and pushed.
   * @throws Error before anything is written when an entry's status is `'error'`, naming each such
   * package and its reason.
   * @throws Error before anything is written when a `version.stamp` file exists but holds no
   * version its ecosystem can rewrite, unless the entry is `optional`.
   * @throws Error when the calendar release tag already exists (a second release in the same
   * minute).
   * @throws Error when a hook, `git commit` or `git tag` fails. Files written so far stay on disk.
   * @throws Error when the push fails. Nothing was pushed then; the message lists the local commits
   * and tags and the command to push them.
   *
   * @example
   * ```ts
   * const plan = await VersionPlanService.getPlanner(app).getPlan(repository);
   * const result = await app.getService('version').applyPlan(plan, { changelog: true });
   * console.log(result.tags.map(t => t.name));
   * ```
   */
  /* The hooks run through the `hook` closure below. Once per group, so independently-versioned
   * groups each get their own clean commit/tag rather than one entangled commit spanning unrelated
   * version lines. */
  async applyPlan(
    plan: VersionPlanService.Entry[],
    options: VersionService.ApplyOptions = {},
  ): Promise<VersionService.ApplyResult> {
    const repository = this.repository;
    const errors = plan.filter(e => e.status === 'error');
    if (errors.length) {
      throw new Error(
        `The version plan has ${errors.length} entr${errors.length === 1 ? 'y' : 'ies'} that cannot be versioned: ` +
          errors.map(e => `${e.package.name} (${e.reason ?? 'error'})`).join(', '),
      );
    }
    const git = new GitHelper({ cwd: repository.dirname });
    // The root's own entry is only ever a real package to write/commit like any other when this
    // *isn't* a monorepo (see `getPlan`) - in a monorepo it's the separate, purely informational
    // entry handled below instead, since it's never published on its own.
    const isRealEntry = (e: VersionPlanService.Entry) => !(repository.monorepo && e.package === repository.rootPackage);
    const bumped = plan.filter(e => e.status === 'bump' && isRealEntry(e));
    /** Keyed by package, not by name: what a manifest calls a sibling is the ecosystem's business,
     *  and the provider doing the rewrite is the thing that knows. */
    const bumpedVersions = new Map(bumped.map(e => [e.package, e.to!] as const));
    /** Repo-relative paths of every file stamped with the new version below (a Dockerfile label, a
     *  source constant), so each lands in the same commit as the bump that made it stale - keyed by
     *  package, the way `changelogFileByPackage` is. */
    const stampedByPackage = new Map<string, string[]>();

    /**
     * Every `version.stamp` entry is checked **before the first write**.
     *
     * "This file names no version I can rewrite" is a *configuration* mistake, knowable without
     * touching anything - and finding it mid-loop left the tree torn: the manifest already bumped
     * on disk, no commit, no tag (measured, exit 1 with `package.json` at the new version). A
     * pre-flight costs one extra read per listed file and turns that into a clean refusal.
     */
    for (const entry of bumped) assertStampable(entry.package, entry.to!);

    /** One for the whole run: it carries no per-package state, and `defer(...)`'s bookkeeping is
     *  per call. */
    const interpolator = new ConfigInterpolator();

    for (const entry of bumped) {
      const pkg = entry.package;
      /** The scope these hooks are evaluated against - the only place `${{ pkg.targetVersion }}`
       *  can mean anything, and the reason `DEFERRED_PATHS` left them raw until now. */
      const scope = repository.configScope(pkg, { targetVersion: entry.to! });
      /**
       * One slot of the version lifecycle. This module contributes only the *fallback* - its own
       * `.rmanrc version.<slot>`, evaluated here because these three paths are in `DEFERRED_PATHS`
       * and `${{ pkg.targetVersion }}` exists nowhere else. Whether the package's own declaration
       * pre-empts it, and running the thing, are `RunService`'s (`runLifecycleSlot`), so nothing
       * here names a script, a file, or a shell.
       */
      const hook = (slot: 'before' | 'exec' | 'after') =>
        RunService.runLifecycleSlot(
          pkg,
          VERSION_LIFECYCLE,
          slot,
          RunService.normalizeScriptValue(
            this.resolveHook(interpolator, pkg.config?.version?.[slot], slot, scope),
            `version.${slot}`,
            /** A version hook runs for one package around its own version write - there is no
             *  package graph here to wait on, so `topo` is refused rather than silently ignored. */
            { topo: false },
          ),
          { stdio: options.hookOutput === 'stderr' ? 'stderr' : 'inherit' },
        );
      await hook('before');
      /** Through the manifest, not through a `package.json` field: where a version is written is
       *  the provider's business (see `Plugin`'s manifest members), and this is the one place rman changes
       *  it. */
      pkg.manifest.version = entry.to!;
      /** Which fields hold a sibling reference, and what a reference even looks like, is the
       *  ecosystem's - npm's four fields and its `"workspace:"` protocol used to be spelled out
       *  here. See `Plugin.updateDependencyVersions`. */
      if (pkg.config?.version?.dependentRanges === 'keep') VersionService.raiseKeptFloors(pkg, bumpedVersions);
      else Manifest.updateDependencyVersions(pkg, bumpedVersions);
      await hook('exec');
      /** Files the provider changed beside the manifest (a Cargo workspace's members and lockfile)
       *  ride the same commit as the stamped ones. */
      const alongside = pkg.writeManifest();
      // Before the `after` hook, so a script reacting to the bump sees the whole new state.
      const stamped = [
        ...alongside,
        VersionService.stampDockerfile(pkg, entry.to!),
        ...VersionService.stampSourceFiles(pkg, entry.to!),
      ].filter((f): f is string => !!f);
      if (stamped.length) {
        stampedByPackage.set(
          pkg.name,
          stamped.map(f => path.relative(repository.dirname, f)),
        );
      }
      await hook('after');
    }

    /** A kept package left out of versioning (`publish.skip`) still has its ranges moved where one
     *  no longer accepts a sibling, or npm workspaces would install that sibling from the registry
     *  instead of linking it. It takes no version, so its manifest rides the root's sync commit. */
    const movedOnly: string[] = [];
    for (const entry of plan) {
      const pkg = entry.package;
      if (entry.status !== 'skip' || pkg.config?.version?.dependentRanges !== 'keep') continue;
      let changed = false;
      for (const dep of pkg.dependencies) {
        const version = bumpedVersions.get(dep);
        if (!version || dep.versionScheme.isPrerelease(version)) continue;
        for (const ref of Manifest.referencesTo(pkg, dep.name, version)) {
          if (ref.accepts || !ref.rewritten) continue;
          Manifest.setReference(pkg, ref.field, dep.name, ref.rewritten);
          changed = true;
        }
      }
      if (changed) {
        const alongside = pkg.writeManifest();
        movedOnly.push(...[pkg.manifestFileName, ...alongside].map(f => path.relative(repository.dirname, f)));
      }
    }

    const rootEntry = repository.monorepo ? plan.find(e => e.package === repository.rootPackage) : undefined;
    const rootAlongside: string[] = [];
    if (rootEntry?.status === 'bump') {
      repository.rootPackage.manifest.version = rootEntry.to!;
      rootAlongside.push(...repository.rootPackage.writeManifest().map(f => path.relative(repository.dirname, f)));
    }

    /** Written before the per-group commits below so each group's changelog file lands in the
     *  *same* commit as its version bump, rather than needing a separate `changelog --write` run.
     *  Bounded by each package's own *pre-bump* tag (the same one `getPlan` measured "changed
     *  since" from - see `expandTag`) rather than `changelog`'s own default auto-detection (an npm
     *  registry lookup, falling back to not-yet-pushed commits) - that boundary can drift from the
     *  one `version` itself just used, and the not-yet-pushed fallback needs a configured remote
     *  `version` never required at all. Falls back to `changelog`'s own default only when this
     *  package genuinely has no prior tag (a first-ever release). */
    const changelogFileByPackage = new Map<string, string>();
    /**
     * Every entry the changelog is written for - which, unlike `bumped`, **includes a monorepo's
     * root**.
     */
    /* **Without the root, a repository-wide commit is documented nowhere.** `ChangelogService`
     * attributes a commit touching more than half the packages to the root instead of repeating it
     * in all of them (`ownersOf`/`BROAD_COMMIT_THRESHOLD`) - and the root was excluded here, so
     * that commit reached no file at all. Measured on `panates/sqb`'s 6.0.11: the one commit in the
     * range touched all 17 packages, every package's entry was therefore empty and skipped by
     * `changelog.service.ts`'s `!ownCommits.length` guard, and the release shipped with two
     * changelogs updated out of seventeen and the change itself recorded in none of them.
     *
     * The two rules have to agree about who owns a broad commit, and the attribution is the one
     * worth keeping: repeating an identical line in seventeen files is what the threshold exists to
     * avoid. So the root gets its changelog written, and the repository has one file that says what
     * a release contained repository-wide.
     *
     * **`bumped` stays as it is.** It drives the manifest writes, the stamps and `updated`, and a
     * monorepo root's version is informational - writing it as a release would be the thing
     * `isRealEntry` exists to prevent. This is a different question with a different answer. */
    const changelogTargets = plan.filter(e => e.status === 'bump');
    if (options.changelog) {
      /** **One call per file, not one per package.** Under `changelog.groupBy: 'group'` a group's
       *  members share one file, so calling per package would prepend that group's entry once per
       *  member - the same release written into the file three times. */
      for (const target of changelogCalls(repository, changelogTargets)) {
        const entry = target.entries[0];
        /** **The root is addressed structurally, never by name.** A glob does not match a
         *  monorepo's root, so `scope: entry.package.name` would select nothing for it - the same
         *  vocabulary `--scope /` and `.rmanrc`'s `"[/]"` already use. */
        const scope = target.entries.map(e =>
          repository.monorepo && e.package === repository.rootPackage ? ROOT_SELECTOR : e.package.name,
        );
        /** Every member of a group releases at the same version off the same tag, so any of them
         *  answers for the boundary - see `applyPlan`'s own per-group tag set. */
        const fromTag = ChangeHashService.expandTag(entry.package, entry.from);
        const from = (await git.tagExists(fromTag)) ? fromTag : undefined;
        const changelogEntries = await this.app.getService('changelog').generateToFile({
          scope,
          fromRoot: true,
          from,
          // The tag for this release doesn't exist yet (it's created below), so changelog's own
          // tag-derived version would resolve to the *previous* release and label the entry with it.
          version: entry.to,
          // version doesn't consult "publish.skip" at all (a package can still be meaningfully
          // versioned/changelogged without ever being published) - this entry was already decided
          // to bump, so its folded-in changelog shouldn't then be silently dropped by that flag.
          includeSkipped: true,
        });
        /** Recorded against **every** package the call covered, not against the entry's own
         *  `package` - a group's file sits at the repository root, so keying it by that would file
         *  the group's changelog under the root and leave the group commit without it. */
        for (const ce of changelogEntries) {
          const file = path.relative(repository.dirname, ce.file);
          for (const e of target.entries) changelogFileByPackage.set(e.package.name, file);
        }
      }
    }

    /** The root's own informational version write isn't part of any group's release, but still
     *  needs to land in *some* commit rather than being left as an uncommitted local edit. Committed
     *  *before* the group commits, so the last commit this makes is always a tagged release commit -
     *  otherwise the tag sits one commit behind HEAD and every `git tag --points-at HEAD` consumer
     *  (CI capturing the tag it just released, say) comes up empty in a monorepo. */
    const commits: VersionService.Commit[] = [];
    const tagged: VersionService.Tag[] = [];

    if (rootEntry?.status === 'bump') {
      const message = `chore: sync root version to ${rootEntry.to}`;
      /** The root's own `CHANGELOG.md` rides along here, for the same reason its manifest does:
       *  it belongs to no group, so no group commit would carry it and it would be left behind as
       *  an uncommitted edit that `publish` then reads as a dirty tree. */
      const files = [
        path.relative(repository.dirname, repository.rootPackage.manifestFileName),
        ...rootAlongside,
        ...movedOnly,
      ];
      const rootChangelog = changelogFileByPackage.get(repository.rootPackage.name);
      /** **Unless a group commit below is already carrying it**, which is the ordinary case under
       *  `changelog.groupBy: 'group'`: the root is a member of the default group, so its file *is*
       *  the group's. Committed here it would land one commit before the tag, leaving
       *  `git show <tag>` without the notes for the release that tag names. */
      const claimedByGroup = new Set(bumped.map(e => changelogFileByPackage.get(e.package.name)));
      if (rootChangelog && !claimedByGroup.has(rootChangelog)) files.push(rootChangelog);
      const sha = await git.commit(files, message);
      /** No packages: this commit carries the root's informational version and nothing releasable,
       *  which is why `updated` does not count it either. */
      commits.push({ sha, message, packages: [] });
    }

    /** With no root commit - the root follows another group under `githubRelease.perGroup` -
     *  those manifests ride the first group commit instead, or `publish` would find them dirty
     *  after the tags are out. */
    const orphanMoved = rootEntry?.status === 'bump' ? [] : movedOnly;
    const byGroup = new Map<string, VersionPlanService.Entry[]>();
    for (const entry of bumped) {
      const list = byGroup.get(entry.groupKey);
      if (list) list.push(entry);
      else byGroup.set(entry.groupKey, [entry]);
    }
    for (const [, groupEntries] of byGroup) {
      /** A **set**: the members of a group share one changelog file under
       *  `changelog.groupBy: 'group'`, and `git commit` given the same path twice is a needless
       *  way to find out whether it minds. */
      const files = new Set(groupEntries.map(e => path.relative(repository.dirname, e.package.manifestFileName)));
      for (const f of orphanMoved.splice(0)) files.add(f);
      for (const e of groupEntries) {
        const changelogFile = changelogFileByPackage.get(e.package.name);
        if (changelogFile) files.add(changelogFile);
        for (const f of stampedByPackage.get(e.package.name) ?? []) files.add(f);
      }
      const message = VersionService.buildCommitMessage(repository, groupEntries, options.message);
      const sha = await git.commit([...files], message);
      commits.push({ sha, message, packages: groupEntries.map(e => e.package.name) });
      const tags = new Set(groupEntries.map(e => ChangeHashService.expandTag(e.package, e.to!)));
      for (const tag of tags) {
        const exists = await git.tagExists(tag);
        if (!exists) await git.createTag(tag);
        tagged.push({ name: tag, created: !exists, group: groupEntries[0]!.group });
      }
    }

    /** The repository release tag `github-release` looks for (`repositoryReleaseTag`), on top of the
     *  per-group ones. On a calendar version it is always a name of its own. On a semver one it is
     *  usually the group's own tag already (same version, same commit), and then nothing is added -
     *  a second name would only be noise in every existing repo's tag space; it is created only when
     *  the members' tags are named otherwise (`{name}@*`). Created last, so it lands on HEAD rather
     *  than behind whichever group happened to be committed last. None at all when the repository
     *  releases per group (`releasesPerGroup`): each group's own tag names its release. */
    if (rootEntry?.status === 'bump' && !releasesPerGroup(repository.rootPackage)) {
      const releaseTag = repositoryReleaseTag(repository.rootPackage, rootEntry.to!);
      const exists = await git.tagExists(releaseTag);
      if (isCalendarVersion(rootEntry.to!)) {
        if (exists) {
          throw new Error(
            `Release tag "${releaseTag}" already exists - a second release within the same minute. ` +
              'Wait a moment and run again.',
          );
        }
        await git.createTag(releaseTag);
        tagged.push({ name: releaseTag, created: true, release: true });
      } else if (!tagged.some(t => t.name === releaseTag)) {
        if (!exists) await git.createTag(releaseTag);
        tagged.push({ name: releaseTag, created: !exists, release: true });
      }
    }

    const pushed = !!options.push && bumped.length > 0;
    if (pushed) {
      /** Every tag this release names, including one that was already there: it is this release's
       *  tag all the same, and a remote that lacks it is missing part of the release. */
      const tags = tagged.map(t => t.name);
      try {
        await git.push({ tags });
      } catch (e: any) {
        throw new Error(
          `${e.message}\n\n` +
            `  Nothing was pushed - the branch and its tags go up together or not at all. Left behind ` +
            `locally: ${commits.map(c => c.sha).join(', ') || 'no commit'}` +
            (tags.length ? `, tagged ${tags.join(', ')}` : '') +
            `.\n  Once the cause is fixed, push them with: git push --atomic origin HEAD ${tags.join(' ')}`.trimEnd(),
          { cause: e },
        );
      }
    }
    return { entries: plan, updated: bumped, commits, tags: tagged, pushed };
  }

  /**
   * Evaluates one `version.<slot>` hook against `scope`, which binds `pkg.targetVersion`: the first
   * pass resolves the hook, and a second resolves what `defer(...)` in it left for later.
   */
  /* **Wrapped in `{ [slot]: value }` before either pass.** The marks pass one leaves for pass two
   * live on the object or list holding a deferred value, so a hook that is a bare string has
   * nowhere to carry one - and `resolveDeferred` handed a bare string interpolates it outright,
   * which would evaluate a second time the literal `${{` a `${{ "${{" }}` escape produced.
   *
   * `at` is what tells a step function from a value one: without it a function here was called
   * while the hook was being prepared. */
  protected resolveHook(
    interpolator: ConfigInterpolator,
    value: unknown,
    slot: 'before' | 'exec' | 'after',
    scope: ConfigScope,
  ): unknown {
    const pass1 = interpolator.interpolate({ config: { [slot]: value }, scope, at: ['version'] });
    if (!interpolator.hasDeferred(pass1)) return pass1[slot];
    return interpolator.resolveDeferred({ config: pass1, scope, at: ['version'] })[slot];
  }
}

/** Types used by {@link VersionService}. */
export namespace VersionService {
  /** Options of `VersionService.applyPlan`. */
  export interface ApplyOptions {
    /** Push the resulting commit(s) and tag(s) to the remote once applied. Default false - same
     *  as a plain `npm version`, which never pushes on its own either. The branch and every tag of
     *  the release go up in one atomic push. Nothing is pushed when no package was bumped. */
    push?: boolean;
    /** Overrides `.rmanrc version.commitMessage` (and the built-in default) for every group's
     *  commit this run produces - `{version}` and `{name}` (the packages' names, comma-separated)
     *  are still substituted the same way. A commit whose packages get different versions takes the
     *  message as given, with nothing substituted. */
    message?: string;
    /** Also writes each bumped package's `CHANGELOG.md` (via `ChangelogService.generateToFile`,
     *  scoped to just the packages this run actually bumped) and folds those file changes into the
     *  same per-group commit, instead of requiring a separate `rman changelog --write` run.
     *
     *  A monorepo root whose version moves gets its own changelog too, carried by its sync commit
     *  unless a group commit already carries that file. Under `changelog.groupBy: 'group'` a group's
     *  members share one file, written once. Each entry covers the commits since the package's
     *  pre-bump tag, or `changelog`'s own default boundary when that tag does not exist. */
    changelog?: boolean;
    /** Where the shell steps of `version.before`/`.exec`/`.after` write: `'stderr'` for a caller
     *  whose stdout is a document - `version --yes --json`. Default: the inherited stdout. */
    hookOutput?: 'stdout' | 'stderr';
  }

  /**
   * **What `applyPlan` actually did** - which is not derivable from the plan it was given: the
   * commits (one per group, plus the root's informational one), the tags created or found already
   * there (each group's, and the repository release tag), and whether it pushed.
   */
  /* It used to return that plan, untouched, so the one caller could only re-print the table it had
   * already shown while the commits, the tags and the push stayed silent - the three things a
   * reader does not already know. A `version` run can produce several commits (one per group, plus
   * the root's informational one), tag each group, add a repository release tag, and skip a tag that
   * already existed; none of that is visible from the outside. */
  export interface ApplyResult {
    /** The plan, as given - `'bump'` entries included, so a caller can still relate the rest to it. */
    entries: VersionPlanService.Entry[];
    /** The entries whose manifest was actually written. **Not every `'bump'` entry**: a monorepo
     *  root's is informational, and `updated` is the number worth reporting. */
    updated: VersionPlanService.Entry[];
    /** Every commit made, in order: the monorepo root's sync commit first when there is one, then
     *  one per group. */
    commits: Commit[];
    /** Every tag this run considered, in creation order. `created: false` means it was already
     *  there and left alone - which is a different outcome from having made it. */
    tags: Tag[];
    /** Whether `git push` ran. `false` is the default and the common case. */
    /* Saying so is the point: a release that is committed but not pushed looks identical
     * otherwise. */
    pushed: boolean;
  }

  /** One commit `VersionService.applyPlan` made. */
  export interface Commit {
    /** Short sha. */
    sha: string;
    /** The full commit message. */
    message: string;
    /** The packages whose version this commit carries - empty for the root's informational sync. */
    packages: string[];
  }

  /** One tag `VersionService.applyPlan` created or found. */
  export interface Tag {
    /** The tag name, e.g. `v1.2.0` or `pkg-a@1.2.0`. */
    name: string;
    /** `true` when this run created the tag, `false` when it already existed and was left alone. */
    created: boolean;
    /** True for the repository's own release tag, which belongs to no single package. */
    release?: boolean;
    /** The group whose release commit this tag names - the plan's `group` label. Unset on the
     *  repository's own release tag. */
    group?: string;
  }

  /**
   * The message of one group's release commit.
   *
   * `.rmanrc version.commitMessage` (root-level) when it is set and every package in the commit
   * shares one version - `{version}` is that version, `{name}` the packages' names, comma-separated.
   * Unset, `chore(release): v{version}` while the repository releases along one version line, and
   * `chore(release): <name>@<version>, ...` once it releases along several, so each commit says what
   * it released. A commit spanning different versions always takes that listing form.
   */
  /* **The listing once there is more than one line, because one message per commit cannot then name
   * a release.** Reported from `syncbridge-io/syncbridge-extensions`: nine packages, each its own
   * line, and every release left nine commits reading `chore(release): v2.1.0` - `git log` could not
   * say which commit released which package. One line keeps the old message, so a repository whose
   * packages move together sees no change; the test is `versionLineCount`, the same structural
   * question that makes the tag pattern `{name}@*`, so the commit and its tag name the same thing.
   *
   * Both forms are ones `ConventionalCommitsService.isReleaseCommit` already recognizes - the listing
   * is the cross-group-ripple shape - so no history needed a new matcher. */
  export function buildCommitMessage(
    repository: Repository,
    entries: VersionPlanService.Entry[],
    messageOverride?: string,
  ): string {
    const versions = new Set(entries.map(e => e.to));
    const listing = `chore(release): ${entries.map(e => `${e.package.name}@${e.to}`).join(', ')}`;
    if (versions.size === 1) {
      const template = messageOverride ?? repository.rootPackage.config?.version?.commitMessage;
      const version = entries[0].to!;
      if (typeof template === 'string' && template) {
        const names = entries.map(e => e.package.name).join(', ');
        return template.replace(/\{version\}/g, version).replace(/\{name\}/g, names);
      }
      return versionLineCount(entries[0].package) > 1 ? listing : `chore(release): v${version}`;
    }
    if (messageOverride) return messageOverride;
    return listing;
  }

  /**
   * A `version.<slot>` value: one step, or several to run in sequence - the same shape, and the
   * same function, as `run.<script>.before`/`.exec`/`.after`. `topo` is refused by default here,
   * which is the one way this differs from `RunService`'s.
   */
  /* `topo` is refused because a version hook has no package ordering to join.
   *
   * It used to be a second implementation living here, and it differed in two ways that both had to
   * go. It **joined an array with `' && '`** into one shell line, which a function step cannot be
   * part of and which was not even right for shell steps - `cd x && y` in one process is not two
   * processes. And it **dropped anything it did not recognize**, so a function here was silently
   * never run. (The doc comment also still named `.script`/`.preScript`/`.postScript`, three keys
   * that have been `before`/`exec`/`after` for a long time.) */
  export function normalizeScriptValue(value: unknown, at: string): RunStepValue[] {
    return RunService.normalizeScriptValue(value, at, { topo: false });
  }

  /**
   * Raises the lower bound of each of `pkg`'s ranges on an in-repo dependency to the version that
   * dependency now has - `bumped`'s for one this run moves, its own otherwise. Upper bounds stay;
   * a range that does not accept the version is moved to its shape's next window instead
   * (`^1.1.4` → `^2.0.0`). What `.rmanrc "version.dependentRanges": keep` does for a package
   * released for changes of its own, in place of `Manifest.updateDependencyVersions`.
   */
  /* **Only when the package itself is released**, because that is the only time it can have
   * started using something new: code relying on a newer dependency is a change in the dependent,
   * and a change is what releases it. Left unreleased, the range it published is still true. The
   * floor may end up higher than strictly needed - that errs toward what was built and tested, and
   * the upper bound keeps every consumer installable.
   *
   * A prerelease never raises one: a stable range floored on a beta would no longer install for
   * anyone on stable releases. */
  export function raiseKeptFloors(pkg: Package, bumped: ReadonlyMap<Package, string>): void {
    for (const dep of pkg.dependencies) {
      const version = bumped.get(dep) ?? dep.version;
      if (dep.versionScheme.isPrerelease(version)) continue;
      for (const ref of Manifest.referencesTo(pkg, dep.name, version)) {
        const to = ref.accepts ? ref.raised : ref.rewritten;
        if (to) Manifest.setReference(pkg, ref.field, dep.name, to);
      }
    }
  }

  /**
   * Keeps a package's Dockerfile `org.opencontainers.image.version` label in step with the version
   * just written, returning the absolute path when it actually changed (so the caller can fold it
   * into the same commit) and `undefined` otherwise.
   *
   * The same path `publish --target docker` builds from (`publish.docker.dockerfile`, default
   * `Dockerfile`). Opt out with `.rmanrc "version": { "stampDockerfile": false }`; a package with
   * no Dockerfile, or one that doesn't declare the label, is a no-op either way.
   */
  /* Here rather than in a build script: the label is a *statement of the package's version*, so it
   * belongs to whatever writes that version - which keeps it in the bump commit, leaves the tree
   * clean, and makes it right for anyone building the Dockerfile by hand. A build-time rewrite is
   * both later than it needs to be and invisible to git.
   *
   * Using the path `publish --target docker` builds from means the two can never disagree about
   * which file this is. */
  export function stampDockerfile(pkg: Package, version: string): string | undefined {
    if (pkg.config?.version?.stampDockerfile === false) return undefined;
    const file = path.resolve(pkg.dirname, pkg.config?.publish?.docker?.dockerfile || 'Dockerfile');
    if (!fs.existsSync(file)) return undefined;
    const stamped = stampVersionLabel(fs.readFileSync(file, 'utf-8'), version);
    if (stamped === undefined) return undefined;
    fs.writeFileSync(file, stamped, 'utf-8');
    return file;
  }

  /**
   * Keeps every `.rmanrc "version.stamp"` file's hard-coded version in step with the one just
   * written, returning the absolute paths of the ones that actually changed.
   *
   * **A listed file a package does not have stays a silent no-op** - that is what lets one `"[*]"`
   * declaration cover a repo where only some packages carry one.
   *
   * **A listed file that exists and cannot be stamped throws**, unless its entry is `optional`
   * (`{ file, optional: true }`). The error names the file and, when the package's ecosystem
   * declared none, says so.
   *
   * A file already at `version` is not written and not returned.
   *
   * @throws Error when a listed file exists, is not `optional`, and holds no version that can be
   * rewritten.
   */
  /* Explicitly listed rather than discovered: unlike the OCI Dockerfile label there is no standard
   * saying "this file holds the version".
   *
   * A listed file that cannot be stamped used to be the same silent no-op as a missing file, and
   * the two are not the same thing at all: the second means "not this package", the first means the
   * repository asked for something and did not get it. Measured, and it is the bad kind of quiet - a
   * package listing a file holding `const VERSION` (capital, so the pattern missed it) released a
   * tagged commit with a stale constant and said nothing.
   *
   * *How* a version is declared is the provider's (`ManifestProvider.stampVersion`); *which* files
   * hold one is the repository's, which is why the list is config and the rewrite is a seam. */
  export function stampSourceFiles(pkg: Package, version: string): string[] {
    const stamped: string[] = [];
    for (const entry of readStampEntries(pkg)) {
      const file = path.resolve(pkg.dirname, entry.file);
      if (!fs.existsSync(file)) continue;
      const before = fs.readFileSync(file, 'utf-8');
      const next = Manifest.stampVersion(pkg, file, before, version, { constant: entry.constant });
      if (next === undefined) {
        /** Unreachable in a normal run - `assertStampable` already refused, before any write. Kept
         *  because this function is exported and a caller may reach it directly. */
        if (entry.optional) continue;
        const relative = path.relative(pkg.dirname, file);
        throw new Error(
          `"version.stamp" lists "${relative}" for "${pkg.name}", but nothing in it could be ` +
            `rewritten to ${version}.\n` +
            (pkg.provider
              ? `  The "${pkg.provider}" provider looked and found no version to change. Name the ` +
                `identifier with { file, constant } if it is not "version", or drop the entry.`
              : `  This package belongs to no ecosystem (no platform claimed it), so nothing knows how ` +
                `a version is declared in it. Name the technology in .rmanrc "platforms", or reach it through "extends" (e.g. "rman:node").`),
        );
      }
      /** Matched, but already reads the target - nothing to write and nothing to report. Distinct
       *  from the `undefined` above, which is "nothing here to rewrite at all". */
      if (next === before) continue;
      fs.writeFileSync(file, next, 'utf-8');
      stamped.push(file);
    }
    return stamped;
  }
}

/**
 * The lifecycle name `applyPlan`'s version hooks ask the contributed step sources about. `'version'` because
 * that is what the operation is called - which npm then spells `preversion`/`version`/`postversion`
 * on its own, since `pre`/`post` is its convention and its source knows it. Another ecosystem's
 * source is free to answer this name however it spells the same idea.
 */
const VERSION_LIFECYCLE = 'version';

/**
 * `.rmanrc "version.stamp"`, normalized: a bare string is the file, an object may also name the
 * identifier that holds the version (`{ file: 'src/version.go', constant: 'Version' }`) and may
 * mark the entry `optional`.
 *
 * The object form exists because the identifier was unnameable: `stampVersionConstant` took a
 * `name` and nothing ever passed it, so only the exact lowercase word `version` was ever matched -
 * `VERSION`, `Version` and `appVersion` were all silently skipped.
 */
/* **`optional` exists because the entry and the expectation can have different authors.** A file
 * that exists and holds nothing rewritable is an error precisely because it means somebody asked
 * for something and did not get it - but "somebody" is not always the repository. A *shared preset*
 * naming `src/constants.ts` for every package of a technology is saying "stamp it where there is
 * one", and it cannot know which of forty repositories actually keeps a version constant there.
 * Measured on `panates/postgrejs`, which extends `@panates/rman-preset`: the file exists, has never
 * held a version constant, and `rman version` therefore refused the release for a line no one in
 * that repository wrote.
 *
 * So the *asker* says which it meant, and the two spellings keep their own failure modes: a bare
 * string still throws, which is what catches a typo'd path or a renamed identifier before it
 * silently ships a stale constant on every release from then on. It is the `file.exists()` /
 * `file.resolve()` split again - the optional form and the throwing form, chosen by the caller. */
function readStampEntries(pkg: Package): { file: string; constant?: string; optional?: boolean }[] {
  const configured = pkg.config?.version?.stamp;
  const list = Array.isArray(configured) ? configured : configured ? [configured] : [];
  const entries: { file: string; constant?: string; optional?: boolean }[] = [];
  for (const item of list) {
    if (typeof item === 'string') entries.push({ file: item });
    else if (item && typeof item === 'object' && typeof (item as any).file === 'string') {
      entries.push({
        file: (item as any).file,
        constant: (item as any).constant,
        optional: (item as any).optional === true,
      });
    }
  }
  return entries;
}

/**
 * Throws unless every `.rmanrc "version.stamp"` file that exists for `pkg` holds a version its own
 * ecosystem can rewrite - the dry half of `stampSourceFiles`, run before anything is written.
 *
 * A file that is already at `version` passes: it matched, which is the question being asked here.
 */
function assertStampable(pkg: Package, version: string): void {
  for (const entry of readStampEntries(pkg)) {
    const file = path.resolve(pkg.dirname, entry.file);
    if (!fs.existsSync(file)) continue;
    const next = Manifest.stampVersion(pkg, file, fs.readFileSync(file, 'utf-8'), version, {
      constant: entry.constant,
    });
    if (next !== undefined) continue;
    /** The entry said "stamp it if there is one", so there being none is the answer rather than a
     *  mistake - see `readStampEntries`. */
    if (entry.optional) continue;
    const relative = path.relative(pkg.dirname, file);
    throw new Error(
      `"version.stamp" lists "${relative}" for "${pkg.name}", but nothing in it could be ` +
        `rewritten to ${version}.\n` +
        (pkg.provider
          ? `  The "${pkg.provider}" provider looked and found no version to change. Name the ` +
            `identifier with { file, constant } if it is not "version", or drop the entry.`
          : `  This package belongs to no ecosystem (no platform claimed it), so nothing knows how a ` +
            `version is declared in it. Name the technology in .rmanrc "platforms", or reach it through "extends" (e.g. "rman:node").`),
    );
  }
}

/**
 * The plan entries cut into one call to `ChangelogService.generateToFile` per **file** it will
 * write.
 *
 * Under the default `changelog.groupBy: 'package'` that is one call per entry, which is what this
 * always was. Under `'group'` the members of a group share one file, so they share one call - and
 * the grouping asked for is the changelog's (`groupKeyOf`), never the *planner's*: those two answer
 * different questions and disagree about the root, which `VersionPlanService` puts in a group of its
 * own (`__root__`) while `groupKeyOf` puts it wherever its config does. Batching by the planner's
 * key would give a `group: true` repository two files where it asked for one.
 */
function changelogCalls(
  repository: Repository,
  entries: VersionPlanService.Entry[],
): { entries: VersionPlanService.Entry[] }[] {
  if (changelogGroupBy(repository) !== 'group') return entries.map(entry => ({ entries: [entry] }));
  const byKey = new Map<string, VersionPlanService.Entry[]>();
  for (const entry of entries) {
    const key = groupKeyOf(entry.package);
    const list = byKey.get(key);
    if (list) list.push(entry);
    else byKey.set(key, [entry]);
  }
  return [...byKey.values()].map(grouped => ({ entries: grouped }));
}

declare module '../core/classes/service.js' {
  interface ServiceMap {
    /** The {@link VersionService}. */
    version: VersionService;
  }
}
