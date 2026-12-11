import type * as yargs from 'yargs';
import type { RmanApplication } from '../core/application.js';
import type { CodeSubtree } from '../core/config/config-paths.js';
import type { CommandContext, CustomCommand } from '../core/interfaces/custom-command.js';
import type { Platform, Plugin } from '../core/interfaces/plugin.js';
import type { PublishTarget } from '../core/interfaces/publish-target.js';
import type { RunConditionFn, RunStepFn, RunStepValue } from '../core/interfaces/run-step.js';
import type { ConfigValueContext } from './config-scope.interface.js';

/**
 * The shape of `.rmanrc`/`.rmanrc.yml`/`.rmanrc.cjs`/`.mjs`/`.js` (and `package.json`'s own
 * `"rman"` key). A directory declares at most one of them: two config files in one directory are
 * an error naming both. Every field is optional and cascades from the repository root down to each
 * package's own directory.
 *
 * A bare `.rmanrc` is JSON, `.rmanrc.yml` is YAML, and the three module forms are loaded as
 * CommonJS or ESM. A module may export a function instead of the object; rman calls it (and awaits
 * it) and uses what it returns.
 * Purely a typing aid - never read by rman itself, which only ever sees the plain JS object a
 * config file exports.
 *
 * `RmanConfigKeys` holds the keys no command owns; `CommandConfigs` is what every command
 * contributes its own keys into (see `CommandContribution`).
 *
 * This is the type a config *author* writes: a value may be written as a **function**, which rman
 * calls while the config resolves. `ResolvedConfig`, derived from it, is what a *reader* of
 * `pkg.config` gets. Every option a command declares may be written as a function (see
 * `CommandConfigFromMetadata`).
 */
/* **Two halves, and the split is who declares a key.** This used to be two files and two types
 * both called `RmanConfig` - one for the config shape, one for the command declarations - which is
 * why the package could not export the second at all.
 *
 * **One type could not be both the author's and the reader's**: by the time anything reads
 * `pkg.config` a value function has already been called. Answering only the reader's question is
 * what this type used to do, and it made `docs/rman.md`'s own
 * `changelog: { filePath: ({ vars }) => ... }` a compile error.
 *
 * **The direction matters, and it was measured the wrong way round first.** Widening this type
 * while `Package.config` still used it moved the cast to every **read** - six sites broke
 * (`version.command.ts`, `publish-target.ts`, `changelog.service.ts`, three in
 * `github-release.service.ts`). The widening was right; leaving the reader on the same name was not.
 * So the author's view is the declared one and the reader's is computed: see `Resolved`, which also
 * records the two guards that make a mechanical transform safe here.
 *
 * **Deriving the other direction is what cannot work, and the reason is this name.** `RmanConfig` is
 * also a **namespace** (`RmanConfig.CommandConfigs`, `CommandContribution`, …) that the `node` built-in
 * augments; a `type` alias cannot merge with a namespace, and the resulting circular reference
 * resolves to `{}` **silently** - measured, every key then read as "does not exist", `vars` and
 * `run` included. A derived *reader* view needs no such merge, which is why it is the half that is
 * derived.
 *
 * Which keys may be written as a function is not a judgement made key by key: every option a
 * command declares is one, because an option's value is by construction a value rather than a step
 * (`CommandConfigFromMetadata`). Only the hand-written `Extra` keys are decided individually, since
 * that is where a step key lives. */
export interface RmanConfig extends RmanConfigKeys, RmanConfig.CommandConfigs {
  /**
   * Configs to inherit from, merged **underneath** this one - a shared package
   * (`"@panates/rman-monorepo"`), one of rman's own presets (`"rman:node"`), a relative path, or
   * an array applied in declaration order, later entries winning.
   *
   * A bare name resolves through *this* file's own `node_modules`, so a subpath works too. The
   * target may be YAML, JSON, or a module exporting a config via `defineConfig` - ESM or CommonJS
   * (`.mjs`, `.cjs`, or a `.js` read as its nearest `package.json` says). It may itself `extends`
   * another; a cycle is an error naming the chain.
   *
   * **A key set to `null` in this file keeps the inherited value** rather than clearing it - the
   * merge skips `null` and `undefined`. In YAML that is a key with nothing after it (`run:`).
   * `extends` itself must be a non-empty string or a list of them; anything else is an error.
   *
   * **A target that cannot be found**: a relative or absolute path that does not exist is always
   * an error. A package or `rman:` preset that does not resolve is an error too, unless the caller
   * passed `onMissingExtends` to `Repository.create`; then it is reported there and left out. The
   * CLI passes one: it lists the missing presets, goes on under `--yes`, asks on a terminal, and
   * fails with no terminal to ask on (CI) unless `--yes` was given.
   *
   * Top level only: a `"[selector]"` block naming one is an error rather than a no-op.
   *
   * An inherited unmarked key behaves exactly as one written in this file: it reaches this
   * directory and every package below it. So the same base inherited by the root is the
   * repository's baseline, and inherited by a package's own `.rmanrc` is that package's. A base
   * that must always mean the root writes `"[/]"`.
   */
  /* A selector block naming one is refused because inheritance is a statement about this config
   * and not about the packages a selector names.
   *
   * Resolved away long before a reader sees one, and kept on this type because `rman config` prints
   * the object it was resolved from. */
  extends?: string | string[];
}

/**
 * One entry of `.rmanrc "commands"` - a command, or a **glob** naming `.js` modules that
 * `export default` one.
 *
 * Both authoring forms count as "a command": the declarative `app => ({ ... })` factory, which is
 * the one to write, and the `defineCommand({ ... })` object.
 */
/* The `defineCommand` object is the older form, the one a `.rman/*.mjs` uses. */
export type CommandEntry = string | CustomCommand | RmanConfig.CommandRegisterFunction;

/** One entry of `.rmanrc "publishTargets"` - a target, or a **glob** naming `.js` modules that
 *  `export default` one. */
export type PublishTargetEntry = string | PublishTarget;

/**
 * `.rmanrc "packageManager"`: one entry per technology, by `Platform.name`. Empty here - each
 * platform that has a package manager to choose adds its own entry by declaration merging.
 */
/* The same way `PublishTargetConfigs` collects the publish targets' blocks. */
export interface PackageManagers {}

/**
 * **The `.rmanrc` keys no command owns**, without `extends`. A key a *command* owns is declared
 * beside that command and arrives through `RmanConfig.CommandConfigs` instead.
 *
 * **A plugin adds its own keys here, by declaration merging** - the `node` built-in contributes
 * `clean`, so `pkg.config.clean` stays typed wherever it is read. (A *target's* block goes through
 * the `PublishTargetConfigs` slot instead: `publish.npm.*`, beside the core's own
 * `publish.docker.*`.)
 *
 * A config author annotates with the plugin's own name for the union - `RmanNodeConfig`.
 */
/* Kept separate from `RmanConfig` only so the two halves stay legible.
 *
 * The `node` built-in contributes `clean` from its own `augmentation/rmanrc.augmentation.ts`, so
 * the core does not have to know npm has a `node_modules` or that TypeScript has build output.
 *
 * Annotating with `RmanNodeConfig` is what makes the import that carries the augmentation explicit
 * rather than incidental. */
export interface RmanConfigKeys {
  /**
   * Plugins - a name and a hook run after one of the core's two stages (see `Plugin`). A
   * technology is not one of these: it goes in `platforms`, and a platform found here is refused
   * with a message naming that key.
   *
   * Each entry is **a plugin declared with `definePlugin`, or a glob naming `.js` modules that
   * `export default` one** - the same two forms `commands` and `publishTargets` take:
   *
   * ```js
   * // .rmanrc.mjs - the instance, which a JS config can hand over and a YAML one cannot
   * import { defineConfig, definePlugin } from 'rman';
   * export default defineConfig({
   *   plugins: [definePlugin({ name: 'audit', afterInitRepository({ repository }) {} })],
   * });
   * ```
   *
   * A *published* plugin is not usually named here at all: its package exports a config carrying
   * it, so the repository writes `extends` and the plugin arrives with everything else the package
   * declares.
   *
   * ```yaml
   * # .rmanrc.yml - a glob, anchored to this file's own directory
   * plugins: './plugins/*.js'
   * ```
   *
   * **A package name is not one of the forms**: naming a package here is refused with a message
   * saying so. A package's way in is `extends`.
   *
   * A plugin that cannot be loaded is an error, not a skip.
   *
   * **Always appends** across layers: a closer config adds plugins, never removes one.
   *
   * **Root level only**: an entry in a package's own `.rmanrc` is never seen.
   */
  /* A package's entry point exports an rman *config*, and a config's way into a repository is
   * `extends`, the key that means "merge this underneath mine" - so a package name here is refused
   * rather than half-read.
   *
   * **Root level only, and unlike `commands` this is forced rather than chosen**: `loadPlugins`
   * runs inside `Repository.create` *before* the packages are known, because a plugin's
   * `getWorkspace` is what finds them - so there are no package configs to read. */
  plugins?: string | Plugin | (string | Plugin)[];

