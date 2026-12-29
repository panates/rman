import fs from 'node:fs';
import path from 'node:path';
import type { Package } from '../../../../core/classes/package.js';
import type { Repository } from '../../../../core/classes/repository.js';
import { filesOwnedBy } from '../../../../utils/bundled-packages.js';
import { exec } from '../../../../utils/exec.js';
import { dirtyReason, GitHelper } from '../../../../utils/git.js';
import type { PackageFilterOptions } from '../../../../utils/package-filter.js';
import { filterPackages } from '../../../../utils/package-filter.js';
import { isCalendarVersion } from '../../../../utils/release-version.js';
import { type NpmPackageView, npmViewPackage } from '../../../publish-targets/npm/npm-view.js';
import { DEPENDENCY_KEYS } from '../node-manifest.provider.js';
import { consumerNeeds } from '../utils/consumer-needs.js';
import { parseWorkspaceRange, resolveWorkspaceRange } from '../utils/workspace-range.js';
import { CiService } from './ci.service.js';

/**
 * Prepares the `package.json` that `npm publish` will actually read, and returns a function that
 * undoes it - always call that from a `finally`, so a failed publish leaves nothing behind.
 *
 * Which file that is depends on where the output lives:
 *
 * - **Publishing the package directory itself** - its own `package.json` is the manifest, rewritten
 *   in place: every `"workspace:"` range becomes a real, registry-consumable one (the same
 *   substitution pnpm/yarn's own publish performs - see `resolveWorkspaceRange`), since
 *   `npm publish` reads what is on disk rather than packing from a staging tarball.
 * - **Publishing a build directory** - there is no manifest there until something writes one, and
 *   that something is this: see `derivePublishManifest`.
 *
 * Returns `undefined` when there is nothing to do at all (the package directory, with no
 * `"workspace:"` range in it) - no disk write, nothing to restore.
 */
function preparePublishManifest(
  pkg: Package,
  publishDir: string,
  packagesByName: Map<string, Package>,
): (() => void) | undefined {
  if (path.resolve(publishDir) !== path.resolve(pkg.dirname)) {
    const file = path.join(publishDir, 'package.json');
    const previous = fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : undefined;
    fs.mkdirSync(publishDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(derivePublishManifest(pkg, packagesByName), undefined, 2) + '\n', 'utf-8');
    return () => {
      if (previous === undefined) fs.rmSync(file, { force: true });
      else fs.writeFileSync(file, previous, 'utf-8');
    };
  }

  const hasWorkspaceRange = DEPENDENCY_KEYS.some(depKey => {
    const deps = pkg.manifest.raw[depKey];
    return deps && Object.values(deps).some(v => parseWorkspaceRange(v));
  });
  if (!hasWorkspaceRange) return undefined;

  /** The file's exact bytes, not a re-serialization: this is restored verbatim afterwards, so a
   *  round-trip through `JSON.stringify` would rewrite the author's formatting as a side effect of
   *  publishing. */
  const original = fs.readFileSync(pkg.manifestFileName, 'utf-8');
  resolveWorkspaceRanges(pkg.manifest.raw, packagesByName);
  pkg.writeManifest();
  return () => {
    fs.writeFileSync(pkg.manifestFileName, original, 'utf-8');
    pkg.reloadManifest();
  };
}

/**
 * The manifest to publish from a build directory, derived from the package's own - generated here
 * rather than by a build script, and deliberately with nothing to configure.
 *
 * Generated at *publish* time, which is the whole point: a build script writes it when the build
 * runs, so bumping the version afterwards (or building before a bump) publishes a manifest that
 * disagrees with the package - and the `"workspace:"` rewrite above, which only ever touched the
 * package's own file, never reached the copy at all.
 *
 * What comes out is the package's `package.json` minus what a consumer of the tarball can neither
 * see nor use:
 *
 * - `devDependencies` - npm never installs a dependency's own, so they are pure noise.
 * - `scripts`, **except** `preinstall`/`install`/`postinstall`. Those three are the only ones a
 *   consumer's install actually runs, and dropping them would silently break every package that
 *   builds a native module on install. The rest (`build`, `test`, `prepare`, ...) never reach the
 *   consumer - `prepare` runs for a git dependency, which builds from the repository, not from this
 *   tarball.
 * - `private` - **only when the package declares a `publishConfig`**. A package configured to be
 *   published that is also `private` is guarding its source tree against a stray `npm publish`,
 *   not refusing to ship; one with no `publishConfig` means it, and keeps the flag. `getPlan`
 *   decides from the manifest this produces, so the rule here *is* the publish rule - a preset
 *   writing the build directory's manifest must apply the same one.
 * - `publishConfig.directory` - it pointed *here*; kept, it would point one level deeper again.
 * - `publishConfig.linkDirectory` - pnpm's switch for linking `directory` inside the workspace, which
 *   means nothing once `directory` is gone and nothing to a consumer.
 */
function derivePublishManifest(pkg: Package, packagesByName: Map<string, Package>): Record<string, any> {
  const json: Record<string, any> = structuredClone(pkg.manifest.raw);
  resolveWorkspaceRanges(json, packagesByName);

  delete json.devDependencies;
  if (json.publishConfig) delete json.private;

  if (json.scripts) {
    const kept = Object.fromEntries(Object.entries(json.scripts).filter(([name]) => CONSUMER_SCRIPTS.has(name)));
    if (Object.keys(kept).length) json.scripts = kept;
    else delete json.scripts;
  }

  if (json.publishConfig) {
    delete json.publishConfig.directory;
    delete json.publishConfig.linkDirectory;
    if (!Object.keys(json.publishConfig).length) delete json.publishConfig;
  }

  return json;
}

