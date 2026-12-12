import type { ConfigValue, RmanConfig } from '../../interfaces/rman-config.interface.js';
import type { PackageFilterOptions } from '../../utils/package-filter.js';
import type { RmanApplication } from '../application.js';
import type { Package } from '../classes/package.js';
import type { Repository } from '../classes/repository.js';
import type { RunStepValue } from './run-step.js';

/**
 * **Where a package's artifact ships, as a contribution** - one answer to "is this version on the
 * registry, and how do I push it", registered by a plugin and used by the `publish` command.
 *
 * A config contributes targets through its `publishTargets` key, in declaration order. The core
 * registers `docker`, `cloudflare` and `spm`; the `node` built-in contributes `npm`
 * ({@link NpmPublishTarget}).
 *
 * A target owns three things:
 *
 * - **Which packages are its own by default** (`platforms`, `claims`).
 * - **Its own CLI options**, merged into `publish`'s by the command.
 * - **`getPlan`/`applyPlan`** - what it would publish, then publishing it. `--dry-run` and the
 *   confirmation prompt are the command's business, not the target's.
 */
/* `publish` used to be `rman-node`'s command, and that was backwards in a way worth stating: the
 * command itself is about a *repository* - which packages are candidates, which versions are
 * already out there, what order to push them in, what to print - and none of that is npm's. What is
 * npm's is one answer to "is this version on the registry, and how do I push it", which is exactly
 * the size of this interface. Docker publishing was in the core all along and could only be reached
 * through a Node plugin's command; a Cargo repository could reach neither.
 *
 * So: the core ships `publish` and the `docker` target, the `node` built-in contributes `npm`, and a
 * repository in any other ecosystem contributes its own without either package knowing about it.
 *
 * A target owns three things and no more. Every flag that only meant something to npm (`--access`,
 * `--tag`, `--otp`, `--registry`, `--userconfig`, `--contents`, `--package-manager`) is declared on
 * the target now instead of on a command the core would otherwise have to know them all in
 * advance. `getPlan`/`applyPlan` is the same two-step shape every other rman service uses, and the
 * reason `--dry-run` and the confirmation prompt are the command's business rather than each
 * target's. */
export interface PublishTarget {
  /** The name `publish.target` and `--target` use, and the label printed beside a package. */
  readonly name: string;
  /** One line for `--target`'s help in `rman publish --help`. */
  /* A reader asking `rman publish --help` in a polyglot repository has no other way to find out
   * which targets are even installed. */
  readonly describe?: string;
  /**
   * This target's own flags, merged into `publish`'s options.
   *
   * Flat, not namespaced; two targets declaring the same name make `publish` throw, naming both.
   * Name a flag for the target when it genuinely belongs to one (`--docker-namespace`).
   */
  /* Flat, not namespaced: `--tag` reads better than `--npm-tag`, and two targets colliding on a
   * name is refused loudly by the command rather than resolved by a rule nobody would remember. */
  readonly options?: Record<string, RmanConfig.CommandOption>;
  /**
   * Applied after every target without it. For a target whose artifact is built **from** what the
   * others publish - an image whose `Dockerfile` runs `npm install` - and so has to wait for them.
   */
  /* Measured on `panates/syncbridge`: targets were applied in registration order, the core's
   * `docker` first, and the image's `npm install` asked the registry for `@syncbridge/common@0.13.9`
   * while the `npm` target had not yet published it - `ETARGET No matching version found`, and the
   * release failed on a version that went up a minute later. */
  readonly publishesLast?: boolean;
  /**
   * The technologies this target is for, by `Platform.name` - `['node']` for `npm`. Absent means
   * every platform, which is what a technology-agnostic target says (`docker` declares none).
   *
   * On its own it is the whole of `claims`: a package of one of these platforms that declares no
   * `publish.target` ships here. With `claims` beside it, this narrows first and `claims` decides
   * within.
   *
   * The same word `CommandMetadata.platforms` uses, and the same question.
   */
  /* Any package can carry a Dockerfile, so `docker` declares none.
   *
   * It does **not** override a package's own `publish.target` - see `shipsTo`. A Cargo package
   * writing `publish: { target: 'npm' }` still ships to npm, deliberately: this is the default for
   * a package that said nothing, not a rule about who may say what. That is the one place it parts
   * from `CommandMetadata.platforms`, which is a hard limit. */
  readonly platforms?: string[];
  /**
   * Whether a package that declares **no** `publish.target` at all ships here.
   *
   * Absent means never - the target is opt-in, which is what `docker` is - unless `platforms` says
   * otherwise, in which case that is the answer. Present, it decides for the packages `platforms`
   * let through.
   */
  /* `npm`'s used to be `pkg.provider === 'node'` written out, and `platforms: ['node']` says it
   * now. Either way it is the fix for a real bug rather than a nicety: the default used to be a
   * hardcoded `['npm']` in the core, so `rman list --json` reported `publishTargets: ["npm"]` for a
   * Cargo package and `publish` treated it as an npm candidate. A default only the ecosystem can
   * state had been written down by someone who could not know it.
   *
   * It stays beside `platforms` because a target may claim on something else entirely - a package
   * holding a Dockerfile, a package that is not private - which a list of platform names cannot
   * say. */
  claims?(pkg: Package): boolean;
  /**
   * Why this target would leave a package it ships to alone, or `undefined` when it would not -
   * answered from the config and the manifest alone, with no registry and no build.
   *
   * `publish.skip` is the core's and is asked before this (see `skipReasonFor`); a target answers
   * only what is its own, such as npm's `private`.
   *
   * A target implementing it should call the same function from its own `getPlan`, or `rman list`
   * and the plan can disagree about which packages ship.
   */
  /* **What `rman list` greys out**, and why it is a member rather than a call to `getPlan`: a plan
   * asks the registry, one round trip per package, and an inventory must not. So the rule has to be
   * the plan's own rule stated once - npm's `getPlan` calls the same function - or the two would
   * disagree about which packages ship. */
  skipReason?(pkg: Package): string | undefined;
  /**
   * The name `rman list` shows for this package when it says more than `name` does - npm's is the
   * registry's host, `npm.pkg.github.com` for GitHub Packages. `undefined` shows `name`.
   */
  /* A label, never an identity: `--target` and `publish.target` still take `name`, so a package
   * shown as `npm.pkg.github.com` is still published with `--target npm`. */
  labelFor?(pkg: Package): string | undefined;
  /**
   * Waits until what `applyPlan` just published is served by this target's registry, and returns
   * the entries that still are not when it gives up - none when everything showed up.
   *
   * Asked by `publish` before a `publishesLast` target runs, so an image built from these packages
   * finds them. Absent, nothing waits for this target.
   */
  /* **A registry does not serve a version the moment it accepts it.** npm answers a publish with
   * "may take a few minutes to become available", and an image built in the same run whose
   * `Dockerfile` runs `npm install` lands inside that window - `ETARGET No matching version found`
   * on a version that is there a minute later. Running `docker` after `npm` was necessary and not
   * enough; this is the other half. A question each target answers for its own registry, so the
   * core knows nothing about npm. */
  waitUntilAvailable?(ctx: PublishTarget.Context, published: PublishTarget.Entry[]): Promise<PublishTarget.Entry[]>;
  /** What this target *would* do - never publishes. Called even under `--dry-run`. */
  /* Being called under `--dry-run` is the whole point of the split. */
  getPlan(ctx: PublishTarget.Context): Promise<PublishTarget.Entry[]>;
  /** Publishes every `'publish'` entry in `plan`, and returns what it did. */
  applyPlan(ctx: PublishTarget.Context, plan: PublishTarget.Entry[]): Promise<PublishTarget.Entry[]>;
}