  /**
   * **The technologies available here** - how a directory's packages are recognized, where they
   * are, how their versions are planned.
   *
   * Each entry is a `Platform`, or a **glob** naming `.js` modules that `export default` one - the
   * same two forms `plugins`, `commands` and `publishTargets` take. It **appends**: naming one
   * never means "and drop the ones my preset brought", so a polyglot repository writes
   * `extends: ['rman:node', 'rman:cargo']` and holds both. Read at any level, not only the root.
   *
   * ```js
   * // presets/node.js
   * export default defineConfig({ platforms: [new NodePlatform()], commands, publishTargets });
   * ```
   *
   * **Not the same key as `platform`** (singular), which *selects* one for a directory rather than
   * contributing it: this says what is available, that says which one a package is. A package-level
   * setting meant for one technology goes under `"[platform:node]"`.
   */
  /* It is a key of its own rather than a member of `Plugin` because `commands` and `publishTargets`
   * already are - a technology was the one contribution that needed a wrapper, and the wrapper is
   * what made `plugins` carry two shapes (`Plugin | Platform`) and a built-in name look like a
   * glob. All three arrive the same way now. */
  platforms?: string | Platform | (string | Platform)[];

  /**
   * **Which technology a package belongs to**, by `Platform.name`.
   *
   * ```yaml
   * extends: ['rman:node', 'rman:cargo']
   * "[/]":
   *   platform: node
   * ```
   *
   * **`platforms` contributes; this selects.** `platforms` (or `extends`) says which technologies
   * the repository has available; this says which one a directory's package belongs to, as an
   * ordinary cascading key declared wherever the answer changes. **It loads nothing**: a name no
   * registered platform answers to is an error, and the fix is `platforms` or `extends`.
   *
   * - **A declaration wins over the guess.** Without it, a directory belongs to the first
   *   registered platform whose manifest provider recognizes it (`app.platformFor`).
   * - **The named platform validates it, and a mismatch is an error** naming the file the platform
   *   looked for.
   * - **It cascades like any unmarked key**, so one line at the root covers a single-technology
   *   repository and a package's own `.rmanrc` overrides it for that subtree. `"[/]"` keeps it on
   *   the root package alone.
   * - Refused inside a `"[glob]"` block and inside a nested `"[/]"`.
   *
   * **A plain string, never a `${{ }}` expression** - an expression here is refused.
   */
  /* Which technology a given directory's package belongs to is a fact about the *package*, and a
   * repository may hold more than one - hence a cascading key.
   *
   * The first-registered-platform default is reasonable, and it is registration order deciding a
   * question about someone's code. Naming it takes the answer away from load order.
   *
   * A mismatch is an error because, if the named platform does not recognize the directory, the
   * declaration is simply untrue, and the alternative is a package reading as nameless at `0.0.0` -
   * which looks like a working repository.
   *
   * No expression, because this is read while the packages are still being found, so there is no
   * `pkg` for an expression to be about - it is what decides what a package *is*. An expression is
   * refused rather than passed through as a literal, which is what silently happened until it
   * was. */
  platform?: string;

  /**
   * **More package directories below this one**, beyond what its own technology lists - globs,
   * relative to the directory whose config says it.
   *
   * ```yaml
   * # .rmanrc.yml - a pnpm workspace with a Rust workspace beside it
   * extends: [rman:node, rman:cargo]
   * packages: [gateway]
   * ```
   *
   * Each matched directory is then claimed like any other: by its own `platform`, or by the first
   * loaded technology that recognizes it. One that no technology recognizes is an error naming the
   * directory, since listing it here says it is a package.
   *
   * Read from this directory's own config only, never cascaded.
   */
  /* Never cascaded because a glob is relative to the file that wrote it, and a parent's list
   * re-read in every child would look for `gateway/gateway`.
   *
   * **Why a key, and not a scan for manifests.** A directory is a package only when the technology
   * of the directory above lists it (`Workspace._discover`), so a Rust workspace beside a pnpm one
   * was never reached: node lists only `pnpm-workspace.yaml`'s members, and no Cargo.toml detection
   * can see a directory the walk never visits. Scanning the tree for manifests was set aside - it
   * picks up test fixtures and vendored crates. Asked for by panates/postgrejs (a `gateway/` Rust
   * workspace outside `pnpm-workspace.yaml`). */
  packages?: string | string[];

  /**
   * **The selector this package answers to** - what a `"[glob]"` block and `--scope`/`--ignore`
   * match against, overriding whatever its platform said.
   *
   * ```yaml
   * # packages/web/.rmanrc
   * name: web
   * ```
   *
   * For an ecosystem that cannot name a package: one where a package need not be named, or where
   * the name is an import path nobody would type after `--scope`, leaves `ManifestProvider.selector`
   * unanswered and the repository fills it in here. A Node repository never writes this -
   * `package.json#name` identifies the package.
   *
   * **It does not rename the package.** `pkg.name` is still what the manifest says, so tags,
   * changelogs and the registry are untouched; this sets `Package.selector`.
   *
   * **Unique within the repository, and checked**: two packages answering to one selector is an
   * error naming both directories.
   *
   * **Cascades like any unmarked key**, so one declaration above two packages gives them the same
   * address and fails the uniqueness check. Declare it in the package's own `.rmanrc`.
   *
   * **Not inside a `"[glob]"` block**, which is refused rather than ignored.
   */
  /* **The escape hatch for an ecosystem that cannot name a package, and only that.**
   *
   * The uniqueness check exists because two packages answering to one selector make `"[that]"` and
   * `--scope that` ambiguous, and the ambiguity is silent: the config reaches both and `getPackage`
   * returns whichever came first.
   *
   * Cascading is, for this key, almost always a mistake - the uniqueness check fires and says so.
   *
   * Refused inside a glob block because the glob matches the selector, so a block that sets it would
   * need its own answer to find itself. Read from the unmarked cascade for the same reason
   * `platform` is - before the package exists. */
  name?: string;

  /**
   * Where this repository keeps command modules of its own - a glob, or a list of them.
   *
   * ```yaml
   * commands: ['tools/commands/*.mjs']
   * ```
   *
   * Every non-built-in command - a repository's own or one a package contributes - arrives through
   * this key. `.rman/*.{js,mjs,cjs}` is its default value, and a package needs no plugin to
   * contribute a command.
   *
   * **A relative glob is anchored to the file that declared it**, not to the repository root, so a
   * shared config can ship commands with `commands: './commands/*.js'` and have it mean its own
   * directory.
   *
   * **Always appends**: a closer layer cannot *un*-say one.
   *
   * **A glob replaces the `.rman/` default and an instance does not.** The default applies only
   * when *no* glob was declared anywhere, so a shared config shipping its commands by glob takes
   * the `.rman/` directory away from every repository inheriting it. **A config meant to be
   * inherited should therefore list its commands individually.**
   *
   * Declared at any level, unlike `plugins` and `publishTargets`, so a package's own `.rmanrc` may
   * contribute one. The commands themselves are still repository-wide; a package declaring one is
   * contributing it to the repository.
   *
   * A module exports either form: the declarative `app => ({ ... })` factory, which is the one to
   * write, or the `defineCommand({ ... })` object. **`.ts` is not loadable**, so a TypeScript
   * repository compiles them first or writes them as `.mjs`.
   */
  /* **Where a command comes from, whoever ships it.** A repository writing one of its own, and a
   * package contributing three, reach yargs by this one key - so there is one source of
   * non-built-in commands and one precedence slot. `.rman/*.{js,mjs,cjs}` is simply this key's
   * default value rather than a second mechanism beside it, and a package needs no plugin to
   * contribute a command: a plugin is a *technology*, and a command is not one.
   *
   * The anchoring is done by `anchorContributions`.
   *
   * **Always appends** (`ALWAYS_APPEND`), like the other two contribution keys and for the same
   * reason: naming a directory of your own never means "and stop loading the ones my shared config
   * ships".
   *
   * **Trap: a glob replaces the `.rman/` default and an instance does not.** The key appends onto
   * other layers, not onto a built-in fallback, so the shared config's glob silently wins. Measured
   * both ways on the same pair of repositories: with the shared config declaring instances, the
   * consumer's own `.rman/hello.mjs` is in `rman --help`; with it declaring `'./commands/*.js'`,
   * that command is simply gone.
   *
   * Declared at any level because by the time this is read the packages exist. The commands are
   * repository-wide because there is one command list.
   *
   * **`.ts` is not loadable** because rman imports these in its own process, with no loader
   * registered. */
  commands?: CommandEntry | CommandEntry[];

  /**
   * Publish targets this repository has - where a package's artifact ships. An instance, or a glob
   * naming `.js` modules that `export default` one.
   *
   * The same two forms as `plugins` and `commands`. rman's own `docker` target is built in; the
   * `node` built-in contributes `npm`.
   *
   * Always appends. **Root level only, like `plugins`**; `commands` is the one of the three that is
   * read at any level.
   */
  /* The same two forms for the same reason: a target is a contribution, so a config declares it
   * rather than a plugin registering it by hand.
   *
   * Root level only for the same mechanical reason as `plugins` - both are read by `loadPlugins`
   * inside `Repository.create`, before there is a package whose config could be consulted. */
  publishTargets?: PublishTargetEntry | PublishTargetEntry[];

