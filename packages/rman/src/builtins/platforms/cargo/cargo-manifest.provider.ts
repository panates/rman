import fs from 'node:fs';
import path from 'node:path';
import glob from 'fast-glob';
import { parse as parseToml } from 'smol-toml';
import type { Manifest, ManifestProvider } from '../../../core/interfaces/manifest.js';

/**
 * Cargo's answer to "where is this package's identity written": a `Cargo.toml`.
 *
 * A **workspace root** is one rman package. Its version is `[workspace.package] version`, which the
 * member crates inherit with `version.workspace = true`, and writing it also moves what has to move
 * with it: the `version` of the workspace's own path dependencies, and the members' entries in
 * `Cargo.lock`. A plain crate (`[package]` with a version of its own) is one package too.
 *
 * Read with a TOML parser, written by editing lines in place, so a `Cargo.toml` keeps its comments,
 * order and formatting - a parse-and-serialize round trip would rewrite all of it.
 */
/* **The members are not rman packages of their own.** A workspace releasing in lockstep - every
 * crate inheriting one version - has one version line, and that is what an rman package is. Making
 * each crate a package would need `Cargo.toml` writes for crates that only say
 * `version.workspace = true`, and tags per crate nothing publishes. Asked for by panates/postgrejs:
 * a `gateway/` workspace of a few crates and two binaries, released with the pnpm packages under one
 * `v*` tag. A repository publishing crates one by one to crates.io is a later question. */
export class CargoManifestProvider implements ManifestProvider {
  readonly name = 'cargo';
  readonly fileName = 'Cargo.toml';

  /** The lockfile beside a workspace's `Cargo.toml`, whose member entries carry their version. */
  protected readonly lockFileName: string = 'Cargo.lock';

