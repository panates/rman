import type { RunService } from '../../services/run.service.js';
import type { VersionPlanService } from '../../services/version-plan.service.js';
import type { BinPath } from '../../utils/bin-path.js';
import type { RmanApplication } from '../application.js';
import type { Repository } from '../classes/repository.js';
import type { Workspace } from '../classes/workspace.js';
import type { DependencyUpdater } from './dependency-updater.js';
import type { Manifest, ManifestProvider } from './manifest.js';

/**
 * **One technology, as a whole** - Node, Cargo, Maven. Everything rman needs in order to treat a
 * directory as a package of that technology. Declare one with {@link definePlatform} and list it in
 * a config's `platforms` key.
 *
 * **Everything optional is answered by its absence**, never by a default rman invented - see
 * `basePlatform`.
 */
/* **This was called `Plugin`, and the name was a lie.** `manifestProvider` is required, which makes
 * the type a *platform* by definition: a package that only ships commands never touches it, because
 * commands are a config key. So the narrow thing took the narrow name, and `Plugin` became the
 * broad one that may carry platforms - a plugin *provides* platforms, and may provide more than
 * one (a package shipping both `maven` and `gradle` is one plugin, two platforms).
 *
 * These were six independent fields on a plugin, each with its own registry, and declaring one
 * without the others type-checked. It is not a shape that admits sense: `getRunSteps` reads
 * `pkg.manifest.raw?.scripts`, so contributing npm's step source without npm's manifest reader
 * leaves it parsing whatever another technology produced. The coupling was already real; only the
 * type failed to say so.
 *
 * **`RmanPlugin` and `TechStack` used to be two types and are now one.** The plugin existed solely to
 * *register* the stack - its whole `init` was `ctx.addTechStack(...)` plus a command or two - and
 * once a config carries commands and publish targets itself, that registration step has nothing
 * left to do. What remains of a plugin is the technology, so that is what the type is.
 *
 * **`manifestProvider` stays grouped rather than flattened in here**, and it was tried the other
 * way first: nine members about one file - reading it, writing it, what it declares, how its
 * versions are numbered, stamped and looked up on a registry - are more legible as a named group
 * than as nine siblings of `getBinPaths`. The name also keeps its distance from `Package.manifest`,
 * which is the *data* this produces rather than the reader. */
export interface Platform {
  /**
   * **The ecosystem this speaks for**, surfaced on every package it reads as `Package.provider` -
   * `'node'` for the built-in of that name. Short and about the technology, not about the file.
   *
   * This is what lets code that *does* know one ecosystem check before acting on a package -
   * `if (pkg.provider === 'node')`. It is also the de-duplication key: registering twice under one
   * name is refused.
   */
  /* Not about the file: `manifestProvider.fileName` already says `package.json`, and a name
   * repeating it would tell a caller nothing it did not have.
   *
   * The check matters most in a repository holding more than one ecosystem, since a manifest is
   * read per directory and two packages can legitimately answer to different technologies.
   * Registering twice is refused because it would define the same commands twice and yargs does
   * not survive that. */
  name: string;

  /** Where this technology's packages keep their identity, and how to change it - reading and
   *  writing the manifest, what it declares as dependencies, how its versions are numbered,
   *  stamped, and looked up on a registry. */
  manifestProvider: ManifestProvider;

  /** The directories below one package's directory that hold packages - npm reads `workspaces`,
   *  Cargo `[workspace] members`. Asked for every directory this platform claimed, so a nested
   *  workspace is found too. `undefined` or an empty list when the directory has no children. */
  getWorkspace?: Workspace.Provider;

  /** Directories to put in front of a child process's PATH, so a command an author wrote
   *  (`eslint .`) runs the repository's pinned copy - `node_modules/.bin` walked up the tree, for
   *  npm. Every platform contributes, unlike the seams above where the first answer wins. */
  /* Every platform contributes because a PATH is a list, and a polyglot repository wants both
   * ecosystems' binaries reachable. */
  getBinPaths?: BinPath.Provider;

