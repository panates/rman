import micromatch from 'micromatch';
import type { RmanApplication } from '../application.js';
import type { Package } from '../classes/package.js';
import type { Repository } from '../classes/repository.js';

/**
 * **How one technology answers "are this package's dependencies current, and what may they move
 * to"** - the half of `rman deps` that is an ecosystem's.
 *
 * The command owns the repository's half: which packages are asked, printing the plan, `--json`,
 * writing only under `--upgrade`, and undoing the writes when `verify` refuses them.
 */
/* **The same split `PublishTarget` draws, for the same reason.** Which packages, in what order,
 * plan before apply, a JSON a script can read - none of that is npm's. What is npm's is everything
 * that gives the answer: four dependency fields, caret and tilde ranges, a registry reached through
 * `npm view`, and peer dependencies, which is a concept Cargo does not have at all.
 *
 * **The whole set of a technology's packages is planned at once**, never one package at a time. A
 * monorepo package's peer range constrains what its siblings may move to, and the registry is
 * asked once per dependency *name* rather than once per package declaring it - both need every
 * package in hand. */
export interface DependencyUpdater {
  /** What each dependency of `packages` would move to - never writes. */
  getPlan(ctx: DependencyUpdater.Context, packages: readonly Package[]): Promise<DependencyUpdater.Entry[]>;

  /** Writes every `'update'` entry of `plan` to its manifest, and returns how to take that back. */
  applyPlan(
    ctx: DependencyUpdater.Context,
    plan: readonly DependencyUpdater.Entry[],
  ): Promise<DependencyUpdater.Applied>;

  /**
   * Asks the ecosystem's own resolver whether the manifests as they now stand can be installed,
   * once `applyPlan` has written them. Returns why not, or `undefined` when they can.
   *
   * Omit it when the ecosystem has no resolver to ask; the plan's own checks then stand alone.
   */
  /* **This is the second of two checks, and it exists because the first cannot be complete.**
   * `getPlan` checks what it can see - the peer ranges of the packages a manifest names, the
   * runtime they require, what a sibling package asks of a shared dependency - and explains every
   * version it holds back. A dependency's own dependency carrying a peer range is out of its sight,
   * and seeing it would mean writing the ecosystem's resolver again. Asking the real one is cheaper
   * and cannot be wrong about its own rules. */
  verify?(ctx: DependencyUpdater.Context, packages: readonly Package[]): Promise<string | undefined>;

  /**
   * The `'update'` entries of `plan` that `refusal` - what `verify` returned - is about, each with
   * the reason to show for it. The command holds those back and tries the rest again; an empty
   * answer, or none at all, puts every write back.
   */
  /* **One bad release must not cost the others.** Asked for on `panates/syncbridge-cloud`:
   * `@hookform/resolvers@6.0.0` cannot be installed by npm anywhere - its own optional peers want
   * `effect ^4` and, through `@typeschema/main`, `effect ^3` - and `deps -u` put every upgrade back
   * over it. A conflict inside a release's own peers is out of `getPlan`'s sight by design, so it is
   * the resolver's answer that has to say which move to leave out. */
  blame?(refusal: string, plan: readonly DependencyUpdater.Entry[]): DependencyUpdater.Blame[];

  /**
   * Under `--upgrade`, once the manifests are written and verified: brings the installed copies of
   * `names` up to what their declared ranges already take, without changing a manifest, and returns
   * the files it wrote (a lockfile). Throws when the package manager fails.
   *
   * Omit it when the ecosystem cannot do that; those entries are then listed and left as they are.
   */
  refresh?(ctx: DependencyUpdater.Context, names: readonly string[]): Promise<string[]>;
}

/** Types and helpers used by {@link DependencyUpdater}. */
export namespace DependencyUpdater {
  /** What one call is handed. */
  export interface Context {
    /** The running application - its logger and services. */
    readonly app: RmanApplication;
    /** The repository the packages belong to. */
    readonly repository: Repository;
    /** The run's own settings, read off the command line. */
    readonly options: Options;
  }