/** The only lifecycle scripts a consumer's `npm install` of this package runs - see
 *  https://docs.npmjs.com/cli/using-npm/scripts. */
const CONSUMER_SCRIPTS = new Set(['preinstall', 'install', 'postinstall']);

/** Rewrites `json`'s `"workspace:"` ranges in place, resolving each against the in-repo package it
 *  names. Shared by both manifest paths, so they can never disagree about the substitution. */
function resolveWorkspaceRanges(json: Record<string, any>, packagesByName: Map<string, Package>): void {
  for (const depKey of DEPENDENCY_KEYS) {
    const deps = json[depKey];
    if (!deps) continue;
    for (const depName of Object.keys(deps)) {
      const parsed = parseWorkspaceRange(deps[depName]);
      if (!parsed) continue;
      const depPkg = packagesByName.get(depName);
      if (depPkg) deps[depName] = resolveWorkspaceRange(parsed, depPkg.version);
    }
  }
}

/**
 * The work behind the `npm` publish target: plan which packages to publish, publish them with the
 * repository's package manager, and wait until the registry serves them. Plain functions, not a
 * service registered with the application.
 */
export namespace PublishService {
  /** Injectable registry lookup - mainly for tests, so they don't depend on network access or a
   *  real published package. */
  export interface Deps {
    /** Looks up a package on the registry. Resolves `undefined` when the package was never published
     *  and rejects when the registry gave no answer. Absent means `npm view` runs. */
    npmViewPackage?: (name: string, cwd: string) => Promise<NpmPackageView | undefined>;
  }

  /** `applyPlan`'s seams - the registry lookup, and how long to wait before each retry. */
  export interface ApplyDeps extends Deps {
    /** One entry per retry, in milliseconds. Default `[10_000, 30_000]`; `[]` never retries. */
    retryDelaysMs?: readonly number[];
  }

  /** Options of {@link PublishService.getPlan}. */
  export interface Options extends PackageFilterOptions {
    /** A package with uncommitted local changes is excluded (status `'skip'`) instead of aborting
     *  the whole plan (status `'error'`) - same as `version`'s own option. Default false. */
    ignoreDirty?: boolean;
    /** Which packages are the npm target's (`shipsTo`) - every one the filters keep when omitted. */
    shipsHere?: (pkg: Package) => boolean;
    /** Registry to check against (and, in `applyPlan`, publish to) - `.npmrc`'s own configured
     *  registry is used when omitted. */
    registry?: string;
    /** Path to a custom `.npmrc`, for both the registry check and the actual publish. */
    userconfig?: string;
    /**
     * `npm publish --tag <tag>` - the dist-tag to publish under, overriding what the version
     * itself implies.
     *
     * **Usually unnecessary**: a prerelease is published under its own identifier (`2.0.0-beta.1`
     * → `beta`) and a release under npm's `latest`, neither needing to be asked for. Pass this to
     * send a release somewhere other than `latest`, or a prerelease to a tag that is not its
     * identifier (`next` for every preview, say). See `distTagFor`.
     *
     * Decided in the plan: printed beside each package and recorded as `Entry.distTag`.
     */
    /* **A plan option rather than an apply-only one**, because the tag is decided in the plan: it
     * is printed beside each package and recorded as `Entry.distTag`, so `--dry-run` and the JSON
     * a release pipeline gates on both show where a version is going. */
    tag?: string;
    /**
     * `npm stage publish` instead of `npm publish` - the version goes into npm's staging queue and
     * is not on the registry until a maintainer runs `npm stage approve`, which is where the 2FA
     * challenge moves to. `false` forces a direct publish even where the config asks for staging;
     * `undefined` leaves the decision to each package's `.rmanrc "publish.npm.staged"`. Decided in
     * the plan and recorded as `Entry.staged`.
     */
    /* **A plan option, for the same reason `tag` is one**: what a run is about to do is the thing a
     * reader confirms and a pipeline gates on, and "this release will not be live when the workflow
     * goes green" is the most important sentence in the plan when it applies. */
    staged?: boolean;
    /** Subdirectory to publish from, relative to the package's own directory - only consulted when
     *  the package doesn't already declare its own `package.json` `publishConfig.directory` (npm's
     *  native mechanism for this, which always wins when present). */
    /* A plan option, because the manifest in that directory is what the plan decides from. */
    contents?: string;
  }

  /** Options of {@link PublishService.applyPlan}. */
  export interface ApplyOptions extends Options {
    /** The package manager whose `publish` command runs. Absent means
     *  {@link CiService.resolvePackageManager} decides, per package. */
    packageManager?: CiService.PackageManager;
    /** `npm publish --access <access>` - required by the registry for a *new* scoped package. */
    access?: 'public' | 'restricted';
    /** `npm publish --otp <otp>` - a 2FA one-time password, for registries that require it. */
    otp?: string;
  }