  /**
   * Values for `${{ vars.* }}` to read - a name for something the config would otherwise repeat:
   *
   * ```yaml
   * vars:
   *   outDir: build
   *   image: 'panates/${{ pkg.basename }}'
   * "[*]":
   *   publish:
   *     npm:
   *       directory: '${{ vars.outDir }}'
   * ```
   *
   * Any shape, and the values may themselves be expressions - they are evaluated for the package
   * reading them, so one `vars.image` gives each package its own.
   *
   * Like any unmarked key it reaches this directory and every package below it. A package (or a
   * `"[selector]"` block) overrides it **per key**, so redefining one var keeps the rest.
   *
   * `vars` may also be declared inside any nested block (`run.vars`, `run.build.vars`) to scope
   * that subtree - see `ScopedVars`. It is reserved at every level, so no script can be called
   * `vars`.
   */
  vars?: Record<string, unknown>;
  /**
   * The default verbosity of every command - `info` when unset. Read off the repository root
   * only. `--log-level` wins when given, and a value that is not one of the four is ignored (the
   * default `info` applies). Also the fallback for `run.<script>.logLevel`.
   */
  logLevel?: 'silent' | 'error' | 'info' | 'verbose';
  /**
   * Which package manager each technology uses, keyed by `Platform.name` - `{ node: 'pnpm' }`.
   * Cascades per package. A technology with no choice to make (Cargo has `cargo`) adds no entry.
   *
   * Under the `node` built-in, `packageManager.node` is `'npm'`, `'yarn'`, `'pnpm'` or `'bun'`.
   * The order is: `--package-manager` when given, then this entry, then the lockfile nearest the
   * package (its own directory, then each one up to the repository root), then `npm`. Two package
   * managers' lockfiles in that nearest directory are an error. `ci`, `install` and `info` read the
   * root's entry, `publish` each package's own. `deps` is the exception: it uses the root's
   * lockfile first and this entry only when there is no lockfile, or two. The old bare string
   * (`packageManager: pnpm`) is an error naming the spelling to use.
   *
   * An entry for a technology the repository does not load is ignored, so one shared preset can
   * name several.
   */
  /* **A map keyed by platform, because the question is a technology's.** It was a bare
   * `packageManager: pnpm` at the root, which said nothing about *whose* package manager: in a
   * polyglot repository Node's is npm/pnpm/yarn and Python's would be pip/poetry/uv. Subject first
   * and owner second, the order `publish.npm.*` already uses. The entries are contributed through
   * `PackageManagers`, so the core names no technology; an entry for a platform this repository
   * does not load is left alone, which lets one shared preset serve repositories of any kind. */
  packageManager?: PackageManagers;
  /**
   * Branch globs (micromatch) a command may run on - the others are refused. Unset means every
   * branch. Read off the repository root only.
   *
   * Checked by `run`, `build`, `test`, `exec`, `version`, `publish`, `github-release`, and the
   * `node` built-in's `ci` and `clean`. `--allow-branch` replaces this value when given; the two are
   * never merged. A detached HEAD, or a directory that is not a git repository, is never refused.
   */
  allowBranch?: string | string[];
  /**
   * Branch globs (micromatch) a command refuses to run on. Unset means none. Read off the
   * repository root only, by the same commands as `allowBranch`. `--ignore-branch` replaces this
   * value when given. A branch must pass both keys.
   */
  ignoreBranch?: string | string[];
  /**
   * Leave this package alone: **every command that acts on packages skips it** - `run`/`build`/
   * `test`, `exec`, `clean`, `publish`, `version`, `changelog`. Per-package cascaded, so a root
   * `"[selector]"` block can say it for several at once.
   *
   * For when only one command should stop: `run.<script>.skip` for a single script, `publish.skip`
   * for "never distributed, by any target" (which `changelog` also reads).
   *
   * **The commands that *report* ignore it** - `list` still shows the package. `changed` follows
   * `version`.
   *
   * Applied before `--deps`/`--dependents` expand the selection, so a dependency edge never brings
   * a skipped package back in.
   */
  /* One standing statement rather than a `skip` invented per command, which is what it was: three
   * separate keys carried it and none of them meant quite the same thing. The finer-grained ones
   * remain for when only one command should stop; `changelog` reuses `publish.skip` on purpose.
   *
   * The commands that report ignore it deliberately - `list` still shows the package because it is
   * still in the repository, and an inventory hiding part of one is answering a different question.
   * `changed` follows `version`, since its whole job is to say what `version` would do. */
  skip?: boolean;
  /**
   * The version group this package releases with. Per-package cascaded.
   *
   * - `true`, unset or `''` - the repository's default group.
   * - a name - joins the other packages naming the same group. At most 15 characters: a letter or
   *   digit, then letters, digits, `.`, `-` and `_`. Any other name is an error when a command reads
   *   the group, since `changelog.groupBy: 'group'` writes it into a file name.
   * - `false` - a group of its own: the package versions independently.
   */
  group?: boolean | string;
  /** Keyed by npm script name (e.g. `"build"`, `"lint"`, `"test"`). A bare string (or array of
   *  them) is shorthand for `{ exec: ... }` - `test: "mocha"` and `test: { exec: "mocha" }` mean
   *  exactly the same thing, and a bare function is the same shorthand for a function step. */
  run?: RmanConfig.RunConfig;
  /**
   * In-repo packages this one depends on **beyond what its own manifest declares** - purely for
   * rman's own dependency graph (topo-sort, `--deps`/`--dependents`, `run`'s scheduling, the version
   * cascade). Declared from the root via a selector (`"[pkg-a]": { dependencies: [...] }`) or in the
   * package's own `.rmanrc`.
   *
   * Each entry is a package **name, or a repository-relative directory** - tried in that order. A
   * directory is unique by construction where a name may not be.
   *
   * A list of edges only: no version ranges. Layered on top of the dependencies read from the
   * manifest, and the only way a repository whose manifests rman cannot read has a graph.
   */
  /* The path form is not a convenience: a name identifies a package only where the ecosystem
   * guarantees uniqueness, which npm does and others do not, while a directory is unique by
   * construction. It is the same reason `Workspace.Layout` carries paths and
   * `Package.dependencies` holds references rather than names.
   *
   * **A list, and only a list.** It used to accept a `Record<string, string>` too, documented as "an
   * explicit name → range map" - and the ranges went nowhere: the one reader took `Object.keys` and
   * dropped the values. Nor could they ever mean anything here, since the cascade works from groups
   * and severities, and `ManifestProvider.updateDependencyVersions` rewrites ranges in the
   * *manifest* - a range declared only in `.rmanrc` has no file to be written to. What this key
   * states is an **edge**, and an edge needs two ends and nothing else.
   *
   * **Core, and it has to be**: it is layered on top of whatever the manifest provider (`ManifestProvider.dependencies`)
   * read, and it is the *only* way a repository with no provider at all has a graph - a repo whose
   * manifests rman cannot read can still state its edges by hand. Moving it to an ecosystem plugin
   * would take that away from exactly the repositories that need it. */
  dependencies?: string[];
  /**
   * In-repo packages that go **inside this package's artifact** without being a run-time
   * dependency of it - a web UI a Docker image copies in through a build context, a directory a
   * build script bundles. Their changes count as this package's own: `version` bumps it for their
   * commits, its changelog lists them, and a publish target refuses to ship it while they have
   * uncommitted changes.
   *
   * Each entry is a package **name, or a repository-relative directory**, as in `dependencies`. An
   * entry naming no package is an error. A listed package is carried even when it takes a version
   * of its own.
   *
   * @example
   * ```json
   * { "carries": ["@acme/web-ui"] }
   * ```
   */
  /* **Declared, because nothing else says it.** A run-time dependency is found from the manifest
   * (`bundledPackages`); a build context is not a dependency, and reported on `syncbridge-io/
   * syncbridge`: `syncbridge-engine`'s image takes `web-ui/dist` through
   * `publish.docker.buildContexts`, so two commits to `web-ui` changed the image and `version`
   * answered "Nothing to version". Deriving it from `buildContexts` was weighed and set aside for
   * this, on the user's call: one list a reader can see, at the cost of stating twice what a build
   * context already says.
   *
   * **Core, beside `dependencies`, and top level rather than `version.carries`**: version,
   * changelog and every publish target's dirty check read it, so no one command owns it.
   *
   * **A versioned package listed here is carried too.** The manifest walk stops at one, since it
   * releases on its own and the cascade reaches its dependents - but an artifact that copies a
   * package in has no dependency edge for a cascade to follow, so stopping there would bring the
   * gap straight back. */
  carries?: string[];
  /**
   * Config for a **narrower audience**, keyed by a `"[selector]"` naming it - `"[/]"` for the root
   * package alone, `"[*]"` for the packages below this directory, `"[*-dialect]"` for a glob over
   * their names, `"[pkg-a]"` for one. Everything else in this object reaches this directory *and*
   * every package under it, so a selector is how a statement stops being everyone's.
   *
   * In a monorepo a glob never matches the root, which is nobody's child - `"[/]"` addresses it.
   * In a single-package repository the root is the one package, so `"[*]"` reaches it too.
   *
   * `"[platform:node]"` (or `"[platform:node,cargo]"`) speaks for every package of those
   * technologies, by `Platform.name`, the root included. A package no technology claimed matches
   * no platform block. `"[ws:*]"` and `"[workspace:*]"` are accepted and mean exactly `"[*]"`.
   *
   * ```yaml
   * # the repository root's own .rmanrc.yml
   * "[/]":
   *   run:
   *     build:
   *       before: node support/generate.cjs   # a repo-wide bookend, run once at the root
   * "[*]":
   *   run:
   *     build:
   *       after: node ../../support/postbuild.cjs   # run in each package's own directory
   * ```
   *
   * In YAML the quotes are **required**: a bare `[*]` parses as a flow sequence, and `*` as an
   * alias indicator. Precedence: the unmarked keys first, then these blocks **in the order they
   * were written** - later wins. A directory level closer to the package wins over all of them.
   *
   * Recursive: whatever a `.rmanrc` may say about its own package it may say here about the ones
   * it names - nested selectors included. **Nesting is an AND**: a nested block applies where its
   * own audience and every audience it sits in all match. It narrows the audience without raising
   * precedence - blocks are merged depth-first in declaration order, so a later sibling still wins.
   *
   * Refused when the config loads, naming the file:
   * - a selector block under a setting (`"[*]" > run > build > "[pkg-*]"`);
   * - `"[/]"` nested with a glob, either way round, and two platform blocks naming no technology in
   *   common - pairs that could never match together;
   * - `platform` inside a nested `"[/]"`, and `platform` or `name` inside a glob block.
   *
   * Inside `vars`, `plugins`, `platforms`, `commands` and `publishTargets` a bracketed key is data,
   * not a selector.
   */
  /* Typed as `RmanConfig` rather than `unknown` so the contents are actually checked; `unknown` let
   * any shape through, which is the opposite of the point. Recursive, mirroring the `"$ref": "#"` of
   * the JSON Schema rman shipped through 1.0.x. */
  [selector: `[${string}]`]: RmanConfig;
}