  /**
   * What the *package itself* declares for a lifecycle script, from this technology's own files -
   * npm's `package.json` `scripts`, with `pre<script>`/`<script>`/`post<script>`.
   *
   * A query: it returns what the package declares and rman decides what to do with it.
   * `run`/`build`/`test` ask, and so does `version`, whose `preversion`/`version`/`postversion` are
   * the same shape.
   */
  /* **A query, not a hook, and not build-specific** - which is why it is `getRunSteps` rather than
   * anything beginning `on`. `version` asks through `runLifecycleSlot` → `contributedSlots`. A name
   * mentioning `build` would have been wrong about half its callers. */
  getRunSteps?: RunService.StepSource;

  /** How this technology's releases are planned - where a package's change boundary comes from
   *  when it has no release tag, and how far into its group a bump reaches. */
  versionPlanner?: VersionPlanService;

  /** How this technology's dependencies are checked against their registry and moved forward -
   *  what `rman deps` asks. Absent, `deps` leaves this technology's packages alone. */
  dependencyUpdater?: DependencyUpdater;
}

/**
 * A name, and something to do once the core has finished one of its two stages. Declare it with
 * {@link definePlugin} and list it in a config's `plugins` key.
 *
 * A plugin and a {@link Platform} are unrelated: a technology is a `platforms` entry, and a
 * platform put in `plugins` is refused with a message naming the right key. Commands and publish
 * targets are config keys too, so a package contributing only those needs no plugin.
 */
/* **`Plugin.platforms` and `init` are gone.** Nothing produced a `platforms` list - no built-in
 * shipped a technology through a plugin - and every `init` in the tree was a test fixture. A
 * technology reaches a repository through the `platforms` key, the route `commands` and
 * `publishTargets` already took. */
export interface Plugin {
  /** How this plugin is named in messages, and the de-duplication key: registering twice under one
   *  name is refused. */
  name: string;

  /**
   * Run inside `Repository.create` once this plugin is on the application, **before the repository
   * is attached** - `ctx.app.repository` throws here.
   *
   * This is where a plugin registers what the config keys have no word for: a service, a seam the
   * core does not name yet. Reached through `ctx.app`.
   *
   * The configs have already been read and the directories walked by then, so a platform added to
   * `ctx.app.platforms` here claims no directory - a technology belongs in the `platforms` key.
   */
  /* **The front door is the config, not this.** Technologies, commands and publish targets are
   * `platforms`, `commands` and `publishTargets` keys - a plugin contributing any of those declares
   * them in its own config and needs no hook at all. What is left here is the remainder. */
  afterInitApplication?(ctx: PluginContext): void | Promise<void>;

  /**
   * Run once the repository is **resolved** - every package found, every config baked, the
   * dependency graph linked.
   *
   * The stage `afterInitApplication` cannot reach: that one runs inside `Repository.create` before
   * the repository is attached, so `ctx.app.repository` throws there.
   */
  /* **`afterInit…`, because the name has to answer *when*.** `initRepository` was the first
   * spelling and it reads as *initialize the repository*, which is not what a plugin does here -
   * the core has already done that, and this is the plugin's turn. Both are spelled the same way so
   * neither has to be read twice. The `on` prefix was the alternative (`onRepositoryReady`) and is
   * the repository's own convention for a hook - `getRunSteps` is deliberately not `on*` because it
   * is a query - but it names a *state* where this names the core operation you can go and read.
   *
   * **This exists because the workaround did not cover everybody.** The advice used to be "anything
   * wanting the repository belongs in a command's factory, which runs once there is one" - true,
   * and no help at all to a plugin that contributes no command. There was nowhere to put it.
   *
   * **Two moments, and deliberately not a hook bus.** Every later point a plugin might want already
   * has a mechanism it would compete with - `run.<script>.before`/`.after`, `version.<slot>`,
   * `publishTargets` - and a second way in means a precedence rule between them that nothing can
   * make obvious. These two are the only boundaries the core itself has. */
  afterInitRepository?(ctx: PluginRepositoryContext): void | Promise<void>;
}

/** Types used by {@link Plugin}. */
export namespace Plugin {
  /** What a value was declared as: `'platform'` or `'plugin'`. Tested by {@link isPlatform}. */
  export type DeclaredKind = 'platform' | 'plugin';
}