  /** One package's outcome in a publish plan - see `getPlan`. */
  export interface Entry {
    /** The package this entry is for. */
    package: Package;
    /** The package's local version, the one that would be published. */
    version: string;
    /** `publish` when the registry lacks this version, `up-to-date` when it has it, `skip` when the
     *  package is left out, `error` when it cannot be published. */
    status: 'publish' | 'skip' | 'up-to-date' | 'error';
    /** What the registry's **`latest` dist-tag** points at, if anything - only set once a registry
     *  check actually ran. Reported only: `getPlan` decides whether *this* version is published from
     *  the published `versions`, not from this. */
    /* Reported rather than compared: whether *this* version is published is a different question,
     * and `getPlan` answers it from the published `versions`. */
    registryVersion?: string;
    /**
     * The dist-tag this entry will publish under - `--tag` when given, otherwise the version's own
     * prerelease identifier (`2.0.0-beta.1` → `beta`), and `undefined` for an ordinary release,
     * which npm puts on `latest`. Decided in the plan and read back by `applyPlan`.
     */
    /* **Decided in the plan and read back by `applyPlan`, rather than recomputed there.** The plan
     * is what a reader confirms and what a pipeline gates on, so the tag has to be part of what it
     * says; recomputing at publish time would let the two disagree about where a package is going. */
    distTag?: string;
    /**
     * Whether this entry goes into npm's staging queue rather than straight to the registry -
     * `--staged`, or the package's own `.rmanrc "publish.npm.staged"`. Decided in the plan and read
     * back by `applyPlan`, exactly as `distTag` is.
     *
     * A staged entry still has status `publish`: `npm view` does not report the staging queue, so a
     * run repeated before the approval proposes the same package again.
     */
    /* Decided in the plan because a plan that said "staged" while the command published directly
     * would be the one disagreement that cannot be undone, since a live version cannot be
     * unpublished after 72 hours.
     *
     * **A staged entry still reads `publish`, not a status of its own**, and that is a limitation
     * rather than a decision: rman's question is "is this version on the registry", and a pending
     * version is not - `npm view` does not report the queue. So a second run proposes the same
     * package again, and whether npm accepts a duplicate stage is npm's answer to give, not rman's
     * to guess. Watch this if a run is ever repeated before an approval. */
    staged?: boolean;
    /** `PublishTarget.Entry`'s own field - what the core's `publish` prints beside the package
     *  name. Carries the dist-tag, so it shows in the plan and in `--dry-run --json`. */
    /* Carried here so where a version is going is visible without the core knowing anything about
     * npm. */
    detail?: string;
    /** Why the entry has its status, in words for the plan's output. */
    reason?: string;
  }

  /**
   * Why the npm target leaves `pkg` alone, from its manifest alone - `'private package'`, or
   * `undefined` when it would be published. `rman list` asks this to grey a package out.
   */
  /* **The one statement of npm's `private` rule**, called by `getPlan` and by `NpmPublishTarget.
   * skipReason` both, so the plan and the list cannot disagree. Two cases, both private:
   * - **no `publishConfig`** (`privateBySource`) - private in the published manifest too, wherever it
   *   is published from;
   * - **published in place** - the source manifest *is* the published one, so its `private` stands
   *   whatever else it declares.
   * The second sat after the build-output check in `getPlan` and moved ahead of it unchanged:
   * `hasBuildOutput` is always true in place, so nothing reached it any differently. */
  export function skipReason(pkg: Package, contentsOverride?: string): string | undefined {
    if (!pkg.manifest.raw.private) return undefined;
    if (privateBySource(pkg) || publishesInPlace(pkg, contentsOverride)) return 'private package';
    return undefined;
  }

  /** The host of a package's `publishConfig.registry` - `npm.pkg.github.com` for GitHub Packages -
   *  or `undefined` where it names none, or names npm's own registry. What `rman list` shows in
   *  place of `npm`. */
  /* **`publishConfig.registry` only**, which is one package's own statement. A scoped
   * `@owner:registry=` in `.npmrc` also sends a package elsewhere, and is not read: npm resolves it
   * itself (see `resolveRegistry`), so such a package still shows `npm`. A value that is not a URL
   * shows `npm` too - `npm publish` is what will say it is wrong. */
  export function registryLabel(pkg: Package): string | undefined {
    const registry = resolveRegistry(pkg, undefined);
    if (!registry) return undefined;
    try {
      const host = new URL(registry).hostname;
      return host && host !== NPMJS_HOST ? host : undefined;
    } catch {
      return undefined;
    }
  }

  /** The registry `pkg` publishes to when the run names none - its `publishConfig.registry` - or
   *  `undefined` to let npm resolve `.npmrc` itself. Pass it to `npmViewPackage` to ask the registry
   *  the publish will use. */
  export function registryOf(pkg: Package): string | undefined {
    return resolveRegistry(pkg, undefined);
  }

