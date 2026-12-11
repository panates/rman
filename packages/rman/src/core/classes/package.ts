import path from 'path';
import type { ResolvedConfig, RmanConfig } from '../../interfaces/rman-config.interface.js';
import type { RmanApplication } from '../application.js';
import { Manifest } from '../interfaces/manifest.js';
import type { Platform } from '../interfaces/plugin.js';
import type { Repository } from './repository.js';
import { semverScheme, type VersionScheme } from './version-scheme.js';

/**
 * One package of a repository: a directory one platform claimed, with its manifest, its resolved
 * config and its place among the others. Get one from {@link Repository.getPackages} or
 * {@link Repository.getPackage}, not by constructing it.
 */
export class Package {
  /**
   * This package's identity, read by the manifest provider of the platform that claimed its directory.
   * `manifest.raw` is the whole document, for a command that knows its own ecosystem.
   */
  /* There is no `json` here any more, and that is the point: `package.json` is npm's answer to
   * "where is a package's name and version written", not rman's. `manifest.raw` is still the whole
   * document for a command that knows its own ecosystem - the `node` built-in reads `scripts` and
   * `publishConfig` off it - but the core only ever touches `name`, `version` and `private`. */
  manifest!: Manifest;
  /**
   * In-repo packages this one depends on - **the full transitive closure**, not just its direct
   * dependencies (see `Repository._updateDependencies`). References, not names: compare by
   * identity.
   *
   * The direct edges are the ones the manifest declares (read by its platform's manifest provider)
   * plus the entries of `.rmanrc "dependencies"`, each matched by package name or by
   * repository-relative directory. An entry that matches no package is ignored. Empty until
   * `Repository.create` has linked the graph.
   */
  /* References, not names: a name is only an identifier if the ecosystem guarantees uniqueness,
   * which npm does and others do not - Go identifies a module by import path, and nothing stops a
   * repository from holding two packages whose short names collide. A `Package` is unambiguous
   * whatever the ecosystem, and comparing by identity removes a lookup from every consumer. */
  dependencies: Package[] = [];
  /**
   * Effective rman config for this package, cascaded from the repository root, with every
   * `${{ ... }}` expression already evaluated - a `ResolvedConfig`, where every value function has
   * already been called. See `rawConfig` for the unevaluated config.
   */
  /* **`ResolvedConfig`, not `RmanConfig`, and that is the whole two-view split in one line.**
   * `RmanConfig` is what an *author* writes, where a value may be a function; this is what a
   * *reader* gets, where it has already been called. Derived from the one the author writes, so
   * there is no second type to keep in step - see `Resolved`. */
  config: ResolvedConfig = {};
  /**
   * The same config **before** interpolation - every `${{ ... }}` and every value function still as
   * the author wrote it.
   *
   * `Workspace` produces this when it cascades the directory chain; `Repository` evaluates it into
   * {@link config}. Read `config` unless you specifically want the unevaluated text.
   */
  /* A second field rather than a stage of the first, because the two have different *types*:
   * `config` is a `ResolvedConfig` by contract and is read in a hundred places, so putting a raw
   * config there for the window between the cascade and the bake would make the type say something
   * untrue everywhere.
   *
   * There was a `rawConfig` once before and it was removed as a duplicate - `version` kept one to
   * re-read its own hooks, which `DEFERRED_PATHS` made unnecessary. This is not that: it is the
   * handoff between two steps that genuinely produce different things. */
  rawConfig: RmanConfig = {};
  /**
   * The repository this package belongs to - so anything holding a package can reach the whole
   * picture (its siblings, the root's config, git) without being handed it separately.
   *
   * Assigned by `Repository.create`, not by the constructor; a repository's own is itself.
   * Non-enumerable, so it does not appear in `Object.keys`, spreads or `JSON.stringify`.
   */
  /* Assigned by `Repository.create` rather than taken as a constructor argument, and it has to be:
   * `Repository extends Package`, so a repository constructing itself runs this constructor before
   * it exists to be passed in.
   *
   * **Non-enumerable, and `declare` for the same reason `parent` is** - this is the *other* half of
   * why a package could not be serialized, and the older half. A `Repository` holds every package,
   * so one enumerable back-reference makes `JSON.stringify(anyPackage)` a cycle whatever the tree
   * edges do: measured before `parent` was touched at all, and the error even named it
   * (`property 'repository' closes the circle`). Making only `parent` non-enumerable would have
   * delivered a tree that still cannot be dumped, which is the whole reason the asymmetry exists.
   *
   * It is the same rule `Repository.app`, `_repoScope` and `_git` already follow: a back-reference
   * to something that holds everything has no business in a walk of one package. */
  declare repository: Repository;
  /**
   * The package whose directory contains this one - the repository root for an ordinary member, and
   * a genuine enclosing package for one nested inside another (which `Repository.currentPackage`
   * already has to reason about). `undefined` for the root itself, which nothing contains.
   *
   * Non-enumerable, unlike `children`, so a walk or a serialization follows the tree downwards
   * only.
   */
  /* **Non-enumerable, and `children` is not** - the two halves of one edge, and only one of them
   * can be the one a walk follows. A tree is walked downwards, so `children` has to be visible and
   * `parent` must not be, or a `toEqual` diff climbs back to the root and down again. Assigned
   * through `defineProperty` by `Repository._linkPackages`, the same way `Repository.app` and
   * `ORIGINS` travel.
   *
   * **`declare`, and that is load-bearing.** A plain `readonly parent?: Package` is a *class field*
   * under this target, so TypeScript emits `parent;` and every package gets an **enumerable**
   * `undefined` that the later `defineProperty` only replaces on the packages that have a parent.
   * Measured: `Object.keys(rootPackage)` listed `parent` while `Object.keys(pkg-a)` did not, which
   * is the exact opposite of what either name suggests. `declare` emits nothing, so the property
   * exists only where it is defined.
   *
   * The other back-reference, `repository`, is non-enumerable for the same reason. */
  declare readonly parent?: Package;
  /**
   * The packages whose directories sit directly inside this one - **the tree edge**, in the order
   * the platform that claimed this directory gave them.
   *
   * Empty for a leaf, and for every package in an ordinary flat monorepo - where the root's
   * `children` is the whole member list. `Repository.packages` is this tree flattened.
   */
  /* This is the shape discovery actually has, and it used to be flattened away: a provider was
   * asked once at the repository root and returned one list, so a package nested inside another was
   * only reconstructible by comparing path prefixes (which `_linkPackages` and `currentPackage`
   * both did, separately). `Workspace.walk` descends, so the containment is known as it is found -
   * and `Repository.packages` is now this tree flattened rather than the other way round. */
  readonly children: Package[] = [];
  /**
   * How this package's versions are numbered - `pkg.versionScheme.next(pkg.version, 'minor')`.
   *
   * Comes from the same provider that read the manifest; defaults to semver. A group must not mix
   * schemes - `assertOneScheme` refuses it.
   */
  /* Comes from the same provider that read the manifest, because the ecosystem that decides where
   * a version is written is the one that decides how it is numbered - a `pyproject.toml` read with
   * semver's arithmetic would be a pair that never occurs in reality.
   *
   * Defaults to semver, so this seam existing changes nothing. **A group must not mix schemes** -
   * a group is one version line, and comparing across schemes is meaningless; `assertOneScheme`
   * refuses it rather than acting on whatever falls out. */
  versionScheme: VersionScheme = semverScheme;