/**
 * What {@link Plugin.afterInitApplication} is handed.
 */
/* An object rather than a bare parameter so a member added later breaks nothing already written
 * against it - the same reason `CommandContext` is one, which has already paid for itself twice. */
export interface PluginContext {
  /** The running application. Its `repository` throws in `afterInitApplication` - none exists
   *  yet. */
  app: RmanApplication;
}

/** What {@link Plugin.afterInitRepository} is handed - the application, plus the repository that now
 *  exists. */
export interface PluginRepositoryContext extends PluginContext {
  /** The resolved repository - every package found and its config interpolated. */
  repository: Repository;
}

/**
 * **What `value` was declared as**, or `undefined` for anything that was not - a plain object, an
 * arbitrary module export, a config.
 */
/* **One mark carrying the kind, rather than one mark per type.** The mark used to be `true`, so it
 * could answer *whether* something was declared and never *what* - which left `isPlatform` testing
 * for `manifestProvider`, a structural guess, and left the loader unable to say the one useful
 * thing about the commonest mistake: that a platform was put in `plugins`.
 *
 * A symbol per type was the alternative and this is the same information for less machinery. The
 * key has to be a **hoisted function** (see `declaredKey`), which is a trap every additional key
 * would repeat; `isDeclared` stays one lookup instead of an OR someone has to remember to extend;
 * and a third declarable slots in as a new string - `publishTargets` is checked structurally today
 * (`typeof target.name === 'string'`) and is the obvious next one, though nothing is being built
 * for it here.
 *
 * **The value was `true` before this**, and `Symbol.for` is shared - so an object marked by an
 * older copy of rman in the same process now reads as undeclared. 2.0 is unreleased and the mark
 * is 2.x's own, so there is nothing in the field to be compatible with. */
export function declaredKind(value: unknown): Plugin.DeclaredKind | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const kind = (value as Record<symbol, unknown>)[declaredKey()];
  return kind === 'platform' || kind === 'plugin' ? kind : undefined;
}

/** Whether `value` came from `definePlatform` or `definePlugin`. */
export function isDeclared(value: unknown): boolean {
  return declaredKind(value) !== undefined;
}

/**
 * Declares a **platform** - one technology, whole. Returns the same object, marked as a platform
 * (the mark is non-enumerable).
 *
 * A config's `platforms` key refuses an object that did not come through here, and so does a
 * module a `platforms` glob loads. A platform put in `plugins` is refused with a message naming
 * `platforms`.
 *
 * @example
 * ```ts
 * import { definePlatform } from 'rman';
 *
 * export default definePlatform({ name: 'cargo', manifestProvider: cargoManifest });
 * ```
 */
export function definePlatform(platform: Platform): Platform {
  return brand(platform, 'platform');
}

/**
 * Declares a **plugin** - a name and whatever it wants to do at one of the two stages. Returns the
 * same object, marked as a plugin (the mark is non-enumerable).
 *
 * A config's `plugins` key refuses an object that did not come through here - a plain
 * `{ name, ... }` object is how an rman 1.x plugin looks. A plugin put in `platforms` is refused
 * too.
 *
 * @example
 * ```ts
 * import { definePlugin } from 'rman';
 *
 * export default definePlugin({
 *   name: 'audit',
 *   afterInitRepository({ repository }) {
 *     // every package is known here
 *   },
 * });
 * ```
 */
export function definePlugin(plugin: Plugin): Plugin {
  return brand(plugin, 'plugin');
}

/**
 * Whether `value` is a platform - **what it was declared as**, not what it looks like.
 */
/* It used to ask whether `manifestProvider` was present, which was the only test available while
 * one type was both halves. As a question about an arbitrary import that is a guess, and it gets
 * the commonest mistake exactly backwards: a config object carrying a `manifestProvider`-shaped key
 * would pass, and a platform someone forgot to declare would be reported as an rman 1.x plugin.
 *
 * The cost, stated: an undeclared platform-shaped object is no longer a platform. Everything
 * arriving through a config has to be declared anyway, and every `registerPlugin` caller in the
 * tree passes a `definePlatform(...)` result. */
export function isPlatform(value: unknown): value is Platform {
  return declaredKind(value) === 'platform';
}