  /**
   * Computes what `publish` would do for every non-private package, in topological order. It
   * queries the registry but publishes nothing, so it is safe to call at any time.
   *
   * - **Private** is decided from the manifest that would be published: from a build directory,
   *   the one `publish` derives (`private` only when the source has it and no `publishConfig`); in
   *   place, the source's own. A build directory that is missing or holds only a `package.json` is
   *   `'error'`.
   * - The **dist-tag** is settled next (`distTagFor`); `'error'` when none can be derived.
   * - **Uncommitted changes** are `'error'`, which aborts the plan, unless `options.ignoreDirty`
   *   makes them `'skip'`.
   * - Then the **registry** decides: the local version among the published `versions` is
   *   `'up-to-date'`, anything else (never published included) is `'publish'`, and a lookup that
   *   got no answer is `'error'`.
   *
   * A monorepo's root package is never a candidate; in a single-package repository the root is the
   * package.
   *
   * @param deps - Test seams. Leave empty to ask the real registry.
   * @returns One entry per package the filters keep, in topological order.
   */
  /* The dirty rule is the same one `version` uses, since publishing untracked local edits is worse
   * than a bad commit. The dist-tag case is about the invocation rather than the package, so it is
   * answered before anything touches the network. Registry lookups run concurrently, one
   * `npmViewPackage` per remaining package.
   *
   * Deliberately not a comparison against `latest`, which answers a different question and
   * disagrees with this one the moment a prerelease ships under its own dist-tag; see
   * `npmViewPackage`.
   *
   * Deliberately decoupled from `version`: this only ever looks at what's *currently* on disk and
   * on the registry, never at whether `version` was just run - so it works equally well right
   * after a version bump, or standing alone in a release pipeline that bumped days earlier. */
  export async function getPlan(repository: Repository, options: Options = {}, deps: Deps = {}): Promise<Entry[]> {
    const git = new GitHelper({ cwd: repository.dirname });
    const packages = filterPackages(repository.getPackages({ toposort: true }), options).filter(
      pkg => options.shipsHere?.(pkg) ?? true,
    );
    const dirtyFiles = await git.listDirtyFiles({ absolute: true });
    const isDirty = (pkg: Package) => filesOwnedBy(dirtyFiles, pkg).length > 0;

    /** Per package, not per run: `resolveRegistry` reads the package's own `publishConfig.registry`
     *  when `--registry` was not given, so the question is asked where the answer lives. The test
     *  seam keeps its `(name, cwd)` shape - a stub answers from a map and has no registry to
     *  respect. */
    const viewPackage = (pkg: Package) =>
      deps.npmViewPackage
        ? deps.npmViewPackage(pkg.name, pkg.dirname)
        : npmViewPackage(pkg.name, pkg.dirname, { ...options, registry: resolveRegistry(pkg, options.registry) });

    const entries = new Map<string, Entry>();
    const toCheck: Package[] = [];
    for (const pkg of packages) {
      /** Asked before the registry is, because it is about the *invocation* rather than the
       *  package: a prerelease heading for `latest` is wrong whatever the registry says, and
       *  finding that out after a round trip per package would be a slower way to the same
       *  refusal. */
      const distTag = distTagFor(pkg, options.tag);
      const privateReason = skipReason(pkg, options.contents);
      if (retiredDirectoryKey(pkg)) {
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          status: 'error',
          reason: '.rmanrc "publish.directory" is now "publish.npm.directory" - see the npm publish target',
        });
      } else if (pkg.config.publish?.skip) {
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          status: 'skip',
          reason: 'excluded via .rmanrc "publish.skip"',
        });
      } else if (privateReason) {
        entries.set(pkg.name, { package: pkg, version: pkg.version, status: 'skip', reason: privateReason });
      } else if (!hasBuildOutput(pkg, options.contents)) {
        const dir = path.relative(pkg.dirname, resolvePublishDir(pkg, options.contents)) || '.';
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          status: 'error',
          reason: `nothing to publish in "${dir}" - it is missing or empty; build the package first`,
        });
      } else if (distTag.error) {
        entries.set(pkg.name, { package: pkg, version: pkg.version, status: 'error', reason: distTag.error });
      } else if (isDirty(pkg)) {
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          status: options.ignoreDirty ? 'skip' : 'error',
          reason: dirtyReason(filesOwnedBy(dirtyFiles, pkg), repository.dirname),
        });
      } else {
        toCheck.push(pkg);
      }
    }

    await Promise.all(
      toCheck.map(async pkg => {
        /** A registry that gave no answer is an `'error'`, never "never published" - see
         *  `npmViewPackage`. */
        let view: NpmPackageView | undefined;
        try {
          view = await viewPackage(pkg);
        } catch (e: any) {
          entries.set(pkg.name, { package: pkg, version: pkg.version, status: 'error', reason: e.message });
          return;
        }
        const registryVersion = view?.latest;
        /** **This version**, not `latest` - the two part company the moment a prerelease is
         *  published under its own dist-tag, and `latest` then never moves however many betas go
         *  out. Asking it kept proposing an already-published version until npm answered 403. */
        const published = !!view?.versions.includes(pkg.version);
        const distTag = distTagFor(pkg, options.tag).tag;
        const staged = resolveStaged(pkg, options.staged);
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          registryVersion,
          distTag,
          staged,
          /** Printed beside the package in the plan, so where a version is going is something the
           *  reader confirms rather than something they have to infer from the version string.
           *  Staging is named first because it changes what the run *does* - a reader who reads
           *  only the dist-tag would take a staged entry for one that goes live. */
          detail:
            [staged ? 'staged for approval' : undefined, distTag ? `-> dist-tag "${distTag}"` : undefined]
              .filter(Boolean)
              .join(', ') || undefined,
          status: published ? 'up-to-date' : 'publish',
          reason: published
            ? `registry already has ${pkg.version}`
            : registryVersion
              ? `registry has ${registryVersion}`
              : 'never published',
        });
      }),
    );

    return packages.map(pkg => entries.get(pkg.name)!);
  }

  /** Options of {@link PublishService.waitUntilAvailable}. */
  export interface WaitOptions {
    /** As in `Options` - the registry each package is asked on is resolved the same way. */
    registry?: string;
    /** Path to a custom `.npmrc` for the registry lookups. */
    userconfig?: string;
    /** How long to keep asking, in milliseconds. Default five minutes. */
    timeoutMs?: number;
    /** How long between rounds, in milliseconds. Default five seconds. */
    intervalMs?: number;
  }

  /**
   * Asks each package's registry, every `intervalMs`, whether it serves the version just published,
   * until all of them do or `timeoutMs` passes. Returns the entries still missing - none when every
   * version showed up.
   *
   * A staged entry is not waited for: it stays in npm's queue until a maintainer approves it, which
   * no wait in a release job can outlast.
   */
  /* `--prefer-online`, or npm answers from the copy of the package document it cached before the
   * publish. One round asks about every pending package at once. */
  export async function waitUntilAvailable(
    entries: Entry[],
    options: WaitOptions = {},
    deps: Deps = {},
  ): Promise<Entry[]> {
    const pending = new Set(entries.filter(e => e.status === 'publish' && !e.staged));
    const deadline = Date.now() + (options.timeoutMs ?? 300_000);
    const interval = options.intervalMs ?? 5_000;
    const view = (pkg: Package) =>
      deps.npmViewPackage
        ? deps.npmViewPackage(pkg.name, pkg.dirname)
        : npmViewPackage(pkg.name, pkg.dirname, {
            userconfig: options.userconfig,
            registry: resolveRegistry(pkg, options.registry),
            preferOnline: true,
          });
    while (pending.size) {
      await Promise.all(
        [...pending].map(async entry => {
          /** A failed round is "not yet": the next one asks again, and the deadline still holds. */
          const answer = await view(entry.package).catch(() => undefined);
          if (answer?.versions.includes(entry.version)) pending.delete(entry);
        }),
      );
      const left = deadline - Date.now();
      if (!pending.size || left <= 0) break;
      await new Promise(resolve => setTimeout(resolve, Math.min(interval, left)));
    }
    return [...pending];
  }

  /**
   * Publishes every `'publish'` entry in `plan`, topological order (already `plan`'s own order -
   * see `getPlan`), via the configured `packageManager`'s own `publish` command, one at a time.
   *
   * If a package fails, every other still-pending entry that **a consumer's install needs it for**
   * (transitively) is marked `'error'` too and never attempted. A package's own failure doesn't stop
   * unrelated packages elsewhere in the plan, though, nor one that lists it only where an install
   * does not need it (see `consumerNeeds`).
   *
   * A publish that fails for a reason that is not the package's - a Sigstore transparency-log
   * conflict, a registry 5xx or 429, a dropped connection - is tried again, up to
   * `deps.retryDelaysMs.length` more times (default after 10 and 30 seconds). Before each retry the
   * registry is asked whether the version landed anyway; if it did, the entry counts as published.
   *
   * It does not throw for a failed package: the failure is recorded on the returned entry.
   *
   * @param plan - The entries from {@link PublishService.getPlan}. Only `publish` entries are acted on.
   * @param deps - Test seams and retry delays.
   * @returns The plan's entries in the same order. A failed or blocked entry has status `error` and
   * the reason.
   */
  /* Sequential, not concurrent: unlike `run`/`build`, a package genuinely needs its own
   * dependencies to have landed on the registry first, and publishing is rare enough (once per
   * release) that the simplicity is worth more than the parallelism `run` gets from `power-tasks`.
   *
   * Dependents of a failed package are not attempted because publishing a package whose own new
   * dependency range points at a version that never actually reached the registry would hand
   * consumers a broken install.
   *
   * **Retries asked for after opra's 1.34.0 release.** `@opra/socketio` failed on
   * `TLOG_CREATE_ENTRY_ERROR (409) an equivalent entry already exists in the transparency log` -
   * provenance signing, nothing about the package - and was not tried again: 18 of 20 packages
   * published, `nestjs-socketio` was blocked behind it, the Publish step failed and the GitHub
   * Release never ran.
   *
   * **The registry check comes before the retry because a 5xx can arrive after the upload.** Run
   * blind, the second attempt is refused for republishing a version, and a release that succeeded
   * would read as failed. A staged entry is not checked - npm does not show its queue - and is
   * retried as it is, leaving a duplicate stage for npm to answer.
   *
   * **Recognized by npm's own output, so the child is piped.** `stdio: 'stderr'` sent npm's output
   * straight to our stderr and the error carried only `Command failed (1)`. Each line still goes to
   * stderr, unchanged, so a `--json` stdout stays one document. Only the listed errors are retried:
   * an auth failure, a version conflict or a bad manifest is the same on the second attempt. */
  export async function applyPlan(
    repository: Repository,
    plan: Entry[],
    options: ApplyOptions = {},
    deps: ApplyDeps = {},
  ): Promise<Entry[]> {
    const failed = new Set<string>();
    const result: Entry[] = [];
    /** The tuple is explicit: `[p.name, p]` widens to `(string | Package)[]`, and whether `new Map`
     *  still infers `Map<string, Package>` from that came down to which declaration of
     *  `getPackages()` was in scope - the source one inferred it, the built `.d.ts` did not
     *  (measured, once the tests started type-checking). */
    const packagesByName = new Map<string, Package>(repository.getPackages().map(p => [p.name, p] as const));

    for (const entry of plan) {
      if (entry.status !== 'publish') {
        result.push(entry);
        continue;
      }
      const pkg = entry.package;
      const blocker = pkg.dependencies.find(d => failed.has(d.name) && consumerNeeds(pkg, d.name));
      if (blocker) {
        failed.add(pkg.name);
        result.push({ ...entry, status: 'error', reason: `dependency "${blocker.name}" failed to publish` });
        continue;
      }
      const publishDir = resolvePublishDir(pkg, options.contents);
      const restore = preparePublishManifest(pkg, publishDir, packagesByName);
      try {
        /** The plan's own tag and staging decision, not recomputed ones: `getPlan` decided where
         *  this package goes, the reader confirmed that, and `applyPlan` is here to carry it out.
         *  `options.*` is the fallback only for a plan built by something other than `getPlan`. */
        const command = buildPublishCommand(CiService.resolvePackageManager(pkg, options.packageManager), {
          ...options,
          tag: entry.distTag ?? options.tag,
          staged: entry.staged ?? options.staged,
        });
        const delays = deps.retryDelaysMs ?? [10_000, 30_000];
        for (let attempt = 0; ; attempt++) {
          const output: string[] = [];
          try {
            await exec(command, {
              cwd: publishDir,
              app: pkg.repository.app,
              onLine: line => {
                output.push(line);
                process.stderr.write(line + '\n');
              },
            });
            break;
          } catch (e: any) {
            const transient = transientPublishError(output);
            if (!transient || attempt >= delays.length) {
              if (transient) e.message += ` (${transient}, after ${attempt + 1} attempts)`;
              throw e;
            }
            await new Promise(resolve => setTimeout(resolve, delays[attempt]));
            if (!(entry.staged ?? options.staged) && (await isPublished(pkg, entry.version, options, deps))) break;
            process.stderr.write(`${pkg.name}: ${transient}, trying again (${attempt + 2}/${delays.length + 1})\n`);
          }
        }
        result.push(entry);
      } catch (e: any) {
        failed.add(pkg.name);
        result.push({ ...entry, status: 'error', reason: e.message });
      } finally {
        restore?.();
      }
    }
    return result;
  }
}