/** Types used by {@link PublishTarget}. */
export namespace PublishTarget {
  /**
   * What a target is handed, once per call.
   *
   * `args` is the parsed argv, untyped: a target reads the options it declared out of it.
   */
  /* Untyped on purpose: a target declared its own options, so it is the only thing that knows their
   * names and types, and the core cannot be made to know them without becoming the thing this
   * interface exists to stop it being. */
  export interface Context {
    /** The running application - its logger and services. */
    readonly app: RmanApplication;
    /** The repository being published. */
    readonly repository: Repository;
    /** The filters every target shares, read off argv once by the command. */
    readonly options: Options;
    /** The whole parsed argv - a target reads the options it declared out of this. */
    readonly args: Record<string, any>;
  }

  /** The options every target shares - the package filters plus `ignoreDirty` - read off argv
   *  once by `publish`. */
  export interface Options extends PackageFilterOptions {
    /** A package with uncommitted local changes is excluded (`'skip'`) instead of aborting the
     *  whole plan (`'error'`). */
    ignoreDirty?: boolean;
  }

  /**
   * One package's outcome for one target.
   *
   * `'skip'` and `'error'` differ in what they do to the run: an error aborts before anything is
   * published, a skip is a package the plan deliberately leaves alone. A target may add fields of
   * its own (docker carries the resolved image reference); `detail` is the one the command prints,
   * so whatever a target wants shown beside a package goes there.
   */
  export interface Entry {
    /** The package this entry is about. */
    package: Package;
    /** The version to publish, or already published - normally the package's current version. */
    version: string;
    /**
     * - `'publish'`: in a plan, to be published; returned by `applyPlan`, published.
     * - `'skip'`: deliberately left alone (a dirty package under `ignoreDirty`, say).
     * - `'up-to-date'`: the registry already has this version.
     * - `'error'`: cannot be, or failed to be, published - `reason` says why.
     */
    status: 'publish' | 'skip' | 'up-to-date' | 'error';
    /** Printed after the package name - docker's resolved `<namespace>/<image>`, for instance. */
    detail?: string;
    /** Why the entry is `'skip'`, `'up-to-date'` or `'error'`, in one line. Usually absent on
     *  `'publish'`. */
    reason?: string;
    /**
     * What `applyPlan` actually pushed, when the registry names it by content: `ref` is where it went
     * and `digest` the content address the registry returned. Set by a target on a published entry,
     * never in a plan - nothing has been pushed yet there.
     */
    /* **For a deploy pinned to what was built**, asked for by `syncbridge-io/syncbridge`: production
     * pulls `<image>@sha256:...`, never a tag, and the digest has to come from the push itself in
     * the same run - re-read from the registry by a later job, a tag moved in between would be what
     * gets deployed. docker sets it; npm's integrity is not an address anything deploys by. */
    artifact?: { ref: string; digest: string };
  }
}