/**
 * rman's built-in commands, in import order - what {@link registerCommand} pushes onto and what
 * every CLI run walks. A plugin or a repository never adds to it: a contributed command goes
 * through {@link declareCommand} and the config's `commands` key.
 */
export const commandRegistry: RmanConfig.CommandRegisterFunction[] = [];

/**
 * The one key every nested config node may carry: `vars` scoping that node's subtree - a fresh copy
 * per level, merged per key over the level above. See `ConfigInterpolator._withScopedVars` in
 * `core/config/config-interpolator.ts` for what it does at resolution time.
 *
 * The levels, outermost first: the top-level `vars`, then each object on the way down to the
 * value - `run.vars`, then `run.build.vars`. The closest level wins per key, so redeclaring one
 * var keeps the rest. A level's own block is resolved against the level above it. Nothing a level
 * declares reaches the level above or a sibling.
 *
 * A hand-written nested options interface extends this; a command's contributed block gets it
 * from `RmanConfig.ConfigBlock`.
 */
/* **Every nested options interface has to carry this**, and a hand-written one had to remember to -
 * which is the cost of the runtime rule being general (any object node scopes) while a type can only
 * say it one interface at a time. TypeScript has no way to state "and every object below this may
 * also carry `vars`" without a recursive remap that would wreck the error messages. A command's
 * contributed block gets it from `RmanConfig.ConfigBlock` and cannot forget. */
export interface ScopedVars {
  /** Values for `${{ vars.* }}` to read, for this node and everything under it. */
  vars?: Record<string, unknown>;
}

export namespace RmanConfig {
  /**
   * **The slot every command merges its own keys into.** Empty here: each command declares its own
   * beside the command itself, and a plugin's commands do the same from their own package.
   *
   * A command augments it with its derived contribution:
   *
   * ```ts
   * const versionCommand = registerCommand(...);
   * export default versionCommand;
   *
   * declare module '../interfaces/rman-config.interface.js' {
   *   namespace RmanConfig {
   *     interface CommandConfigs extends CommandContribution<ReturnType<typeof versionCommand>> {}
   *   }
   * }
   * ```
   *
   * **Two commands may not contribute under the same top-level key** - interface merging is not a
   * deep merge, and the two fail to compile.
   */
  /* Empty on purpose: the core declares no command's config. A derived contribution rather than a
   * hand-written interface, so the option list and the config type cannot drift apart.
   *
   * Interface merging is not a deep merge: `{run: {build: ...}}` and `{run: {test: ...}}` is
   * `Interface 'CommandConfigs' cannot simultaneously extend types ...` - measured. That is the
   * mechanical reason `build` and `test` own nothing and only *read* `run.build`/`run.test`; `run`
   * is the single owner of that subtree. */
  export interface CommandConfigs {}

  /**
   * A loose shape for one command's config block: the common `skip`, `logLevel` and `vars` keys,
   * and any other key untyped.
   *
   * @deprecated Nothing in rman reads this type, and its `vars` is mistyped (`vars.vars`). A
   * command's keys are typed by its own metadata through {@link RmanConfig.CommandConfigs}; a
   * `vars` block is {@link ScopedVars}. To be removed in the next major version.
   */
  export interface CommandConfig {
    /** Whether the command leaves the package alone. */
    skip?: boolean;
    /** The command's verbosity for this package. */
    logLevel?: 'silent' | 'error' | 'info' | 'verbose';
    /** Typed as {@link RmanConfig.VarsMap}, an object that itself holds a `vars` key. */
    vars?: RmanConfig.VarsMap;
    [index: string]: any;
  }

  /**
   * An object with an optional `vars` block - the same shape as {@link ScopedVars}.
   *
   * @deprecated Use {@link ScopedVars}. To be removed in the next major version.
   */
  export interface VarsMap {
    /** Values for `${{ vars.* }}` to read, for this node and everything under it. */
    vars?: Record<string, unknown>;
  }

  /**
   * Called during init, with the application - not at import, and not with just the repository.
   *
   * The application is what a command reaches services through (`app.getService('changelog')`), and
   * `app.repository` is still there for the metadata that reads it: `version`'s help names its own
   * scheme's bump words, which cannot be known before a repository exists.
   */
  export type CommandRegisterFunction = (app: RmanApplication) => CommandMetadata;

  /** One declared option: everything yargs takes, plus where it may be set from. */
  export type CommandOption = yargs.Options & {
    array?: boolean;
    conflicts?: string | string[];
    /**
     * Where the option may be set.
     *
     * - `'cli'` - a command-line flag only. It is not part of the config type.
     * - `'config'` - a `.rmanrc` key only. It is never registered with yargs, so it has no flag and
     *   its `default` never reaches argv.
     * - `'both'` - a flag and a `.rmanrc` key.
     *
     * A `'config'` or `'both'` option becomes part of the command's contribution under its
     * `configKey`, and makes `--config` show that key. rman does not copy a config value into argv:
     * the handler reads it from `pkg.config`.
     */
    target: 'cli' | 'config' | 'both';
    /** The flag's spelling on the command line when it differs from the config key - `ignoreDirty`
     *  is `--ignore-dirty`. The key stays the camelCase one, since that is what a `.rmanrc` writes. */
    cliName?: string;
  };

  /**
   * One declared positional, as `CommandMetadata.positionals` holds them - yargs' own type, named
   * here so a command's author can reach it without depending on yargs. Check a positionals map
   * with `satisfies Record<string, PositionalOption>` to get errors on the line that caused them.
   */
  /* **An alias with no additions, and it earns its place anyway.** `positionals` was the one part
   * of a declaration that could only be typed by importing yargs, and a plugin does not depend on
   * yargs - rman does. Nothing enforced that, because a returned object literal is checked
   * structurally: measured on a JavaScript plugin, `positionals: { paths: { type: 'string' } }`
   * widens `'string'` to `string` and fails `PositionalOptionsType`, with the error arriving on
   * the whole `commands` key several levels of "is not assignable" away from the word that caused
   * it. A `satisfies Record<string, PositionalOption>` beside the options' own puts it back on the
   * line. Same reasoning as the flat `CommandOption` in `index.ts`. */
  export type PositionalOption = yargs.PositionalOptions;