/** Where the publishable output lives, most specific statement first: the package's own
 *  `publishConfig.directory` (npm/pnpm's native spelling, and a statement about that one package),
 *  then `.rmanrc "publish.npm.directory"` (which a `"[*]"` block can say once for a whole repository
 *  instead of repeating in every `package.json`), then `--contents` for a single run. */
function resolvePublishDir(pkg: Package, contentsOverride: string | undefined): string {
  const native = pkg.manifest.raw.publishConfig?.directory;
  const configured = pkg.config?.publish?.npm?.directory;
  const rel = (typeof native === 'string' && native) || configured || contentsOverride;
  return rel ? path.resolve(pkg.dirname, rel) : pkg.dirname;
}

/** `private` in the source with no `publishConfig` - private in every manifest derived from it too. */
/* **Decided from the manifest `npm publish` reads, which rman writes.** Publishing from a build
 * directory, that is `derivePublishManifest`'s output - written over whatever is there at publish time
 * - so `private` is the source's, kept only without a `publishConfig`. Reported from
 * `postgrejs-kysely`: its source carried `private: true` as a guard against a stray `npm publish`,
 * the plan answered `skip - private package`, and version, tag and GitHub release went through with
 * nothing on the registry.
 *
 * **2.11.1 read `build/package.json` instead, and that file is not what is published.** It is
 * whatever the build left there - the shared preset writes one, but only from the build `after` step
 * a package can replace, and `@opra/common`/`@opra/client` replace it with their own esbuild step. Both
 * had 625 and 52 built files and no `package.json`, the plan answered `error` for both, and opra's
 * release stopped after the version had been pushed.
 *
 * Asked before the build is looked for, so an unbuilt private package is skipped rather than
 * reported as unbuilt: opra's examples inherit `publish.npm.directory` and skip their build. */