/**
 * `publish.before` / `publish.after`, and the same pair in every `publish.<target>` block - steps run
 * in the package's directory around its publish, in this order: `publish.before`, then for each
 * target `publish.<target>.before`, the publish, `publish.<target>.after`, and `publish.after` once
 * every target has published it.
 *
 * Only for a package with something to publish - never for one `up-to-date` or skipped, never under
 * `--dry-run`. A failing `before` fails that package (for every target, or for that one) with the
 * step's output as the reason. A shell step sees `RMAN_PUBLISH_TARGET` (that target) or
 * `RMAN_PUBLISH_TARGETS` (all of the package's, comma separated).
 */
export interface PublishHookKeys {
  /** Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list. */
  before?: RunStepValue | RunStepValue[];
  /** Run after publishing succeeded. */
  after?: RunStepValue | RunStepValue[];
}

/**
 * `publish.<target>.files` - files copied into the package just before that target publishes it,
 * and put back afterwards. Every target's block takes it; `publish` itself does the copying.
 */
export interface PublishFilesKeys {
  /**
   * Destination → source, both relative to the package:
   * `{ "dist/config.json": "deploy/cloudflare/config.json" }`. A source may be a file of any kind
   * or a directory. What a destination held is moved aside and put back once the target is done, so
   * each target sees only its own files.
   */
  files?: ConfigValue<Record<string, string>>;
}

/**
 * **A target's name, and deliberately not a union.**
 *
 * It was `'npm' | 'docker'`, the type half of a bug whose runtime half was a hardcoded `['npm']`
 * default, so `rman list --json` reported `publishTargets: ["npm"]` for a Cargo package. Both are
 * gone together - which targets exist is whatever the repository's plugins contribute
 * (`RmanApplication.publishTargets`), so a union here would mean the core naming plugins it cannot
 * know about, exactly as `Package.provider` must not.
 *
 * A name nothing implements is caught where the facts are, by `publish` itself, naming the targets
 * this repository does have.
 */
export type PublishTargetName = string;

/**
 * The targets a package **declares**, or `undefined` when it declares none - which is not the same
 * as an empty list, and the difference is what `claims` is asked about.
 */
export function declaredTargets(pkg: Package): string[] | undefined {
  const declared = pkg.config.publish?.target;
  if (declared === undefined) return undefined;
  return Array.isArray(declared) ? [...declared] : [declared];
}

/**
 * Whether `pkg` ships to `target`: its own `publish.target` decides when it has one, and the
 * target's `platforms`/`claims` decide when it does not.
 */
/* **A declared `publish.target` is the last word**, and neither `platforms` nor `claims` is asked
 * after it - a package naming a target has said where it goes, whatever ecosystem it is. Narrowing
 * that would turn a default into a rule about who may say what. */
export function shipsTo(pkg: Package, target: PublishTarget): boolean {
  const declared = declaredTargets(pkg);
  if (declared) return declared.includes(target.name);
  /** `platforms` narrows first; `claims` decides within what it let through. With only `platforms`,
   *  belonging to one of them *is* the claim; with neither, the target is opt-in. */
  if (target.platforms?.length && !target.platforms.includes(pkg.provider)) return false;
  if (target.claims) return target.claims(pkg);
  return !!target.platforms?.length;
}

/** Every registered target `pkg` ships to, in registration order. Ask this (or `shipsTo`) rather
 *  than reading `publish.target`, so a caller agrees with `publish` and `rman list`. */
/* The single answer to "where does this package go", so `publish` and `list --json` cannot
 * disagree about it. */
export function targetsOf(app: RmanApplication, pkg: Package): PublishTarget[] {
  return app.publishTargets.all.filter(target => shipsTo(pkg, target));
}

/** Why `target` would leave `pkg` alone, or `undefined` when it would publish it:
 *  `.rmanrc "publish.skip"`, which excludes a package from every target, and then the target's own
 *  `skipReason`. */
export function skipReasonFor(pkg: Package, target: PublishTarget): string | undefined {
  if (pkg.config.publish?.skip) return 'excluded via .rmanrc "publish.skip"';
  return target.skipReason?.(pkg);
}

/** Names in a package's `publish.target` that no registered target answers to. */
/* A misconfiguration that used to be caught by a `choices: ['npm', 'docker']` the core can no
 * longer write down. */
export function unknownTargets(app: RmanApplication, pkg: Package): string[] {
  const declared = declaredTargets(pkg);
  if (!declared) return [];
  const known = new Set(app.publishTargets.all.map(t => t.name));
  return declared.filter(name => !known.has(name));
}