  /**
   * What a command declares: its command string, options, help text and handler. Returned by the
   * factory passed to {@link declareCommand} or {@link registerCommand}.
   */
  export type CommandMetadata = {
    /**
     * The yargs command string: the name, then its positionals - `'run <script> [args..]'`. The
     * first word is the command's name and the default `configKey`. Write it `as const`, or the
     * config key cannot be derived from it.
     */
    command: string;
    /** Other names the command answers to - `list` is also `ls`. */
    aliases?: string[];
    /**
     * The technologies this command is for, by `Platform.name` - `['node']` for `clean` and `ci`,
     * which only mean anything in an npm package. Absent means **every** platform, which is what a
     * command that speaks for no one in particular says.
     *
     * It narrows what the command acts on: in a polyglot repository `rman clean` sweeps the node
     * packages and leaves the Cargo ones alone, with no `--platform` and no check inside the
     * command.
     */
    /* The declarative half of the escape hatch a technology-specific command already had -
     * `if (pkg.provider === 'node')`, written by hand in every such command and forgettable in
     * every one of them. `PublishTarget.claims` is the same idea for publish targets, and there was
     * no equivalent for commands.
     *
     * Carried into argv by `toYargsCommand` and read back by `readPackageFilterOptions`, because
     * `filterPackages` is called by services that do not know which command is running. */
    platforms?: string[];
    /**
     * @deprecated Write `platforms: ['node']`. Applied as `platforms` when that is absent, with a
     * warning on stderr each time the command runs.
     */
    /* **Honoured, not refused, because a published preset already says it.**
     * `@panates/rman-preset` up to 2.3.1 declared `platform: 'node'` on all five of its commands,
     * which rman ignored without a word - `rman check` then read a `package.json` in
     * `panates/postgrejs`'s Cargo `gateway/` and failed. Refusing the key would have stopped every
     * repository still on that preset the moment CI's floating rman 2 picked up the release, so it
     * warns and does what the author meant; the preset itself writes `platforms` from 2.3.2. */
    platform?: string | string[];
    /**
     * yargs parser switches this command needs. `exec` is the only one so far and needs two:
     * `populate--` to keep everything after `--` out of its own options, and
     * `unknown-options-as-args` so the flags of the command *being run* pass through untouched.
     */
    parserConfiguration?: Partial<yargs.ParserConfigurationOptions>;
    /** The one-line description `rman --help` shows for the command. */
    describe?: string;
    /** Usage examples for the command's `--help`. `$0` in `command` is replaced by the program name. */
    examples?: {
      command: string;
      description?: string;
    }[];
    /**
     * The options this command **owns** - the ones it contributes to `RmanConfig`, under
     * `configKey`. An option a command merely *reads* belongs to whoever declares it; name it in
     * `configKeys` instead. One key, one owner.
     */
    /* Two commands declaring the same key differently would collide silently in the augmentation's
     * intersection. */
    config?: Record<string, CommandOption>;
    /**
     * Where `config` lands in a `.rmanrc`. Defaults to the first word of `command`, and a dotted
     * path nests (`'run.build'` → `{ run: { build: ... } }`).
     *
     * Set it when the first word is not a valid config key: `github-release` writes
     * `githubRelease`, since a config key is camelCase and a command name is hyphenated.
     */
    /* **Needed exactly once across the built-in commands today**, which is why it is optional rather
     * than required. Deriving `githubRelease` with a kebab-to-camel rule was the alternative and
     * was refused - it is one more rule to remember, and when it goes wrong the key lands somewhere
     * plausible and nobody notices. */
    configKey?: string;
    /**
     * Config subtrees this command reads but does not own - what `--config` should show beside its
     * own. A function of argv where the answer depends on it (`run <script>` reads `run.<script>`).
     *
     * `version` is the clearest case: it owns `version.*`, but `group` decides which packages move
     * together and `changelog.*` is consulted when `--changelog` folds one into the bump commit.
     * Neither is `version`'s to declare.
     */
    configKeys?: string[] | ((argv: yargs.Arguments) => string[]);
    /**
     * The positionals `command` declares, described - `'version [bump]'` names `bump`, this says
     * what it is. Keyed by name, and **the names are checked against the command string**: a typo
     * or a positional the command never declared fails on its own key and names the string it was
     * checked against.
     *
     * Only the description belongs here. Whether one is required (`<x>`) or variadic (`[x..]`) is
     * part of the command string.
     */
    /* The name check is what the `.positional('bump', ...)` builder call could never do.
     *
     * Required and variadic stay in the command string because that is the only place they can be,
     * since that is what yargs parses. */
    positionals?: Record<string, PositionalOption>;
    /**
     * **This command's stdout *is* its answer, so nothing may be printed around it** - set it on a
     * command like `rman config` (a loadable YAML document), `list` (a table) or `changelog` (the
     * notes themselves).
     *
     * Every command without it gets a line naming the command when it starts and one giving the
     * result and the elapsed time when it ends. Those lines go to stderr, and they are also left out
     * under `--json`, `--config` and `--log-level silent`, whether this is set or not.
     *
     * It does not change what `--json` does. A command that declares its own `json` option prints
     * its result as JSON under the global `--json`; any other command writes its log, if it has one,
     * to stdout as JSON Lines.
     */
    /* A status line above or below such output is content the reader did not ask for, and for
     * `config` it makes the output unloadable. The start and end lines come from `cli.ts`'s
     * `interceptStatusLines`.
     *
     * **Declared rather than listed centrally**, which is the rule `builtInNames` already follows:
     * a hand-maintained list in `cli.ts` would be a second place to state a fact the command owns,
     * and it could not reach a *contributed* command at all - a repository's own `rman report` that
     * prints a document would have no way to say so.
     *
     * The default is the loud one on purpose. The complaint this answers is "it started and it
     * ended and I could not tell whether it ran", and a command author who has to remember a flag
     * to fix that is the same failure one step removed. A command that prints a document knows it
     * does; a command that is silent does not know it is. */
    printsDocument?: boolean;
    /**
     * **Whether a contributed command may take this name.** Among the built-ins, `build` and `test`
     * set it. A contributed command of the same name replaces it, and the override is announced at
     * `--log-level verbose`.
     *
     * The replaced built-in is not registered at all, so `--help` lists one command under the name.
     * Only a built-in's own setting counts: a contributed command that takes the name of any other
     * built-in, or one of its aliases, or `completion`, is an error ("would shadow rman's
     * built-in").
     */
    /* `build` and `test` are the only two that carry no logic of their own - both are
     * `run <script>` under a shorter name. A name whose holder has nothing to defend should belong
     * to whoever has the better answer for it.
     *
     * Read by `cli.ts`'s `builtInNames`, which is what `assertNoBuiltinShadowing` checks against.
     * The existing "one registration per name, keeping the last" rule then does the rest.
     *
     * **The case this opens, measured across seven repositories**: not one of them has a package
     * with its own `test` script, because their testing is a single run at the repository root -
     * exactly as their linting is a single eslint run there. So `rman test` fanned out over
     * packages that define nothing, answered `No package defines a "test" script.`, and everyone
     * typed `npm test` instead. A contributed `test` that runs the root's script is the useful
     * meaning of the name, and until now declaring one threw: "would shadow rman's built-in".
     *
     * That is the same wall `lint` hit, which is why `lint` is not an alias any more. This is the
     * cheaper answer for the two that remain - `lint` could be deleted during 2.0 for free, while
     * removing `test` now would break a published surface for the benefit of nobody: the alias has
     * zero invocations anywhere, only documentation.
     *
     * **Not a general relaxation.** Every other built-in defends its name, and that refusal is what
     * keeps `rman publish` from resolving to two different things - a repository's own command has
     * `.rman/*.mjs` for that, where the repository is expected to win. */
    shadowable?: boolean;
    /**
     * Runs the command. Annotate the first parameter with
     * `ArgsOf<typeof config, typeof COMMAND>`. The second is the
     * {@link CommandContext} - this run's `runBin`, `logger`,
     * `forEachPackage` and `parallel` - and is **optional**, so a command that does not take it
     * still satisfies this.
     */
    /*
     * **The parameter is the command's own business, so this states no type for it.**
     * A handler annotates itself with `ArgsOf<typeof config, typeof COMMAND>`, which this interface
     * cannot compute for it - `M` is inferred from the literal the handler sits in, so naming it
     * here is the circularity `ArgsOf` documents.
     *
     * It was `(argv: yargs.Arguments) => void`, and that was **not** a neutral placeholder: a
     * parameter is checked contravariantly, so every command's own `Args` had to be a *supertype* of
     * yargs' `{ [argName: string]: unknown }`. An index signature does not make a property present,
     * so any required key put the declaration out of assignment - which is what forced `ArgsOf` to
     * mark **everything** optional, required positionals included. Measured when it stopped:
     * `Property 'script' is missing in type '{ [argName: string]: unknown; ... }' but required in type '{ script: string; }'`
     * , on `run` and `import` alone.
     *
     * `never` is the spelling for "any parameter type is acceptable" - it constrains the *shape*
     * (one argument, returning nothing a caller reads) and leaves the type to the annotation. It is
     * not an `any` that could leak: nothing ever reads argv through this field, since
     * `toYargsCommand` casts the handler to yargs' own and that cast is the single place the two
     * descriptions of argv are admitted to disagree.
     */
    /*
     * `(args, context)` is the opposite order to `CustomCommand.handler`'s `(context, args)`, and
     * the reason is compatibility rather than taste: every declared command in existence was
     * `handler(args)`, so appending a parameter breaks none and prepending one breaks all.
     */
    handler: (argv: never, context?: CommandContext) => void;
  };

  /**
   * The names a command string declares as positionals: `'run <script> [args..]'` is
   * `'script' | 'args'`.
   *
   * Handles all four spellings - `<required>`, `[optional]`, `[variadic..]` and `[three...]`; the
   * dots are not part of the name.
   */
  /* `[three...]` is what `list` writes. yargs' own marker is two dots, so that one is a latent bug
   * worth fixing separately; the parser tolerates it rather than silently producing a name with a
   * dot in it. */
  export type PositionalsOf<C extends string> = C extends `${string}<${infer N}>${infer Rest}`
    ? StripDots<N> | PositionalsOf<Rest>
    : C extends `${string}[${infer N}]${infer Rest}`
      ? StripDots<N> | PositionalsOf<Rest>
      : never;

