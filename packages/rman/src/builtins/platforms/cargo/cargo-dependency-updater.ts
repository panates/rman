import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import colors from 'ansi-colors';
import micromatch from 'micromatch';
import semver from 'semver';
import type { Package } from '../../../core/classes/package.js';
import { DependencyUpdater } from '../../../core/interfaces/dependency-updater.js';
import { CargoManifestProvider } from './cargo-manifest.provider.js';

/**
 * Cargo's answer to `rman deps`: which crates a workspace's `Cargo.toml`s require have a newer
 * release on crates.io, and the requirement each would move to.
 *
 * Every crate directory of a package is read - the workspace root's `[workspace.dependencies]` and
 * each member's dependency tables, `[target.'cfg(..)'.*]` included - and one crate is one row per
 * package, all its declarations moving together.
 *
 * Only a caret or tilde requirement on a plain version moves (`1.2.3`, which Cargo reads as
 * `^1.2.3`, `^1.2`, `~1.2.3`), keeping its operator. `=1.2.3`, `>=1, <2` and `*` are left as written
 * and listed when the newest release falls outside them. A path, git, `workspace = true` or
 * other-registry dependency has no crates.io version and gets no row.
 */
/* **The crates.io sparse index, over HTTP, rather than a tool.** `cargo search` gives one version
 * and `cargo-edit`'s `cargo upgrade` is a separate install; the index (`index.crates.io`) is what
 * Cargo itself reads, one JSON line per release with `yanked`, and needs no token. It carries no
 * publish dates, so `deps.minAge` cannot be checked and refuses every move instead of being
 * silently ignored.
 *
 * **`verify` is `cargo update --dry-run`**: Cargo's own resolver, against the registry, writing no
 * lockfile - listed in Cargo's man page since at least 2019 (Debian buster). Without `cargo` on the
 * machine it says so and passes, as an npm upgrade with no dry-run installer does. No `blame`: a
 * refusal puts every move back. `refresh` runs `cargo update -p <crates>` for a lock lagging behind
 * a requirement it already meets. */
export class CargoDependencyUpdater implements DependencyUpdater {
  /** The sparse index Cargo reads crates.io through. */
  protected readonly indexUrl: string = 'https://index.crates.io';

  /** The requirements that move: an optional `^` or `~`, then a plain version - bare is a caret in Cargo. */
  protected readonly movablePattern: RegExp = /^([\^~]?)(\d+(?:\.\d+){0,2}(?:-[0-9A-Za-z.-]+)?)$/;

  /** `.rmanrc "deps.types"`'s short spellings. The table names themselves are accepted too. */
  protected readonly kindAliases: Readonly<Record<string, string>> = {
    prod: 'dependencies',
    dev: 'dev-dependencies',
    build: 'build-dependencies',
  };

  /** The dependency tables of a crate, as `[target.'cfg(..)'.<kind>]` names them too. */
  protected readonly kinds: readonly string[] = ['dependencies', 'dev-dependencies', 'build-dependencies'];

  protected readonly manifests = new CargoManifestProvider();

  /** The decision each `'update'` entry was made from, for `applyPlan`. */
  protected readonly planned = new WeakMap<DependencyUpdater.Entry, CargoDependencyUpdater.Decision>();

  async getPlan(ctx: DependencyUpdater.Context, packages: readonly Package[]): Promise<DependencyUpdater.Entry[]> {
    const decisions = packages.flatMap(pkg =>
      this.collect(pkg, DependencyUpdater.settingsFor(pkg, ctx.options), ctx.options),
    );
    const crates = [...new Set(decisions.map(d => d.crate))];
    const releases = new Map<string, CargoDependencyUpdater.Release[] | undefined>();
    let done = 0;
    await this.mapConcurrent(crates, ctx.options.concurrency, async crate => {
      releases.set(crate, await this.fetchReleases(crate));
      ctx.options.onProgress?.(++done, crates.length);
    });
    const entries: DependencyUpdater.Entry[] = [];
    for (const d of decisions) {
      const entry = this.decide(d, releases.get(d.crate));
      if (entry) entries.push(entry);
    }
    return entries;
  }