function privateBySource(pkg: Package): boolean {
  return !!pkg.manifest.raw.private && !pkg.manifest.raw.publishConfig;
}

/** Whether `pkg` is published from its own directory, whose `package.json` is then the manifest. */
/* In place, `private` is the source's whatever `publishConfig` says - npm refuses to publish it. */
function publishesInPlace(pkg: Package, contentsOverride: string | undefined): boolean {
  return path.resolve(resolvePublishDir(pkg, contentsOverride)) === path.resolve(pkg.dirname);
}

/** Whether the directory `pkg` is published from holds something to publish - anything besides a
 *  `package.json`, which `publish` writes itself. Always true in place. */
/* Without it `applyPlan` creates the directory, writes the derived manifest and publishes a tarball
 * holding nothing else. Not "has a package.json": that is the build's to write or not (see
 * `privateBySource`). */
function hasBuildOutput(pkg: Package, contentsOverride: string | undefined): boolean {
  if (publishesInPlace(pkg, contentsOverride)) return true;
  const dir = resolvePublishDir(pkg, contentsOverride);
  return fs.existsSync(dir) && fs.readdirSync(dir).some(name => name !== 'package.json');
}

/**
 * Which registry a package's own version is asked about, and published to.
 *
 * npm's own precedence, measured rather than assumed: `--registry` on the command line wins over
 * `package.json`'s `publishConfig.registry`, and with neither given npm resolves it itself from
 * `.npmrc` - including a scoped `@owner:registry=`, which is how a GitHub Packages repository is
 * normally set up.
 *
 * @returns the registry to pass, or `undefined` to let npm decide.
 */