  /** The run's own settings, read off the command line. A package's `.rmanrc "deps"` block supplies
   *  the rest - see `settingsFor`. */
  export interface Options {
    /** Only the dependencies whose names match one of these globs. */
    names?: string[];
    /** Overrides every package's `deps.target`. */
    target?: string;
    /** Added to every package's `deps.reject`. */
    reject?: string[];
    /** Overrides every package's `deps.minAge`. */
    minAge?: number;
    /** How many registry lookups run at once. */
    concurrency: number;
    /** Reported as each dependency name's registry lookup finishes. */
    onProgress?(done: number, total: number): void;
  }

  /** One package's settings, once the command line has been laid over its config. */
  export interface Settings {
    /** The largest move allowed, as one of the package's version scheme's `bumpNames` - `minor`
     *  keeps every dependency inside its major. */
    target: string;
    /** `deps.targets`: a dependency-name glob, and the largest move for the names it matches -
     *  ahead of `target`. Empty when `--target` was given, which overrides both. */
    targets: Record<string, string>;
    /** Globs over dependency names to leave alone - `deps.reject` first, then `--reject`. Empty when
     *  neither sets any. */
    reject: string[];
    /** Days a version must have been published before it is offered; fractions allowed. `0` when
     *  neither `--min-age` nor `deps.minAge` sets it - an updater may then apply an ecosystem
     *  policy of its own (the `node` one, in a pnpm repository, reads pnpm's `minimumReleaseAge`). */
    minAge: number;
    /** The dependency kinds to look at, in the ecosystem's own words - `undefined` is every one. */
    types?: string[];
  }

  /**
   * One dependency of one package.
   *
   * - `'update'`: `target` is the new range; `reason` says why it is lower than `latest`, if it is.
   * - `'held'`: a newer version exists and is allowed, but another dependency's rule refuses it -
   *   `reason` names that rule - or, under `--upgrade`, the ecosystem's resolver refused it.
   * - `'skipped'`: a newer version exists, and the package's own settings leave it out - a major
   *   under `target: minor`, or one younger than `minAge`. `reason` says which.
   * - `'up-to-date'`: no range to write - nothing newer exists, or the declared range already takes
   *   it. Still worth a row when `lagsBehind` says what is installed is older than `resolved`.
   * - `'error'`: the registry gave no answer.
   */
  export interface Entry {
    /** The package declaring the dependency. */
    package: Package;
    /** The dependency's name. */
    name: string;
    /** Where the package declares it, in the ecosystem's own words - `devDependencies`. */
    types: string[];
    /** The range as the manifest declares it. */
    current: string;
    /** The version installed now, as the package would resolve it - unset when it is not
     *  installed, or the ecosystem cannot say. */
    installed?: string;
    /** Whether `installed` is one the declared range accepts - `false` means the installed copy
     *  is not what the manifest says, and an install is due. Unset when nothing is installed. */
    installedInRange?: boolean;
    /** The newest version the declared range takes - what an install would put there. An
     *  `'up-to-date'` entry whose `installed` differs from it is still listed. */
    resolved?: string;
    /** What the plan does with this dependency - see the list above. */
    status: 'update' | 'held' | 'skipped' | 'up-to-date' | 'error';
    /** The range it is rewritten to, on an `'update'`. */
    target?: string;
    /** The newest version the package's own settings allow, before any other dependency's rule. */
    latest?: string;
    /** The newest version there is, whatever the settings say - what a reader compares against to
     *  see what was left behind. */
    available?: string;
    /** How far `target` moves, in the version scheme's own words - `major`. */
    bump?: string;
    /** One line saying why the entry is held, skipped or an error, or why an `'update'` stops below
     *  `latest`. Absent when there is nothing to explain. */
    reason?: string;
  }

  /** One entry a resolver's refusal is about, and the reason to show for it. */
  export interface Blame {
    /** The `'update'` entry to hold back - one of the plan's own objects. */
    entry: Entry;
    /** Why, in one line - shown as the held entry's `reason`. */
    reason: string;
  }

  /** What `applyPlan` wrote. */
  export interface Applied {
    /** Every file it changed, absolute. */
    files: string[];
    /** Puts every one of them back as it was. */
    restore(): void;
  }