  async applyPlan(
    _ctx: DependencyUpdater.Context,
    plan: readonly DependencyUpdater.Entry[],
  ): Promise<DependencyUpdater.Applied> {
    const original = new Map<string, string>();
    for (const entry of plan) {
      const d = this.planned.get(entry);
      if (entry.status !== 'update' || !d || !entry.latest) continue;
      const version = this.versionFromTarget(entry.target!);
      for (const decl of d.declarations.filter(x => x.movable)) {
        const text = fs.readFileSync(decl.file, 'utf-8');
        if (!original.has(decl.file)) original.set(decl.file, text);
        fs.writeFileSync(decl.file, this.rewrite(text, decl, version));
      }
    }
    return {
      files: [...original.keys()],
      restore: () => {
        for (const [file, text] of original) fs.writeFileSync(file, text);
      },
    };
  }

  /**
   * Asks Cargo's resolver whether each package's requirements, as `applyPlan` wrote them, resolve -
   * `cargo update --dry-run`, which resolves against the registry and writes no lockfile. Returns
   * Cargo's answer when one does not, `undefined` when all do or when `cargo` is not installed (said
   * on stderr, the way an unverifiable npm upgrade is).
   */
  async verify(_ctx: DependencyUpdater.Context, packages: readonly Package[]): Promise<string | undefined> {
    for (const pkg of packages) {
      try {
        await this.cargo(pkg.dirname, ['update', '--dry-run']);
      } catch (e: any) {
        if (e?.cause?.code === 'ENOENT') {
          console.error(
            colors.yellow('Not verified: "cargo" is not installed, so nothing asked whether these resolve.'),
          );
          return undefined;
        }
        return `${pkg.name}: ${e?.message ?? e}`;
      }
    }
    return undefined;
  }

  /** `cargo update -p <crate>...` in every Cargo package of the repository holding one of `names`,
   *  so the lockfile takes what the requirements already allow. Returns the lockfiles it wrote. */
  async refresh(ctx: DependencyUpdater.Context, names: readonly string[]): Promise<string[]> {
    const written: string[] = [];
    const repository = ctx.repository;
    for (const pkg of [repository.rootPackage, ...repository.packages]) {
      if (pkg.platform.manifestProvider.name !== this.manifests.name) continue;
      const lock = path.join(pkg.dirname, 'Cargo.lock');
      const locked = this.lockedVersions(pkg.dirname);
      const here = names.filter(n => locked.has(n));
      if (!here.length) continue;
      const before = fs.existsSync(lock) ? fs.readFileSync(lock, 'utf-8') : '';
      await this.cargo(pkg.dirname, ['update', ...here.flatMap(n => ['-p', n])]);
      if (fs.existsSync(lock) && fs.readFileSync(lock, 'utf-8') !== before) written.push(lock);
    }
    return written;
  }

  /** One decision per crate `pkg`'s Cargo.toml files require from crates.io. */
  protected collect(
    pkg: Package,
    settings: DependencyUpdater.Settings,
    options: DependencyUpdater.Options,
  ): CargoDependencyUpdater.Decision[] {
    const wanted = settings.types?.map(t => this.kindAliases[t] ?? t);
    const byCrate = new Map<string, CargoDependencyUpdater.Decision>();
    for (const dir of this.crateDirs(pkg.dirname)) {
      const file = path.join(dir, this.manifests.fileName);
      const doc = this.manifests.parse(file);
      for (const { table, kind, deps } of this.dependencyTables(doc)) {
        for (const [key, value] of Object.entries(deps)) {
          const spec = this.specOf(value);
          if (!spec) continue;
          const crate = spec.crate ?? key;
          let d = byCrate.get(crate);
          if (!d) {
            d = { pkg, crate, settings, declarations: [], kinds: new Set() };
            byCrate.set(crate, d);
          }
          d.kinds.add(kind);
          const looked = !wanted || wanted.includes(kind);
          d.declarations.push({
            file,
            table,
            key,
            req: spec.req,
            movable: looked && this.movablePattern.test(spec.req),
          });
        }
      }
    }
    for (const d of byCrate.values()) {
      d.picked = !options.names?.length || micromatch.isMatch(d.crate, options.names);
      const rejected = settings.reject.find(glob => micromatch.isMatch(d.crate, glob));
      if (rejected !== undefined) d.heldBy = `deps.reject names it ("${rejected}")`;
    }
    return [...byCrate.values()];
  }