  /**
   * `argv` as a command's own declarations describe it - every option by its config key, every
   * positional the command string names, plus yargs' own two.
   *
   * Write it as an explicit annotation on the handler, with the declarations hoisted out of the
   * metadata literal:
   *
   * ```ts
   * const COMMAND = 'version [bump]' as const;
   * const config = { ... } satisfies Record<string, RmanConfig.CommandOption>;
   *
   * handler: (args: RmanConfig.ArgsOf<typeof config, typeof COMMAND>) => { ... }
   * ```
   *
   * A `<required>` positional is a required key; every other positional and every option is
   * optional, including an option with a `default:`.
   */
  /* **It is written as an explicit annotation on the handler, not inferred**, and that is a
   * measured limitation rather than a preference. Inferring it from the sibling `config` works on
   * its own, but not beside the `M & ValidMeta<M>` check: `M` is inferred from the whole literal,
   * `handler` is part of that literal, so `ArgsOf<M>` is circular and resolves to
   * `ArgsOf<CommandMetadata>` - every option "does not exist". Splitting the inference sites gets
   * the names back and loses the values instead, because `M` and `C` then infer from the same
   * `config` property and the literals widen, so every option arrives as `unknown`.
   *
   * So the declarations are hoisted out of the literal and the handler is annotated:
   *
   * ```ts
   * const COMMAND = 'version [bump]' as const;
   * const config = { ... } satisfies Record<string, RmanConfig.CommandOption>;
   *
   * handler: (args: RmanConfig.ArgsOf<typeof config, typeof COMMAND>) => { ... }
   * ```
   *
   * Two lines, and in exchange the typo checking stays and a renamed option can no longer survive
   * silently in the handler behind an `as`.
   *
   * **A `<required>` positional is required here too, and that is the one thing argv genuinely
   * guarantees.** yargs refuses the call before the handler runs - measured on both commands that
   * declare one: `rman run` and `rman import` each exit 1 with
   * `Not enough non-option arguments: got 0, need at least 1`. Typed optional, the two handlers had
   * to say so themselves (`args.script as string`, `args.path!`), and an `as` in a handler is
   * exactly what declaring commands exists to remove - it is also how a renamed positional would
   * survive silently. The rule is purely syntactic (`<x>` vs `[x]`), so it needs nothing but the
   * command string, which is already the only place that says whether a positional is variadic.
   *
   * **What had made everything optional was not a judgement about argv - it was `handler`'s own
   * parameter type**, which is where that story is written down. Worth knowing before adding a
   * required key here: the constraint was three types away from the one that looked responsible.
   * The claim and the parsing are pinned together in `cli.spec.ts` ("cli: a required positional"),
   * since a type asserting a key is present is only honest while yargs refuses the call without it.
   *
   * **Every option stays optional, `default:` included, and that asymmetry is deliberate.**
   * Narrowing on `default` needs *two* conditions, not one: the default must be present **and**
   * `target !== 'config'`, because `toYargsCommand` never registers a `target: 'config'` option, so
   * yargs never applies its default and the key is simply absent from argv. Written with the one
   * obvious condition the type would claim a key is present where the runtime has `undefined` -
   * failing in the direction that crashes. The gain does not pay for that risk yet: rman declares
   * exactly **one** real option default (`config --json`), read as `if (args.json)`, so `undefined`
   * and `false` already behave alike. The day a contributed command wants it, both conditions are
   * written down here. `demandOption` would take the same pair of conditions and no declared
   * command uses it - the only mention in the tree is a `CustomCommand`'s hand-written `builder`,
   * which does not go through `ArgsOf` at all. */
  export type ArgsOf<C, Cmd extends string> = { [K in keyof C]?: OptionValue<C[K]> } & {
    [K in RequiredPositionalsOf<Cmd>]: PositionalValue<Cmd, K>;
  } & {
    [K in Exclude<PositionalsOf<Cmd>, RequiredPositionalsOf<Cmd>>]?: PositionalValue<Cmd, K>;
  } & GlobalArgs;

  /**
   * What every command's argv carries whatever it declares - yargs' own two, and rman's global
   * options, which are registered on the program rather than per command.
   */
  /* **Measured the moment `exec` was converted**: its handler read `args.logLevel`, which compiled
   * only because `yargs.Arguments` is an index signature. With a real type it is
   * `Property 'logLevel' does not exist` - correct, and exactly the kind of thing that was invisible
   * before. Global options have to be stated once, here, or every handler that reads one is wrong. */
  export type GlobalArgs = {
    /** yargs' list of the non-option arguments no positional took - the command's name included. */
    _: (string | number)[];
    /** yargs' name for the running program, as it was invoked. */
    $0: string;
    /** `--log-level`, declared on the program in `cli.ts`. */
    logLevel?: 'silent' | 'error' | 'info' | 'verbose';
    /** `--config`: print what this command would run with, and run nothing. */
    config?: boolean;
    /** Everything after `--`, present when the command sets `populate--` - `exec` reads it to tell
     *  its own flags from the ones belonging to the command it runs. */
    '--'?: (string | number)[];
  };

  /**
   * The config object a command's `config` declaration describes - `{ type: 'string' }` becomes
   * `string`, `{ type: 'string', array: true }` becomes `string[]`. Only options with
   * `target: 'config'` or `'both'` are included.
   *
   * `choices` narrows further when written `as const`: `choices: ['a', 'b'] as const` yields
   * `'a' | 'b'`. Without the assertion it falls back to the declared `type`.
   *
   * **Every one of them is a `ConfigValue`**, so a config author may write
   * `changelog: { filePath: ({ vars }) => ... }` for any of them. `Resolved` takes it back off
   * again for the reader.
   */
  /* **The literal survives inference, which is the whole reason this works.** `{ type: 'string' }`
   * would normally widen to `string`, but `yargs.Options['type']` is a union of string literals and
   * the generic's constraint types the object literal contextually - so `ReturnType<T>` still holds
   * `'string'` by the time this maps over it. Measured, with negative controls: reading a mapped
   * value as the wrong type errors, and so does naming an option that was not declared.
   *
   * `choices` is the one place the caller has to help: an array literal widens to `string[]` on
   * its own.
   *
   * **Every one of them is a `ConfigValue`, and that needs no per-key judgement.** An option
   * declares a `type` yargs can parse, so what it contributes to `.rmanrc` is by construction a
   * *value* - never a step, which is why steps arrive through `Extra` instead and have to be decided
   * one at a time. So the whole derived half widens here, in one place. */
  export type CommandConfigFromMetadata<T extends CommandMetadata> = T['config'] extends infer C
    ? C extends Record<string, CommandOption>
      ? { [K in keyof ConfigOnly<C>]?: ConfigValue<OptionValue<ConfigOnly<C>[K]>> }
      : {}
    : {};

  /**
   * What the command adds to `RmanConfig`: its config options, under the key they live at -
   * `{ version: { changelog: boolean } }`, or `{ run: { build: { exec: string } } }` for a dotted
   * `configKey`.
   *
   * **`Extra` is for what an option cannot describe**, and only that - a shape such as
   * `{ file: string; constant?: string }` or "a shell command or a function". `version.stamp` and
   * `version.before`/`.exec`/`.after` arrive through `Extra`, hand-written beside the command.
   *
   * A command contributes its key *whole*: the derived half intersected with `Extra`.
   *
   * **`run` is the one command this cannot describe** - `run.<script>.*` is keyed by script name.
   * Its contribution stays hand-written in `RmanConfig`.
   *
   * A key that is not a literal (a missing `as const` on `command` or `configKey`) yields a
   * `__configKeyMustBeALiteral` property that fails at the augmentation and says what to add.
   */
  /* A `CommandOption` says `type: 'string'` or `type: 'boolean'`; it has no way to say a structured
   * shape. `version.commitMessage` and `version.releaseTagPattern` are ordinary `target: 'config'`
   * options and are derived like the rest. Reach for `Extra` when the shape genuinely resists,
   * never to avoid declaring an option.
   *
   * **One key, one declaration - which is what makes `Extra` necessary rather than convenient.**
   * Interface merging is not a deep merge, so a key that arrives from two places is
   * `Interface 'RmanConfig' cannot simultaneously extend types ... Named property 'publish' of types ... are not identical`
   * (measured). A command therefore contributes its key whole, never one half here and the other
   * in some central interface.
   *
   * `run` is worth knowing before relying on this: there is no flat option map to derive from and
   * `Extra` would be the entire block.
   *
   * **A widened key is refused rather than used**, because the damage otherwise is not local:
   * `Nest<string, V>` is an index signature, so a `configKey` that lost its literal (a missing
   * `as const`) turns `CommandConfigs` into "every string key has this command's shape" and every
   * other key in `RmanConfig` then fails to satisfy it. Measured, on `github-release`: four errors
   * pointing at `extends`, `logLevel`, `vars` and `changelog`, none of them anywhere near the
   * mistake. The named property fails at the augmentation instead, and says what to add. */
  export type CommandContribution<T extends CommandMetadata, Extra = {}> =
    string extends ConfigKeyOf<T>
      ? { __configKeyMustBeALiteral: 'add `as const` to `command` (or to `configKey`)' }
      : Nest<ConfigKeyOf<T>, ConfigBlock<CommandConfigFromMetadata<T> & Extra>>;

  /**
   * One config block as a `.rmanrc` may write it: the keys themselves, plus the `vars` that scope
   * the subtree.
   */
  /* This is what a hand-written options interface said by extending
   * `XOptionsKeys, ScopedVars` - clauses every new one had to remember. Derived, it cannot be
   * forgotten. */
  export type ConfigBlock<K> = K & ScopedVars;

  /** The declared `configKey`, or the first word of `command`. */
  export type ConfigKeyOf<T> = T extends { configKey: infer K extends string }
    ? K
    : T extends { command: infer C extends string }
      ? C extends `${infer N} ${string}`
        ? N
        : C
      : never;

  /** One option's value type: the scalar its `type` denotes, in a list when it is one. */
  export type OptionValue<O> = O extends { array: true }
    ? OptionScalar<O>[]
    : O extends { type: 'array' }
      ? OptionScalar<O>[]
      : OptionScalar<O>;

  /**
   * The scalar behind a yargs `type`: the return type of `coerce` if declared, else the union of
   * `choices`, else the scalar `type` denotes. An option declaring none of the three is `unknown`.
   */
  /* In decreasing order of how much each says. `coerce` first: it is a function that *produces*
   * the value, so its return type is the answer and whatever `type` claims is a description of the
   * input. `run --parallel` is the case - it takes a flag, a number or `false` and coerces them into
   * `boolean | number | undefined`, which no `type` can state. Then `choices`, which narrows a
   * `type` to the values it allows; then the `type` itself. `unknown` rather than `any` - a value
   * nothing described should not silently type-check against everything. */
  export type OptionScalar<O> = O extends { coerce: (...args: never[]) => infer R }
    ? R
    : O extends { choices: readonly (infer C)[] }
      ? C
      : O extends { type: 'string' }
        ? string
        : O extends { type: 'number' | 'count' }
          ? number
          : O extends { type: 'boolean' }
            ? boolean
            : unknown;