/** Whether `value` is a plugin - again by declaration, so a platform is not one. */
export function isPlugin(value: unknown): value is Plugin {
  return declaredKind(value) === 'plugin';
}

/**
 * The platform a package gets when **none** claimed its directory - a repository naming no
 * platform, or a directory none of the named ones recognized. Its `name` is empty, so
 * `Package.platform` is never `undefined`.
 *
 * **A package on this platform is named after its directory, at version `0.0.0`** - its manifest
 * reads as nothing. A directory a config's `packages` key lists, or one whose `platform` key names
 * a technology that does not recognize it, is refused instead of falling back to this.
 *
 * Every optional member is absent, and the absences are the behaviour:
 *
 * - a reader that recognizes nothing → `Manifest.read` falls through to its own empty manifest,
 *   exactly as it does when no plugin answers;
 * - no `getWorkspace` → a repository naming no plugin has no packages beyond itself, which is the
 *   boundary working rather than failing (`workspaces` in a `package.json` is npm's idea);
 * - no `getBinPaths` → nothing is prepended to a child process's PATH, so the inherited one
 *   stands on its own rather than being guessed at;
 * - no `getRunSteps` → a package's steps come from its `.rmanrc` alone, the core's only source;
 * - no `versionPlanner` → `version` fails naming the key, rather than releasing a
 *   plausible but untrue set of packages from a default nobody chose.
 */
/* It exists so `Package.platform` need not be optional. `Package.provider` was an empty string for
 * exactly this case, and every reader had to know that; an object with an empty `name` says the
 * same thing without a guard, and `pkg.provider === 'node'` - the check docs/decisions/platforms.md
 * prescribes - reads the same either way.
 *
 * **Every documented behaviour of "no plugin" survives unchanged**, because the absences are the
 * behaviour. */
export const basePlatform: Platform = definePlatform({
  name: '',
  manifestProvider: {
    name: '',
    fileName: '',
    /** Recognizes nothing, which is the point: `Manifest.read` falls through to its own empty
     *  manifest exactly as it does when no plugin answers. */
    read: (): Manifest | undefined => undefined,
    write: (): void => undefined,
  },
});

/**
 * **Marks an object as declared through one of the factories below**, so `loadPlugins` can tell a
 * 2.x contribution from anything else that happens to have the same shape.
 *
 * It exists for one measured case, and there is no structural check that could replace it: an rman
 * **1.x plugin was `{ name, init }`**, and under this split a 2.x plugin that only runs an `init`
 * is *also* `{ name, init }`. They are indistinguishable by shape. The guard used to be
 * `manifestProvider` being required - which only worked while the one type was both halves.
 *
 * Non-enumerable, so it never reaches `JSON.stringify`, `rman config` or a `toEqual` diff, the same
 * way `ORIGINS` and `PREVIOUS_VALUES` travel.
 *
 * The cost, stated rather than hidden: a plain object literal in `plugins` is no longer accepted.
 * `definePlatform`/`definePlugin` is one import and one call, and it is the explicit declaration
 * that a runtime check needs - a type cannot reach a JavaScript config.
 *
 * **A function rather than a `const`, and that is not a preference.** The file layout puts private
 * declarations below the exported ones, and `basePlatform` is an exported const whose initializer
 * *calls* `definePlatform` - so a `const DECLARED` below it sits in its temporal dead zone while the
 * module is still evaluating. Measured: the whole suite failed to load with
 * `ReferenceError: Cannot access 'DECLARED' before initialization`. A function declaration hoists,
 * so the key is resolved when it is asked for instead of when the module reaches this line.
 *
 * **`Symbol.for`, so two copies of rman in one process agree about the mark.** A per-module symbol
 * would have a plugin declared against one copy refused by the other - with a message about rman
 * 1.x plugins, which is the one explanation guaranteed to be wrong.
 */
function declaredKey(): symbol {
  return Symbol.for('rman.declared');
}

/** Stamps the mark, non-enumerably, and hands the object back. */
function brand<T extends object>(value: T, kind: Plugin.DeclaredKind): T {
  Object.defineProperty(value, declaredKey(), { value: kind, enumerable: false, configurable: true });
  return value;
}