  /** The file the manifest was read from, absolute - for a command that has to say which file it
   *  changed (a commit's path list). Empty when no provider recognized this directory. */
  manifestFileName!: string;

  /**
   * **What addresses this package**: what a `.rmanrc "[glob]"` block and `--scope`/`--ignore` match
   * against, and what must be unique within the repository.
   *
   * Three sources, first one that answers:
   *
   * 1. the package's own `.rmanrc "name"` - the repository assigning one;
   * 2. its platform's `manifestProvider.selector`;
   * 3. the manifest's own `name`, which is the default that answer falls back to.
   *
   * Not the same as `name`, which is what the package calls itself in its manifest. A glob never
   * matches the root in a monorepo; the root is addressed as `/`.
   *
   * Assigned by `Repository.create`, which is what has the config; a bare `new Package(dir, app)`
   * gets {@link platformSelector}, which is sources 2 and 3 with no config to consult.
   *
   * Two packages with the same selector are an error: `Repository.create` throws and names both
   * directories.
   */
  /* **Not `name`, and the split is the point.** `name` is what the package calls itself, read from
   * its manifest, and it is an *ecosystem's* promise that such a thing exists and identifies the
   * package - npm's promise, not rman's. Selectors matched `pkg.name` until this existed, so a
   * repository whose technology has no name concept had packages it could not address at all, and
   * one whose names are not unique (or are import paths) could only address them badly. They
   * coincide for every Node repository, which is why nothing had to change for one.
   *
   * **The root's is nearly unused, deliberately.** A glob never matches the root and `"[/]"` needs
   * no name - the root is addressed structurally, which is the whole reason it is `/`. It still has
   * one so that nothing has to special-case it. */
  selector: string;

  /**
   * **The technology this package belongs to** - the platform whose manifest provider claimed the
   * directory, or `basePlatform` when none did.
   *
   * Per package, not per repository: a polyglot monorepo can hold a `node` package beside a `cargo`
   * one. It also carries the rest of the technology's answers - where its binaries live, where its
   * scripts come from, how its releases are planned.
   */
  /* Per *package*, not per repository: the question is asked per directory, so a polyglot monorepo
   * can hold a `node` package beside a `cargo` one and a command sweeping `getPackages()` can tell
   * them apart. It is also what carries the rest of the technology's answers - where its binaries
   * live, where its scripts come from, how its releases are planned - so anything that used to walk
   * four separate registries asking "is this yours?" now asks the package it already has. */
  platform: Platform;