  /**
   * The `run` block: scripts by name. Each value is a command, a function or a list of steps, or
   * the long form `{ exec, before, after, topo, ... }` - never a single step object, which at this
   * position would be read as the long form.
   *
   * `run.vars` works at runtime but is not in this type: a typed JS config writing it needs a cast
   * (`run: { vars: { x: 2 }, build: ... } as RmanConfig['run']`). YAML and JSON configs are
   * unchecked and simply work.
   */
  /* **`run.vars` is left out deliberately**, and the reason is a measured trade rather than an
   * oversight. `run` is keyed by script name, so any encoding that lets `vars` through has to widen
   * the index signature's value type to something object-shaped - and TypeScript then stops
   * excess-property-checking *every* script's options. Measured on the same file: with the widened
   * index, `run: { build: { exce: 'tsc' } }` compiles clean. Catching that typo across every script
   * is worth more than typing one key. A key-remapped index signature
   * (`{ [K in string as K extends 'vars' ? never : K]: ... }`) was tried and does not help - the
   * remap still produces an index signature that claims `vars`.
   *
   * **No bare step object**: admitting a `RunStepObject` beside the long form would make
   * `run: { build: { topo: true, command: 'tsc -b' } }` type-check and then do nothing - `getConfig`
   * reads an object as the options block, finds no `exec`, and the package reports declaring no
   * such script. A list keeps the step object (`run: { build: [{ topo: true, command: 'tsc -b' }] }`),
   * where there is nothing to confuse it with. */
  export type RunConfig = Record<string, string | RunStepFn | RunStepValue[] | RunScriptOptions>;

  /** The long form of one `run.<script>` entry: its options plus the `vars` scoping it. */
  export interface RunScriptOptions extends RunScriptOptionsKeys, ScopedVars {}

  /**
   * The options of one `run.<script>` entry.
   *
   * **Which level a key is read at is not uniform.** `concurrency`, `progress`, `changed` and
   * `changedSince` are read off the **root package only**, so they belong under `"[/]"`; a `"[*]"`
   * block declaring them is silently ignored. `logLevel`, `skip`, `if`, `override` and the step
   * slots are per package. `topo` and `bail` are read **both** ways and mean different things at
   * each: the root's `topo` picks the sort (topological vs alphabetical), a package's own decides
   * whether *it* waits for its dependencies. `bail` is read per package, and a package's resolved
   * value outranks even an explicit CLI flag - a root-level unmarked one reaches every package by
   * cascade, and then beats the flag too.
   */
  /* The level follows what the key decides: `RunService` reads the root-only keys once - one
   * scheduler, one answer for the whole batch. Measured: `concurrency: 1` under `"[*]"` still ran
   * two packages at once. */
  export interface RunScriptOptionsKeys {
    /** How many packages run at once. Root only; default the CPU count. `--parallel` wins when
     *  given: a number is that many, `false` is one at a time, a bare `--parallel` the CPU
     *  count. */
    concurrency?: number;
    /** Dependency order. Default `true`. The root's value picks the sort for the whole list
     *  (topological, or alphabetical when `false`); a package's own decides whether it waits for
     *  its dependencies. `--topo`/`--no-topo` wins at both levels. */
    topo?: boolean;
    /** Whether this package's failure stops the run. Default `true`. A package's value outranks an
     *  explicit `--bail`/`--no-bail`; with no value the flag decides. */
    bail?: boolean;
    /** Whether to draw the live progress panel. Root only; default `true`. `--progress`/
     *  `--no-progress` wins when given. The panel is off anyway when stdout is not a terminal or
     *  under `--json`. */
    progress?: boolean;
    /** This package's verbosity for the script. Per package. `--log-level` wins when given; unset,
     *  the root's `logLevel`, then `info`. */
    logLevel?: 'silent' | 'error' | 'info' | 'verbose';
    /** Only run in packages that have changed since their last release - the config twin of
     *  `--changed`, read off the root. */
    /* It was read at runtime long before it was declared here, so a typed config could not say the
     * thing that already worked. */
    changed?: boolean;
    /** Only run in packages changed since this commit or ref. Root only; used when
     *  `--changed-since` is not given. */
    changedSince?: string;
    /** Leave this package out of the script. Per package. On the root it also drops the root's own
     *  steps. */
    skip?: boolean;
    /** Whether this script runs for a package at all - the small `changed and not private` grammar,
     *  or a `RunConditionFn` for a condition it cannot express. Both are evaluated per package when
     *  the run reaches it; a `${{ }}` expression here is not, having been resolved when the config
     *  loaded. A monorepo root has no status of its own: for its `if` and its steps' `if`,
     *  `changed` is always true, and `dirty` and `committed` are always false. */
    if?: string | RunConditionFn;
    /**
     * Step(s) to run as this script itself. A list runs in sequence and may mix shell commands,
     * functions and step objects.
     *
     * The package's own script (its `package.json` one, under the `node` built-in) wins over an
     * `exec` it inherited, so this runs for a package that does not define the script. An `exec`
     * in the package's own config file wins over its `package.json` script, with a warning.
     */
    exec?: RunStepValue | RunStepValue[];
    /**
     * Step(s) to run before the script. They add to the package's own `pre<script>` script rather
     * than replace it: `before -> pre<script> -> <script> -> post<script> -> after`.
     */
    before?: RunStepValue | RunStepValue[];
    /** Step(s) to run after the script, after the package's own `post<script>` script - see
     *  `before`. */
    after?: RunStepValue | RunStepValue[];
    /** Use the config's steps even where the package defines its own. Per package; default
     *  `false`. Slot by slot: a slot the config leaves empty keeps the package's own steps. */
    override?: boolean;
  }
}

/**
 * Registers one of **rman's own** commands and hands the register function straight back.
 *
 * It pushes onto {@link commandRegistry} when the module is imported, and every CLI run walks
 * that registry - so a plugin or a repository must not use it, or its command would reach
 * repositories that never named it. A contributed command uses {@link declareCommand} instead.
 *
 * The function runs during init, once there is a `Repository`. The metadata type rides on the
 * return type: `ReturnType<typeof someCommand>` is the `CommandMetadata`, and
 * `CommandConfigFromMetadata` maps it to the config object the command contributes.
 *
 * The metadata is checked for excess properties, so a misspelled key errors on its own line.
 * **The `command` string needs `as const`** for the config key to be derivable from it
 * (`'version [bump]' as const` → `'version'`).
 */
/* **It returns the function, not the command's config, and that is the point.** The function has
 * not run yet - it runs during init, once there is a `Repository` - so at registration time no
 * config object exists to return. Declaring one anyway is what made the old body
 * (`return def['config']`) uncompilable: `def` is a function, and `config` belongs to what it
 * *returns*.
 *
 * Nothing is lost by being honest, because the metadata type rides along on the return type:
 * `ReturnType<typeof someCommand>` is the `CommandMetadata`, and `CommandConfigFromMetadata` maps
 * it to the config object the command contributes. A phantom property carrying the config type was
 * tried and is unnecessary for exactly this reason - and it would not have survived being stored in
 * `commandRegistry`, whose element type erases it.
 *
 * **`M` is inferred from the metadata rather than from the function, so that the same position can
 * check it.** With the plainer `<T extends CommandRegisterFunction>(def: T)`, `T` is inferred from
 * the literal itself, so the constraint is a subtype check - and a subtype check does no
 * excess-property checking. Measured: `anotherBogusTopLevelKey: true` and a `totallyBogusKey`
 * inside an option both compiled silently, which is how `cliName` and `examples` went unnoticed in
 * `version.command.ts`. `M & ValidMeta<M>` keeps the bare `M` as the inference site and puts the
 * check beside it, so a misspelled key now errors on its own line and names itself.
 *
 * **A command's `command` string needs `as const`** for the config key to be derivable from it
 * (`'version [bump]' as const` → `'version'`). `type: 'string'` survives inference on its own,
 * since `yargs.Options['type']` is a union of literals and a union suppresses widening; `command`
 * is a plain `string`, so it widens without the assertion. Spelling it as the template literal type of `string` does not
 * help - measured; that trick only applies where the constraint sits on the generic parameter. */
export function registerCommand<M extends RmanConfig.CommandMetadata>(
  def: (app: RmanApplication) => M & ValidMeta<M>,
): (app: RmanApplication) => M {
  /** The same cast `declareCommand` makes, rather than a call to it: passing `def` through would
   *  re-infer `M` from a type that already carries `ValidMeta<M>`, and the check then compounds
   *  onto itself (`Exact<M & Exact<M, …>, …>`) and fails on every command. Two lines, one cast
   *  each, is the honest shape. */
  const fn = def as (app: RmanApplication) => M;
  commandRegistry.push(fn);
  return fn;
}

/**
 * The same declaration, **without** the registration - for a command that must exist only when
 * something asks for it. A package puts the returned function in its config's `commands`, and
 * rman calls it once the repository exists.
 *
 * Type checking is the same as `registerCommand`'s: the metadata is checked for excess properties,
 * and the `command` string needs `as const` for the config key to be derivable from it. Hoist the
 * command string and the options out of the literal so the handler can be annotated with
 * {@link RmanConfig.ArgsOf}.
 *
 * @param def - A function of the application that returns the command's metadata.
 * @returns `def` itself, typed so that `ReturnType<typeof cmd>` is the metadata.
 *
 * @example
 * ```ts
 * import { declareCommand, packageFilterOptions, type ArgsOf, type CommandOption } from 'rman';
 *
 * const COMMAND = 'deploy [stage]' as const;
 * const config = {
 *   ...packageFilterOptions,
 *   wait: { target: 'cli', describe: 'block until healthy', type: 'boolean' },
 * } satisfies Record<string, CommandOption>;
 *
 * export const deployCommand = declareCommand(app => ({
 *   command: COMMAND,
 *   describe: 'Ships the current versions',
 *   config,
 *   positionals: { stage: { describe: 'which cluster', type: 'string' } },
 *   handler: async (args: ArgsOf<typeof config, typeof COMMAND>) => {
 *     console.log(app.repository.name, args.stage, args.wait);
 *   },
 * }));
 * ```
 */