/* **The check has to ask the registry the publish will use, and it did not.** `npm publish` honours
 * `publishConfig.registry` - it survives into the generated manifest, since `derivePublishManifest`
 * deletes only `publishConfig.directory` - but **`npm view` ignores it**: measured, a package whose
 * `publishConfig.registry` pointed at a dead local address was still answered from
 * registry.npmjs.org.
 *
 * So question B was asked of the wrong registry for exactly one of the three ways a registry can be
 * stated, and `npmViewPackage` swallows a failed lookup as `undefined`, which reads as "never
 * published". Two consequences, and the second is the one to fear:
 *
 * - the plan proposes a publish on **every** run, so the first succeeds and the second is rejected
 *   by the registry for republishing a version - a release job that fails for no reason of its own;
 * - if some *other* package holds that name on npmjs.org, rman reads a stranger's version list, and
 *   can report `up-to-date` for a publish that never happened.
 *
 * A scoped name in an `.npmrc` was always fine - measured, `npm view @foo/bar` with
 * `@foo:registry=http://127.0.0.1:1/` tries that address - which is why this went unnoticed.
 *
 * Returning `undefined` rather than a default is the half that keeps it working: passing an explicit
 * `--registry` would override whatever `.npmrc` says and break the case that already worked. */
function resolveRegistry(pkg: Package, override: string | undefined): string | undefined {
  const native = pkg.manifest.raw.publishConfig?.registry;
  return override || (typeof native === 'string' && native ? native : undefined);
}

/** Why a failed publish is worth trying again, read off the package manager's output - `undefined`
 *  when it is not. */
/* **npm's and pnpm's spellings both.** npm says `code E503`; pnpm 12 says `Failed to publish package
 * x@1.0.0 (status 503 Service Unavailable)` (`FailedToPublishError`, pnpm/crates/publish), with the
 * status text empty when the registry sent none - hence `(status 5xx` alone. pnpm retries the sigstore
 * signing exchange itself (`sign_with_retry`, two retries), so a transparency-log conflict rarely
 * reaches rman from pnpm; its network errors are not recognized here, not having been seen.
 *
 * The pattern names are npm's own error codes. `TLOG_CREATE_ENTRY_ERROR` is the Sigstore conflict
 * opra's release hit; the rest are a registry or a network that did not answer this time. A 4xx
 * other than 429 is left out on purpose: the registry has decided, and asking again changes nothing. */
function transientPublishError(output: readonly string[]): string | undefined {
  const text = output.join('\n');
  for (const [pattern, label] of TRANSIENT_PUBLISH_ERRORS) if (pattern.test(text)) return label;
  return undefined;
}