  /** `dir` and its workspace members - every directory whose `Cargo.toml` belongs to the package. */
  protected crateDirs(dir: string): string[] {
    const doc = this.manifests.parse(path.join(dir, this.manifests.fileName));
    const workspace = this.manifests.table(doc.workspace);
    return [path.resolve(dir), ...(workspace ? this.manifests.members(dir, workspace) : [])];
  }

  /** The dependency tables of one parsed `Cargo.toml`: the kinds, their `target.<cfg>` forms and
   *  `[workspace.dependencies]`, each with the header it is written under. */
  protected dependencyTables(
    doc: Record<string, unknown>,
  ): { table: string; kind: string; deps: Record<string, unknown> }[] {
    const out: { table: string; kind: string; deps: Record<string, unknown> }[] = [];
    for (const kind of this.kinds) {
      const deps = this.manifests.table(doc[kind]);
      if (deps) out.push({ table: kind, kind, deps });
    }
    for (const [cfg, value] of Object.entries(this.manifests.table(doc.target) ?? {})) {
      for (const kind of this.kinds) {
        const deps = this.manifests.table(this.manifests.table(value)?.[kind]);
        if (deps) out.push({ table: `target.${cfg}.${kind}`, kind, deps });
      }
    }
    const shared = this.manifests.table(this.manifests.table(doc.workspace)?.dependencies);
    if (shared) out.push({ table: 'workspace.dependencies', kind: 'workspace.dependencies', deps: shared });
    return out;
  }

  /** The requirement and the crate a dependency value names, or `undefined` for one with no
   *  crates.io version - a path, git, `workspace = true` or other-registry dependency. */
  protected specOf(value: unknown): { req: string; crate?: string } | undefined {
    if (typeof value === 'string') return { req: value.trim() };
    const t = this.manifests.table(value);
    if (!t || typeof t.version !== 'string') return undefined;
    if (t.path !== undefined || t.git !== undefined || t.workspace !== undefined || t.registry !== undefined) {
      return undefined;
    }
    return { req: t.version.trim(), crate: typeof t.package === 'string' ? t.package : undefined };
  }

  /** The row for one decision, or `undefined` when there is nothing to show. */
  protected decide(
    d: CargoDependencyUpdater.Decision,
    releases: CargoDependencyUpdater.Release[] | undefined,
  ): DependencyUpdater.Entry | undefined {
    if (!d.picked) return undefined;
    const movable = d.declarations.filter(x => x.movable);
    const fixed = d.declarations.filter(x => !x.movable && semver.validRange(this.toSemverRange(x.req)));
    const shown = movable[0] ?? fixed[0];
    if (!shown) return undefined;
    const base: DependencyUpdater.Entry = {
      package: d.pkg,
      name: d.crate,
      types: [...d.kinds],
      current: shown.req,
      status: 'up-to-date',
    };
    const locked = this.lockedVersions(d.pkg.dirname).get(d.crate);
    if (locked) {
      base.installed = locked;
      base.installedInRange = semver.satisfies(locked, this.toSemverRange(shown.req), { includePrerelease: true });
    }
    if (!releases) {
      if (d.heldBy) return undefined;
      return { ...base, status: 'error', reason: 'crates.io gave no answer' };
    }
    const usable = releases.filter(r => !r.yanked && semver.valid(r.vers));
    base.resolved = this.newestIn(usable, this.toSemverRange(shown.req));

    if (!movable.length) {
      const newest = usable
        .map(r => r.vers)
        .filter(v => !semver.prerelease(v))
        .sort(semver.rcompare)[0];
      const outside = newest && fixed.find(x => !semver.satisfies(newest, this.toSemverRange(x.req)));
      if (!outside) return DependencyUpdater.lagsBehind(base) ? base : undefined;
      return {
        ...base,
        current: outside.req,
        status: 'skipped',
        latest: newest,
        available: newest,
        reason: d.heldBy ?? 'not a ^ or ~ requirement - rman moves only those',
      };
    }

    const floor = movable.map(x => semver.minVersion(this.toSemverRange(x.req))!.version).sort(semver.rcompare)[0]!;
    const onPre = !!semver.prerelease(floor);
    const newer = usable
      .map(r => r.vers)
      .filter(v => semver.gt(v, floor) && (onPre || !semver.prerelease(v)))
      .sort(semver.rcompare);
    const available = newer[0];
    const entry: DependencyUpdater.Entry = { ...base, available };
    if (!available) return DependencyUpdater.lagsBehind(entry) ? entry : undefined;
    if (d.heldBy) return { ...entry, status: 'skipped', latest: available, reason: d.heldBy };
    if (d.settings.minAge > 0) {
      return {
        ...entry,
        status: 'skipped',
        latest: available,
        reason: `deps.minAge is ${d.settings.minAge} - the crates.io index has no publish dates to check it against`,
      };
    }

    const sizes = d.pkg.versionScheme.bumpNames;
    const target = DependencyUpdater.targetFor(d.settings, d.crate);
    const allowed = newer.filter(v => sizes.indexOf(this.sizeOf(floor, v)) <= sizes.indexOf(target.size));
    entry.latest = allowed[0];
    if (!allowed.length) {
      return {
        ...entry,
        status: 'skipped',
        reason: `${this.sizeOf(floor, available)} - ${target.from} is "${target.size}"`,
      };
    }
    /** A version must also satisfy the crate's requirements rman does not move. */
    const fits = allowed.find(v => fixed.every(x => semver.satisfies(v, this.toSemverRange(x.req))));
    if (!fits) {
      const rule = fixed.find(x => !semver.satisfies(allowed[0]!, this.toSemverRange(x.req)))!;
      return {
        ...entry,
        status: 'held',
        reason: `${allowed[0]} refused: ${path.relative(d.pkg.dirname, rule.file) || rule.file} requires ${d.crate} ${rule.req}`,
      };
    }
    const op = this.movablePattern.exec(shown.req)![1];
    const result: DependencyUpdater.Entry = {
      ...entry,
      status: 'update',
      target: `${op}${fits}`,
      bump: this.sizeOf(floor, fits),
      reason:
        fits !== allowed[0]
          ? `${allowed[0]} refused by a requirement rman does not move`
          : fits !== available
            ? `${this.sizeOf(floor, available)} - ${target.from} is "${target.size}"`
            : undefined,
    };
    this.planned.set(result, d);
    return result;
  }