  /**
   * The largest move the scheme has - `major` under semver. `deps.target` or `--target` narrows it.
   */
  /* **It has been both, and this is the user's call.** It was every move from the start, then every
   * move but the largest after a `^5.3.0` came back as `^7.0.2` the first time it ran - "taking a
   * break is a decision a person makes". It is the largest again on the user's request, after
   * `--target major` had to be typed to get one (`panates/peacox-ui`'s jsdom 30). What made the old
   * reasoning weaker than it was: the rules that matter for a major are checked whatever the target
   * - a dependency's peer ranges, the running Node and the package's `engines.node`, and under `-u`
   * the package manager's own resolver. A repository that wants majors as a decision writes
   * `deps.target: minor`.
   *
   * The values are the scheme's own `bumpNames` rather than a list written here, for the reason
   * `version` gives: `patch`/`minor`/`major` are semver's words, and a four-part scheme would offer
   * four. */
  export function defaultTarget(bumps: readonly string[]): string {
    return bumps[bumps.length - 1]!;
  }

  /**
   * The largest move `settings` allow for the dependency `name`, and the key that said so - the
   * **last** `deps.targets` glob matching it, else `deps.target`.
   */
  /* Last rather than first, because that is how two `"[selector]"` blocks layer: what is written
   * later wins. */
  export function targetFor(settings: Settings, name: string): { size: string; from: string } {
    let found: { size: string; from: string } | undefined;
    for (const [glob, size] of Object.entries(settings.targets)) {
      if (micromatch.isMatch(name, glob)) found = { size, from: `deps.targets["${glob}"]` };
    }
    return found ?? { size: settings.target, from: 'deps.target' };
  }

  /**
   * The settings `pkg` is planned with: `options` from the command line over its `.rmanrc "deps"`,
   * and the defaults under both.
   *
   * - `target`: `--target`, else `deps.target`, else the scheme's largest bump (`major` under
   *   semver).
   * - `targets`: `deps.targets`, or empty when `--target` is given - `--target` overrides every
   *   per-glob size too.
   * - `reject`: `deps.reject` followed by `--reject`; both apply.
   * - `minAge`: `--min-age`, else `deps.minAge`, else `0`.
   * - `types`: `deps.types`, or `undefined` (every kind) when it is unset or empty.
   *
   * @throws Error when the resulting `target` is not one of the package's version scheme's
   *   `bumpNames`.
   * @throws Error when a `deps.targets` size is not one of them.
   */
  export function settingsFor(pkg: Package, options: Options): Settings {
    const config = pkg.config.deps ?? {};
    const bumps = pkg.versionScheme.bumpNames;
    const target = options.target ?? config.target ?? defaultTarget(bumps);
    if (!bumps.includes(target)) {
      throw new Error(
        `Invalid "deps.target" for "${pkg.name}": "${target}" (expected one of: ${bumps.join(', ')}, ` +
          `the "${pkg.versionScheme.name}" scheme's own sizes)`,
      );
    }
    const targets: Record<string, string> = options.target ? {} : { ...(config.targets ?? {}) };
    for (const [glob, size] of Object.entries(targets)) {
      if (!bumps.includes(size)) {
        throw new Error(
          `Invalid "deps.targets" entry "${glob}" for "${pkg.name}": "${size}" (expected one of: ${bumps.join(', ')})`,
        );
      }
    }
    return {
      target,
      targets,
      reject: [...toList(config.reject), ...(options.reject ?? [])],
      minAge: options.minAge ?? config.minAge ?? 0,
      types: config.types?.length ? [...config.types] : undefined,
    };
  }

  /**
   * Whether what is installed for `entry` is older than what its declared range already takes - an
   * install would move it with no manifest change, which is what `refresh` does under `--upgrade`.
   */
  export function lagsBehind(entry: Entry): boolean {
    if (!entry.installed || !entry.resolved) return false;
    try {
      return entry.package.versionScheme.compare(entry.installed, entry.resolved) < 0;
    } catch {
      return false;
    }
  }
}

function toList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? [...value] : [value];
}