const TRANSIENT_PUBLISH_ERRORS: readonly (readonly [RegExp, string])[] = [
  [/TLOG_CREATE_ENTRY_ERROR/, 'transparency-log conflict'],
  [
    /\bcode E(5\d\d)\b|\(status 5\d\d\b|\b5\d\d (Internal Server Error|Bad Gateway|Service Unavailable|Gateway Time-?out)\b/i,
    'registry server error',
  ],
  [/\bcode E429\b|\(status 429\b|\b429 Too Many Requests\b/i, 'registry rate limit'],
  [/\b(ETIMEDOUT|ECONNRESET|ECONNREFUSED|EAI_AGAIN|ESOCKETTIMEDOUT|EPIPE)\b|socket hang up/, 'network error'],
];

/** Whether the registry already serves `version` of `pkg` - asked past npm's cache. A lookup that
 *  gets no answer is `false`: the retry it guards then tries the publish again, which the registry
 *  refuses if the version did land. */
async function isPublished(
  pkg: Package,
  version: string,
  options: PublishService.ApplyOptions,
  deps: PublishService.Deps,
): Promise<boolean> {
  try {
    const view = deps.npmViewPackage
      ? await deps.npmViewPackage(pkg.name, pkg.dirname)
      : await npmViewPackage(pkg.name, pkg.dirname, {
          userconfig: options.userconfig,
          registry: resolveRegistry(pkg, options.registry),
          preferOnline: true,
        });
    return !!view?.versions.includes(version);
  } catch {
    return false;
  }
}

/** npm's own registry, which `PublishService.registryLabel` leaves shown as `npm`. */
const NPMJS_HOST = 'registry.npmjs.org';

/**
 * The retired `publish.directory` spelling, if a config still carries it.
 *
 * **Caught and refused, never ignored**, and the reason is what ignoring it would do: the key would
 * silently stop being read, `resolvePublishDir` would fall back to the package's own directory, and
 * the run would publish the *source tree* to npm instead of the build output. A rename that fails
 * loudly costs one error message; one that goes quiet ships TypeScript sources to the registry.
 *
 * Checked in `getPlan` rather than at the write, for the same reason `version` validates its stamp
 * list first: a configuration mistake has to surface before anything is published, and an `'error'`
 * entry aborts the whole plan.
 *
 * YAML and JSON configs are unchecked at author time - there is no JSON Schema any more - so this is
 * the only thing standing between the old spelling and a wrong publish.
 */
function retiredDirectoryKey(pkg: Package): boolean {
  return (pkg.config?.publish as Record<string, unknown> | undefined)?.directory !== undefined;
}

/**
 * Which dist-tag a package publishes under, or why the plan must refuse to publish it at all.
 *
 * **A prerelease names its own tag, so rman uses it**: `2.0.0-beta.1` goes to `beta`. That is a
 * reading rather than a guess - the identifier is written in the version - and it is the whole
 * point, because `npm publish` with no `--tag` writes **`latest`**. A beta that lands there is what
 * every plain `npm install <name>` resolves to from then on; npm is content to point `latest` at a
 * prerelease, and `npm dist-tag` can move it back only after everyone who installed in between
 * already has the beta.
 *
 * **It is recorded in the plan rather than applied silently.** The derived tag becomes the entry's
 * `distTag` and is printed beside the package, so where a version is going is something the reader
 * confirms. Deriving it and saying nothing would be the same class of mistake in the other
 * direction - the wrong tag is recoverable (`npm dist-tag add`), but only by someone who noticed.
 *
 * Two cases still refuse, because there is no honest answer to derive:
 *
 * - **an explicit `--tag latest` on a prerelease.** Someone who typed it is far likelier to have
 *   confused themselves than to mean it, and the escape hatch for genuinely meaning it - a bare
 *   `npm publish --tag latest` - is one command away.
 * - **a prerelease with no identifier to name** (`2.0.0-1`, whose prerelease part is numeric).
 *   `VersionScheme.prereleaseId` answers `undefined` there rather than inventing a tag called `1`.
 *
 * **Both questions are the scheme's, not semver's** - `isPrerelease` and `prereleaseId` - and a
 * **calendar version has to be ruled out first**: `2026.9.15-1430` carries a semver prerelease
 * identifier by construction, because that is how the time is spelled, and it says nothing about
 * the release being a preview. `github-release`'s own `resolvePrerelease` makes the same pair of
 * checks; they agree deliberately.
 */
function distTagFor(pkg: Package, tag: string | undefined): { tag?: string; error?: string } {
  /** **Named, not left to npm's default**: npm 11 refuses a prerelease published with no `--tag`, and
   *  any version below the highest release (`26.4.2-rev.2` under a bare `26.4.2`). */
  if (releasesAsLatest(pkg)) return { tag: tag ?? 'latest' };
  const isPreview = !isCalendarVersion(pkg.version) && pkg.versionScheme.isPrerelease(pkg.version);
  if (!isPreview) return { tag };
  if (tag) {
    if (tag !== 'latest') return { tag };
    return {
      error:
        `${pkg.version} is a prerelease, so --tag latest would make it what every plain ` +
        'install resolves to - drop the flag to publish it under its own identifier instead',
    };
  }
  const derived = pkg.versionScheme.prereleaseId(pkg.version);
  if (derived) return { tag: derived };
  return {
    error:
      `${pkg.version} is a prerelease with no identifier to name a dist-tag after, and with ` +
      'no --tag npm would put it on "latest" - pass --tag <name>',
  };
}

/* **`stage publish`, not a `--staged` flag**, because that is npm's own spelling: `npm stage` is a
 * command with `publish`/`list`/`view`/`download`/`approve`/`reject` under it, and rman only ever
 * drives the first. The rest is a maintainer's, at a terminal with a 2FA prompt - which is the whole
 * point of staging, and the reason rman must not grow an `approve`.
 *
 * The publish flags are passed through unchanged. `--otp` is the one that reads oddly beside it,
 * since staging is what *defers* the 2FA challenge to approval time - it is passed anyway rather
 * than refused, because whether npm accepts it there is npm's to answer and a guess here would be a
 * rule rman invented.
 *
 * **`--no-git-checks` for pnpm**, which otherwise refuses to publish from any branch but
 * `main`/`master` and from a tree with changes. Both are rman's to decide, and both disagree with how
 * rman publishes: a repository releasing prereleases from `alpha`/`beta` (`--allow-branch`) would be
 * refused, and a package published in place has its derived manifest written over `package.json`
 * first, which pnpm reads as a dirty tree. npm makes neither check. */
function buildPublishCommand(packageManager: CiService.PackageManager, options: PublishService.ApplyOptions): string {
  const args = options.staged ? ['stage', 'publish'] : ['publish'];
  if (options.access) args.push('--access', options.access);
  if (options.tag) args.push('--tag', options.tag);
  if (options.otp) args.push('--otp', options.otp);
  if (options.registry) args.push('--registry', options.registry);
  if (options.userconfig) args.push('--userconfig', options.userconfig);
  /** rman has already decided the tree is clean and the branch is allowed (`dirtyReason`,
   *  `allowBranch`); pnpm's own checks would decide again, by a rule of its own. */
  if (packageManager === 'pnpm') args.push('--no-git-checks');
  return `${packageManager} ${args.join(' ')}`;
}

/** Whether this package stages: `--staged`/`--no-staged` when given, else its own
 *  `.rmanrc "publish.npm.staged"`. */
/* Per package rather than per run, like `directory` beside it - a repository may well want its one
 * widely-depended-on package held for approval and the rest published directly, and the cascade
 * already makes "all of them" a single `"[*]"` line. */
function resolveStaged(pkg: Package, override: boolean | undefined): boolean {
  if (override !== undefined) return override;
  return !!pkg.config?.publish?.npm?.staged;
}

/**
 * Whether `pkg`'s prerelease identifier is one `.rmanrc "publish.npm.latestPrereleases"` lists - a
 * line the package releases on for good, which publishes to `latest` like any release.
 */
/* **An explicit list, not "whatever `version.preid` says".** A repository can put its previews on a
 * declared line too (`preid: beta`), and reading the bump's setting as a statement about the
 * registry would have every such beta land on `latest` - the one mistake `distTagFor` exists to
 * stop. Naming the identifier also keeps the protection for every other one: a `-beta.0` of a
 * package publishing `-rev.N` to `latest` still gets its own tag. Requested from `panates/browsery`,
 * which repackages upstream modules as `<upstream version>-rev.N`. */
function releasesAsLatest(pkg: Package): boolean {
  const listed = pkg.config?.publish?.npm?.latestPrereleases;
  const id = pkg.versionScheme.prereleaseId(pkg.version);
  return !!id && Array.isArray(listed) && listed.includes(id);
}