  /** A Cargo requirement as node-semver reads it: a bare version is a caret, and `,` joins
   *  comparators. */
  protected toSemverRange(req: string): string {
    const m = this.movablePattern.exec(req);
    if (m && !m[1]) return `^${req}`;
    return req.replace(/,/g, ' ');
  }

  /** The version a target requirement names - `^1.4.0` -> `1.4.0`. */
  protected versionFromTarget(target: string): string {
    return target.replace(/^[\^~]/, '');
  }

  /** The newest non-prerelease version among `releases` that `range` takes. */
  protected newestIn(releases: readonly CargoDependencyUpdater.Release[], range: string): string | undefined {
    return releases
      .map(r => r.vers)
      .filter(v => semver.satisfies(v, range))
      .sort(semver.rcompare)[0];
  }

  /** How big a move is, as a caret reads it - a `0.x` minor is a major. Same rule as npm's. */
  protected sizeOf(from: string, to: string): string {
    if (!semver.satisfies(to, `^${from}`, { includePrerelease: true })) return 'major';
    const diff = (semver.diff(from, to) ?? 'patch').replace(/^pre(?!release)/, '');
    return diff === 'prerelease' ? 'patch' : diff;
  }

  /** `text` with the requirement of `decl` set to `version`, keeping its operator - the inline
   *  (`a = "1"`, `a = { version = "1" }`) and the dotted (`[dependencies.a]`) forms both. */
  protected rewrite(text: string, decl: CargoDependencyUpdater.Declaration, version: string): string {
    const lines = text.split('\n');
    const norm = (s: string) => s.replace(/[\s'"]/g, '');
    const table = norm(decl.table);
    const dotted = `${table}.${norm(decl.key)}`;
    const keyPattern = decl.key.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
    const set = (line: string, prefix: RegExp) =>
      line.replace(prefix, (_m, head: string, op: string, tail: string) => `${head}${op}${version}${tail}`);
    let current = '';
    for (let i = 0; i < lines.length; i++) {
      const header = /^\s*\[([^[\]]+)\]\s*(?:#.*)?$/.exec(lines[i]!);
      if (header) {
        current = norm(header[1]!);
        continue;
      }
      if (current === table) {
        const simple = new RegExp(`^(\\s*["']?${keyPattern}["']?\\s*=\\s*")([\\^~]?)[^"]*(".*)$`);
        if (simple.test(lines[i]!)) {
          lines[i] = set(lines[i]!, simple);
          continue;
        }
        const inline = new RegExp(
          `^(\\s*["']?${keyPattern}["']?\\s*=\\s*\\{.*\\bversion\\s*=\\s*")([\\^~]?)[^"]*(".*)$`,
        );
        if (inline.test(lines[i]!)) lines[i] = set(lines[i]!, inline);
      } else if (current === dotted) {
        const v = /^(\s*version\s*=\s*")([\^~]?)[^"]*(".*)$/;
        if (v.test(lines[i]!)) lines[i] = set(lines[i]!, v);
      }
    }
    return lines.join('\n');
  }

  /** The highest locked version of each registry crate in `dir`'s `Cargo.lock`. */
  protected lockedVersions(dir: string): Map<string, string> {
    const result = new Map<string, string>();
    const file = path.join(dir, 'Cargo.lock');
    if (!fs.existsSync(file)) return result;
    for (const block of fs.readFileSync(file, 'utf-8').split(/^\[\[package\]\]\s*$/m)) {
      const name = /^name\s*=\s*"([^"]+)"/m.exec(block)?.[1];
      const version = /^version\s*=\s*"([^"]+)"/m.exec(block)?.[1];
      if (!name || !version || !/^source\s*=\s*"registry\+/m.test(block)) continue;
      const known = result.get(name);
      if (!known || (semver.valid(version) && semver.gt(version, known))) result.set(name, version);
    }
    return result;
  }

  /** Every release of `crate` in the sparse index, or `undefined` when the index has none or does
   *  not answer - the seam a spec replaces. */
  protected async fetchReleases(crate: string): Promise<CargoDependencyUpdater.Release[] | undefined> {
    try {
      const res = await fetch(`${this.indexUrl}/${this.indexPath(crate)}`, {
        headers: { 'User-Agent': 'rman (https://github.com/panates/rman)' },
      });
      if (!res.ok) return undefined;
      return (await res.text())
        .split('\n')
        .filter(Boolean)
        .map(line => JSON.parse(line) as CargoDependencyUpdater.Release);
    } catch {
      return undefined;
    }
  }

  /** A crate's file in the sparse index - `1/a`, `2/ab`, `3/a/abc`, `se/rd/serde`. */
  protected indexPath(crate: string): string {
    const name = crate.toLowerCase();
    if (name.length <= 2) return `${name.length}/${name}`;
    if (name.length === 3) return `3/${name[0]}/${name}`;
    return `${name.slice(0, 2)}/${name.slice(2, 4)}/${name}`;
  }

  /** Runs `cargo` in `cwd` - the seam a spec replaces. Rejects with its output on a non-zero exit. */
  protected cargo(cwd: string, args: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      execFile('cargo', args, { cwd }, (error, stdout, stderr) => {
        if (error) reject(new Error(`cargo ${args.join(' ')} failed:\n${stderr || stdout}`, { cause: error }));
        else resolve();
      });
    });
  }

  /** `fn` over `items`, at most `limit` at a time. */
  protected async mapConcurrent<T>(items: readonly T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
    let next = 0;
    const worker = async () => {
      while (next < items.length) await fn(items[next++]!);
    };
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  }
}

export namespace CargoDependencyUpdater {
  /** One crate one package requires, and every place it is declared. */
  export interface Decision {
    pkg: Package;
    crate: string;
    settings: DependencyUpdater.Settings;
    declarations: Declaration[];
    /** The tables declaring it - `dependencies`, `workspace.dependencies`, ... */
    kinds: Set<string>;
    /** Matches the run's name filter. */
    picked?: boolean;
    /** Why it stays as declared whatever crates.io offers - `deps.reject`. */
    heldBy?: string;
  }

  /** One declaration of a crate: the file, the table header, the key and the requirement. */
  export interface Declaration {
    file: string;
    table: string;
    key: string;
    req: string;
    /** A `^`/`~`/bare requirement in a kind the run looks at - rewritten on an update. */
    movable: boolean;
  }

  /** One line of the sparse index. */
  export interface Release {
    vers: string;
    yanked?: boolean;
    rust_version?: string;
  }
}