/* That is exactly a contributed command's situation: `commandRegistry` is a module-level array
 * walked by every `runCli`, so a package pushing onto it would give its commands to repositories
 * that never named it - the module is imported as soon as anything imports the package. A package
 * puts the function in its config's `commands` instead, and `cli.ts` calls it once the repository
 * exists.
 *
 * **Why a factory rather than the metadata itself**: the config is resolved *inside*
 * `Repository.create`, before the packages are known (plugins are what find them), so
 * `app.repository` throws at that point. The function is stored unrun and called later, in
 * `cli.ts`, where the built-ins' own factories run.
 *
 * Everything `registerCommand` documents about inference - `M & ValidMeta<M>`, the `as const` on
 * `command`, the metadata riding on the return type - applies here unchanged; the two differ in one
 * line. */
export function declareCommand<M extends RmanConfig.CommandMetadata>(
  def: (app: RmanApplication) => M & ValidMeta<M>,
): (app: RmanApplication) => M {
  return def as (app: RmanApplication) => M;
}

/**
 * Only the options a `.rmanrc` may actually set. `target: 'cli'` says the flag exists on the
 * command line and nowhere else - `--interactive`, `--yes`, `--show` - and putting those in the
 * config type would invite writing them where nothing reads them.
 */
type ConfigOnly<C> = { [K in keyof C as C[K] extends { target: 'config' | 'both' } ? K : never]: C[K] };

/**
 * A dotted path into nested objects: `'run.build'` + shape → `{ run?: { build?: shape } }`.
 *
 * **Optional at every level**, and that is not a detail: a required key would make the whole
 * contribution mandatory, so `defineConfig({})` stopped compiling with
 * `Property 'version' is missing in type '{}'` (measured). A `.rmanrc` may say nothing about a
 * command, and usually does.
 */
type Nest<P extends string, V> = P extends `${infer H}.${infer R}` ? { [K in H]?: Nest<R, V> } : { [K in P]?: V };

/** Keys `T` declares that `Shape` does not know about. */
type Excess<T, Shape> = Exclude<keyof T, keyof Shape>;

/**
 * `T` itself when it declares nothing extra; otherwise a shape it cannot satisfy, so the assignment
 * fails on the offending key and says which one it is.
 *
 * The failure payload is an **object** rather than a tuple or a string literal. Intersecting a
 * property's real type with an object leaves a real object type, so the error reads
 * `Property '__unknownKey' is missing`; with a string or a tuple the intersection collapses to
 * `never` and the message stops naming anything.
 */
type Exact<T, Shape> = [Excess<T, Shape>] extends [never] ? T : { [K in Excess<T, Shape>]: { __unknownKey: K } };

/** Every option checked against `CommandOption`, so a typo inside one is caught too. */
type ValidConfig<C> = { [K in keyof C]: Exact<C[K], RmanConfig.CommandOption> };

type ValidMeta<M> = Exact<M, RmanConfig.CommandMetadata> & {
  config?: M extends { config: infer C } ? ValidConfig<C> : unknown;
  positionals?: ValidPositionals<M>;
};

/** A positional the `command` string never declared fails on its own key, naming the string it was
 *  checked against. */
type ValidPositionals<M> = M extends { command: infer C extends string; positionals: infer P }
  ? { [K in keyof P]: K extends RmanConfig.PositionalsOf<C> ? P[K] : { __notDeclaredIn: C } }
  : unknown;

/** A trailing `..`/`...` is yargs' variadic marker, not part of the positional's name. */
type StripDots<S extends string> = S extends `${infer N}...` ? N : S extends `${infer N}..` ? N : S;

/**
 * The names a command string declares as **required** positionals - `'run <script> [args..]'` is
 * `'script'` alone. `ArgsOf`'s only caller, which is why it is private: whether a positional is
 * required is `ArgsOf`'s question, while `PositionalsOf` answers the different one `ValidPositionals`
 * asks - which names the string declares at all.
 *
 * Unlike `PositionalsOf` it recurses through **one** branch, so a `[bracketed]` name is never
 * emitted; the recursion still steps past one, since `${string}` matches whatever precedes the next
 * `<`.
 */
type RequiredPositionalsOf<C extends string> = C extends `${string}<${infer N}>${infer Rest}`
  ? StripDots<N> | RequiredPositionalsOf<Rest>
  : never;

/** A variadic positional (`[command..]`) collects a list; every other one is a single value. The
 *  command string is the only place that says which, since it is what yargs parses. */
type PositionalValue<Cmd extends string, N extends string> = Cmd extends `${string}${'<' | '['}${N}..${string}`
  ? string[]
  : string;

/**
 * Identity helper for authoring a `.rmanrc.cjs`/`.mjs`/`.js` config with full type-checking and
 * autocomplete. Returns `config` completely unchanged; it has no runtime behavior:
 *
 * ```js
 * // .rmanrc.mjs
 * import { defineConfig } from 'rman';
 * export default defineConfig({ packageManager: { node: 'pnpm' } });
 *
 * // .rmanrc.cjs
 * const { defineConfig } = require('rman');
 * module.exports = defineConfig({ packageManager: { node: 'pnpm' } });
 * ```
 */
/* The same `defineConfig` pattern Vite/Vitest use; it exists purely so TypeScript can
 * infer/check against `RmanConfig`, not for any runtime behavior. */
export function defineConfig(config: RmanConfig): RmanConfig {
  return config;
}

/**
 * A config value that may be **written as a function instead**, computed per package at the moment
 * the config resolves.
 *
 * `T` is what the function has to return, so the same checking applies either way.
 *
 * **Not for a step key.** `run.<script>.before`/`.exec`/`.after`, `run.<script>.if` and
 * `version.<slot>` already take a function, and it means something else there - code for `run` to
 * call in its own time, with its own context.
 *
 * **A value function must compute and return, never act.** Every command resolves the config, so
 * the function runs on `rman list`, `rman info` and `rman config` too, once per package. Work that
 * changes something belongs in a step.
 */
/* The same checking was measured, with a control: a typo inside a wrapped object is still caught,
 * and so is one inside an object a value function *returns*.
 *
 * Wrapping a step key would produce a type that accepts a value function where a step is what
 * actually runs. The key path decides which a function is (`STEP_PATHS`, `CODE_SUBTREES`), and the
 * type can only follow that split by hand. */
export type ConfigValue<T> = T | ((ctx: ConfigValueContext) => T);

/**
 * The same config **after** it resolves: every `ConfigValue<T>` is just `T`, because
 * `interpolateConfig` has already called it. Step functions (`RunStepFn`, `RunConditionFn`) and
 * the code subtrees (`plugins`, `platforms`, `commands`, `publishTargets`) are left as they are.
 */
/* **This is the half that lets `RmanConfig` be the author's type.** One type cannot answer both
 * "what may I write?" (a function is fine - rman calls it) and "what do I get?" (never a function -
 * it was already called), so it used to answer only the second, and writing a value function was a
 * compile error the docs themselves committed. Widening `RmanConfig` alone just moves the problem:
 * measured, six read sites needed a cast. The author's type widens and the *reader's* is computed
 * from it - one derived type, applied at `Package.config`, rather than a second one to keep in step
 * by hand.
 *
 * **Two guards, and each was measured by leaving it out.**
 *
 * - **Steps are named first.** A value function is recognised by its parameter, and
 *   `ConfigValueContext` carries an index signature - so `RunStepFn` is assignable to it and a
 *   `run.build.exec` function collapsed to its *return type*, leaving `RunService` nothing to call.
 * - **`CODE_SUBTREES` is skipped, at every level.** `plugins`/`commands`/`publishTargets` hold code
 *   all the way down, and the selector index (`[selector]: RmanConfig`) re-enters the config, so a
 *   top-level-only guard misses the copy inside a `"[*]"` block. Left out, the walk reached
 *   `Plugin.manifestProvider.versionScheme` and rewrote its **methods**: `smallestBump(): string`
 *   became `string`, `bumpFor`/`isValid`/`compare`/`next` became `{}`. A function with *fewer*
 *   parameters is assignable to one with more, so a zero-argument method matches the value-function
 *   pattern - which makes this transform unsafe over any object carrying methods, and the guard the
 *   only thing keeping one out of its way.
 *
 * Both lists are the runtime's own (`STEP_PATHS`' function types, `CODE_SUBTREES` itself), so the
 * type follows the rule rather than restating it - the drift `ScopedVars` already demonstrated is
 * not available here. */
export type Resolved<T> = T extends RunStepFn | RunConditionFn
  ? T
  : T extends (ctx: ConfigValueContext) => infer R
    ? R
    : T extends object
      ? { [K in keyof T]: K extends CodeSubtree ? T[K] : Resolved<T[K]> }
      : T;

/** `pkg.config`'s type: what every command reads, with the value functions already called. */
export type ResolvedConfig = Resolved<RmanConfig>;