  /**
   * **Which ecosystem this package belongs to** - `'node'` for one the `node` built-in read. Empty when
   * no platform claimed the directory.
   *
   * The escape hatch for code that legitimately knows one technology: `if (pkg.provider === 'node')`
   * before reaching into `manifest.raw` for something only npm has.
   *
   * Not a union type on purpose: the set of ecosystems is whatever the repository's `platforms`
   * contribute, so narrowing it here would mean the core listing platforms it cannot know about.
   */
  get provider(): string {
    return this.platform.name;
  }

  /**
   * Reads the manifest of `dirname` through the platform that claims it. Takes the application but
   * does not keep it.
   */
  /* **Takes the application but does not keep it.** A package needs it once, to find out which
   * technology claims its directory; afterwards it holds only data, so nothing that has a package
   * can reach a service through it. Data down, behaviour up - the work belongs to services, and a
   * piece of code holding only a package is not doing any.
   *
   * It also keeps the package out of every spread and serialization the application would
   * otherwise be dragged into: `{...pkg}` and `pkg.manifest.raw` are both real, and an `app` field
   * here would carry the whole world into them. */
  constructor(
    /** The package's directory - absolute for a package from `Repository.create`. */
    readonly dirname: string,
    app: RmanApplication,
    /**
     * The technology that claimed this directory, when the caller already knows. Omitted, the
     * constructor asks `app.platformFor(dirname)`.
     */
    /* `Repository.create` knows, because the walk that found the directory is what established it.
     *
     * Optional so a bare `new Package(dir, app)` still works: that is what the fixtures build, and
     * it is also the honest fallback for anyone constructing a package outside a walk. It costs one
     * search of the registry (`app.platformFor`), which is what *every* construction used to do. */
    platform?: Platform,
  ) {
    this.platform = platform ?? app.platformFor(dirname);
    this._readManifest();
    this.selector = this.platformSelector();
  }

  /** What this package's **platform** says addresses it, before any config is consulted - the
   *  manifest's own name when the platform has no opinion, and the directory when it has no name
   *  either (which is unique among siblings and is all there is to go on). */
  platformSelector(): string {
    const asked = this.platform.manifestProvider.selector?.(this.manifest, this.dirname);
    return asked || this.manifest.name || this.basename;
  }

  /** The last segment of {@link dirname} - the package directory's own name. */
  get basename(): string {
    return path.basename(this.dirname);
  }

  /**
   * The name the manifest gives, for example `package.json#name`. When no platform read a manifest,
   * the directory name. Not always what addresses the package - see {@link selector}.
   */
  get name(): string {
    return this.manifest.name;
  }

  /** The version written in the manifest. `0.0.0` when no platform read a manifest. */
  get version(): string {
    return this.manifest.version;
  }

  /**
   * Whether the manifest marks the package private (`package.json#private`). `false` when the
   * manifest says nothing. Not the same as `.rmanrc "publish.skip"`.
   */
  get isPrivate(): boolean {
    return !!this.manifest.private;
  }

  /**
   * Whether this is the repository's **own root package** - what `--scope /` and `.rmanrc`'s
   * `"[/]"` both select.
   *
   * **By directory, and deliberately not by name or by identity.** The documented rule is that the
   * root package is the one whose directory *is* the repository root, because a name can be
   * anything - and identity (`this === repository.rootPackage`) is not equivalent either:
   * `Repository extends Package` while holding a separate `rootPackage` instance for the same
   * directory, so a comparison by reference answers `false` for one of the two objects that are
   * both, truthfully, the root.
   *
   * `false` before `Repository.create` has assigned `repository` - a bare `new Package(dir, app)`
   * (which the test fixtures build) belongs to no repository yet, so there is no root for it to be.
   */
  get isRoot(): boolean {
    const repository = this.repository as Repository | undefined;
    return !!repository && path.resolve(this.dirname) === path.resolve(repository.dirname);
  }

  /**
   * Re-reads from disk - for a command that has just written the manifest itself and wants the
   * package to agree with the file again. Reads through this package's own platform's provider,
   * like the constructor, and returns the new manifest.
   */
  /* Through **its own** technology's provider: the package already knows which platform claimed it,
   * and a second opinion on a re-read was never wanted. */
  reloadManifest(): Manifest {
    this._readManifest();
    return this.manifest;
  }

  /** Writes the manifest back through its platform, and returns the absolute paths of any other
   *  files that wrote alongside it (see `ManifestProvider.write`). */
  writeManifest(): string[] {
    return this.platform.manifestProvider.write(this.dirname, this.manifest) ?? [];
  }

  /** The three fields a manifest read sets, in one place - so construction and `reloadManifest`
   *  cannot disagree about what "reading the manifest" means. */
  private _readManifest(): void {
    const { manifest, versionScheme, fileName } = Manifest.read(this.platform, this.dirname);
    this.manifest = manifest;
    this.versionScheme = versionScheme;
    this.manifestFileName = fileName ? path.join(this.dirname, fileName) : '';
  }
}