  /** The dependency tables whose path entries name a workspace crate - `[target.'cfg(..)'.dependencies]` included. */
  protected readonly dependencyTable: RegExp =
    /^(?:target\.[^\]]+\.)?(?:dev-|build-)?dependencies$|^workspace\.dependencies$/;

  read(dir: string): Manifest | undefined {
    const file = path.join(dir, this.fileName);
    if (!fs.existsSync(file)) return undefined;
    const doc = this.parse(file);
    const pkg = this.table(doc.package);
    const workspace = this.table(doc.workspace);
    if (!pkg && !workspace) return undefined;
    const shared = this.table(workspace?.package);
    const own = pkg?.version;
    const version = typeof own === 'string' ? own : typeof shared?.version === 'string' ? shared.version : '0.0.0';
    return {
      name: typeof pkg?.name === 'string' ? pkg.name : path.basename(dir),
      version,
      /** A virtual workspace has nothing to publish as a crate; a crate says so with `publish = false`. */
      private: pkg ? pkg.publish === false : true,
      raw: doc,
    };
  }

  write(dir: string, manifest: Manifest): string[] {
    const file = path.join(dir, this.fileName);
    const text = fs.readFileSync(file, 'utf-8');
    const doc = this.parse(file);
    const pkg = this.table(doc.package);
    const workspace = this.table(doc.workspace);
    const table =
      typeof pkg?.version === 'string'
        ? 'package'
        : typeof this.table(workspace?.package)?.version === 'string'
          ? 'workspace.package'
          : undefined;
    if (!table) {
      throw new Error(
        `"${file}" holds no version to write - rman writes \`[package] version\` or ` +
          `\`[workspace.package] version\`, and this file has neither as a string.`,
      );
    }

    /** The crates that move with this version: the root crate when it is the one written, and every
     *  member inheriting `version.workspace = true`. */
    const members = workspace ? this.members(dir, workspace) : [];
    const moving = new Map<string, string>();
    if (table === 'package' && typeof pkg?.name === 'string') moving.set(path.resolve(dir), pkg.name);
    for (const member of members) {
      const memberPkg = this.table(this.parse(path.join(member, this.fileName)).package);
      const inherits = this.table(memberPkg?.version)?.workspace === true;
      const writesIt = table === 'workspace.package' && inherits;
      if (writesIt && typeof memberPkg?.name === 'string') moving.set(member, memberPkg.name);
    }

    const changed: string[] = [];
    let next = this.setKey(text, table, 'version', manifest.version);
    next = this.setPathDependencyVersions(next, dir, moving, manifest.version);
    fs.writeFileSync(file, next);
    for (const member of members) {
      const memberFile = path.join(member, this.fileName);
      const before = fs.readFileSync(memberFile, 'utf-8');
      const after = this.setPathDependencyVersions(before, member, moving, manifest.version);
      if (after !== before) {
        fs.writeFileSync(memberFile, after);
        changed.push(memberFile);
      }
    }
    const lock = path.join(dir, this.lockFileName);
    if (fs.existsSync(lock)) {
      const before = fs.readFileSync(lock, 'utf-8');
      const after = this.setLockVersions(before, new Set(moving.values()), manifest.version);
      if (after !== before) {
        fs.writeFileSync(lock, after);
        changed.push(lock);
      }
    }
    return changed;
  }

  /** The parsed document, or an error naming the file - a malformed `Cargo.toml` is not "no package here". */
  parse(file: string): Record<string, unknown> {
    try {
      return parseToml(fs.readFileSync(file, 'utf-8')) as Record<string, unknown>;
    } catch (e) {
      throw new Error(`"${file}" is not valid TOML: ${(e as Error).message.split('\n')[0]}`, { cause: e });
    }
  }

  /** `value` when it is a TOML table, else `undefined`. */
  table(value: unknown): Record<string, unknown> | undefined {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
  }

  /** The member directories of a workspace - `members` globs, less `exclude` - each holding a
   *  `Cargo.toml`, absolute and sorted. Every crate directory of the package at `dir` is that and
   *  `dir` itself. */
  members(dir: string, workspace: Record<string, unknown>): string[] {
    const list = (value: unknown) =>
      Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
    const exclude = new Set(
      glob.sync(list(workspace.exclude), { cwd: dir, absolute: true, onlyDirectories: true }).map(d => path.resolve(d)),
    );
    return glob
      .sync(list(workspace.members), { cwd: dir, absolute: true, onlyDirectories: true })
      .map(d => path.resolve(d))
      .filter(d => d !== path.resolve(dir) && !exclude.has(d) && fs.existsSync(path.join(d, this.fileName)))
      .sort();
  }

  /**
   * `text` with `key = "..."` in `[table]` set to `value`. The line keeps its indentation and any
   * trailing comment. Throws when the table has no such line - `write` only asks for one it read.
   */
  protected setKey(text: string, table: string, key: string, value: string): string {
    const lines = text.split('\n');
    let current = '';
    for (let i = 0; i < lines.length; i++) {
      const header = /^\s*\[([^[\]]+)\]\s*(?:#.*)?$/.exec(lines[i]!);
      if (header) {
        current = header[1]!.replace(/\s+/g, '');
        continue;
      }
      if (current !== table) continue;
      const m = new RegExp(`^(\\s*${key}\\s*=\\s*)"[^"]*"(.*)$`).exec(lines[i]!);
      if (m) {
        lines[i] = `${m[1]}"${value}"${m[2]}`;
        return lines.join('\n');
      }
    }
    throw new Error(`No \`${key} = "..."\` line under [${table}] to write.`);
  }

  /**
   * `text` - a `Cargo.toml` in `dir` - with the `version` of every path dependency that points at
   * one of `moving` set to `version`, keeping its operator (`=`, `^`, `~`). An inline table
   * (`a = { path = "../a", version = "0.1.0" }`) and a dotted one (`[dependencies.a]`) both count;
   * a path dependency with no `version` is left alone - it needs none.
   */
  protected setPathDependencyVersions(
    text: string,
    dir: string,
    moving: ReadonlyMap<string, string>,
    version: string,
  ): string {
    const lines = text.split('\n');
    const points = (rel: string) => moving.has(path.resolve(dir, rel));
    const bump = (line: string) => line.replace(/(\bversion\s*=\s*")([=^~]?)[^"]*(")/, `$1$2${version}$3`);
    let table = '';
    let dotted: { path?: string; versionLine?: number } | undefined;
    const flush = () => {
      if (dotted?.path && dotted.versionLine !== undefined && points(dotted.path)) {
        lines[dotted.versionLine] = bump(lines[dotted.versionLine]!);
      }
      dotted = undefined;
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]!;
      const header = /^\s*\[([^[\]]+)\]\s*(?:#.*)?$/.exec(line);
      if (header) {
        flush();
        table = header[1]!.replace(/\s+/g, '');
        const parent = table.slice(0, table.lastIndexOf('.'));
        if (table.includes('.') && this.dependencyTable.test(parent)) dotted = {};
        continue;
      }
      if (/^\s*\[\[/.test(line)) {
        flush();
        table = '';
        continue;
      }
      if (dotted) {
        const p = /^\s*path\s*=\s*"([^"]+)"/.exec(line);
        if (p) dotted.path = p[1];
        if (/^\s*version\s*=\s*"/.test(line)) dotted.versionLine = i;
        continue;
      }
      if (!this.dependencyTable.test(table)) continue;
      const inline = /^\s*[\w-]+\s*=\s*\{(.*)\}/.exec(line);
      const p = inline && /\bpath\s*=\s*"([^"]+)"/.exec(inline[1]!);
      if (p && /\bversion\s*=\s*"/.test(inline[1]!) && points(p[1]!)) lines[i] = bump(line);
    }
    flush();
    return lines.join('\n');
  }

  /** `text` - a `Cargo.lock` - with the `version` of every `[[package]]` named in `names` and
   *  carrying no `source` (a workspace crate, not a registry one) set to `version`. */
  protected setLockVersions(text: string, names: ReadonlySet<string>, version: string): string {
    const blocks = text.split(/(?=^\[\[package\]\]\s*$)/m);
    return blocks
      .map(block => {
        if (!block.startsWith('[[package]]')) return block;
        const name = /^name\s*=\s*"([^"]+)"/m.exec(block)?.[1];
        if (!name || !names.has(name) || /^source\s*=/m.test(block)) return block;
        return block.replace(/^(version\s*=\s*")[^"]*(")/m, `$1${version}$2`);
      })
      .join('');
  }
}
