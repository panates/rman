import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect } from 'expect';
import { CargoDependencyUpdater } from '../../../src/builtins/platforms/cargo/cargo-dependency-updater.js';
import type { Repository } from '../../../src/core/classes/repository.js';
import { DependencyUpdater } from '../../../src/core/interfaces/dependency-updater.js';
import { createRepository, useNodeEcosystem } from '../node/_fixture.js';

/**
 * A crates.io answered from a table, and a `cargo` that records what it was asked - the seams are
 * `fetchReleases` and `cargo`, so the collecting, the deciding and the rewriting are the real code.
 */
class FakeCratesIo extends CargoDependencyUpdater {
  readonly asked: string[] = [];
  readonly ran: string[] = [];
  /** What `cargo` fails with, when set. */
  failure?: Error;

  constructor(readonly index: Record<string, (string | { vers: string; yanked: boolean })[]>) {
    super();
  }

  protected override async fetchReleases(crate: string) {
    this.asked.push(crate);
    const known = this.index[crate];
    return known?.map(r => (typeof r === 'string' ? { vers: r } : r));
  }

  protected override async cargo(cwd: string, args: string[]) {
    this.ran.push(`${path.basename(cwd)}: cargo ${args.join(' ')}`);
    if (this.failure) throw this.failure;
  }
}

/** `rman deps` for a Cargo workspace - asked for by panates/postgrejs, whose rule "run rman deps
 *  before every push" has to cover the Rust side without a second tool. */
describe('plugins/cargo/CargoDependencyUpdater', () => {
  useNodeEcosystem();

  const dirs: string[] = [];
  after(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  function write(dir: string, rel: string, content: string): void {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), content);
  }

  /** A pnpm root and a `gateway/` Cargo workspace listed with `packages`. */
  function repo(rmanrc: Record<string, unknown> = {}): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rman-cargo-deps-'));
    dirs.push(dir);
    write(dir, 'package.json', JSON.stringify({ name: 'root', version: '1.0.0', private: true }));
    write(dir, '.rmanrc', JSON.stringify({ extends: ['rman:cargo'], packages: ['gateway'], ...rmanrc }));
    write(
      dir,
      'gateway/Cargo.toml',
      [
        '[workspace]',
        'members = ["crates/*"]',
        '',
        '[workspace.package]',
        'version = "0.1.0"',
        '',
        '[workspace.dependencies]',
        'tokio = { version = "1.40", features = ["full"] }   # shared',
        'serde = "1.0.200"',
        '',
      ].join('\n'),
    );
    write(
      dir,
      'gateway/crates/agent/Cargo.toml',
      [
        '[package]',
        'name = "agent"',
        'version.workspace = true',
        '',
        '[dependencies]',
        'tokio.workspace = true',
        'pinned = "=0.3.0"',
        'proto = { path = "../proto" }',
        'pg = { package = "tokio-postgres", version = "~0.7.10" }',
        '',
        '[dev-dependencies.insta]',
        'version = "^1.39.0"',
        '',
        "[target.'cfg(unix)'.dependencies]",
        'nix = "0.28.0"',
        '',
      ].join('\n'),
    );
    write(dir, 'gateway/crates/proto/Cargo.toml', '[package]\nname = "proto"\nversion.workspace = true\n');
    write(
      dir,
      'gateway/Cargo.lock',
      [
        'version = 4',
        '',
        '[[package]]',
        'name = "serde"',
        'version = "1.0.200"',
        'source = "registry+https://github.com/rust-lang/crates.io-index"',
        '',
      ].join('\n'),
    );
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    return dir;
  }

  const index = () =>
    new FakeCratesIo({
      tokio: ['1.40.0', '1.41.1', '1.42.0'],
      serde: ['1.0.200', '1.0.210', { vers: '1.0.211', yanked: true }, '2.0.0-alpha.1'],
      pinned: ['0.3.0', '0.4.0'],
      'tokio-postgres': ['0.7.10', '0.7.12', '0.8.0'],
      insta: ['1.39.0', '1.40.0'],
      nix: ['0.28.0', '0.29.0'],
    });

  async function plan(
    dir: string,
    updater: CargoDependencyUpdater,
    options: Partial<DependencyUpdater.Options> = {},
  ): Promise<{ repository: Repository; ctx: DependencyUpdater.Context; entries: DependencyUpdater.Entry[] }> {
    const repository = await createRepository(dir);
    const ctx: DependencyUpdater.Context = {
      app: repository.app,
      repository,
      options: { concurrency: 4, ...options },
    };
    const gateway = repository.packages.find(p => p.platform.name === 'cargo')!;
    return { repository, ctx, entries: await updater.getPlan(ctx, [gateway]) };
  }

  const entry = (entries: DependencyUpdater.Entry[], name: string) => entries.find(e => e.name === name)!;
  const read = (dir: string, rel: string) => fs.readFileSync(path.join(dir, rel), 'utf-8');

  it('asks crates.io once per crate, under the crate name, and never for a path or inherited one', async () => {
    const updater = index();
    await plan(repo(), updater);
    expect(updater.asked.sort()).toEqual(['insta', 'nix', 'pinned', 'serde', 'tokio', 'tokio-postgres']);
  });

  it('plans each requirement it moves, keeping its operator and skipping yanked and prerelease versions', async () => {
    const { entries } = await plan(repo(), index());
    expect(entry(entries, 'tokio')).toMatchObject({
      status: 'update',
      current: '1.40',
      target: '1.42.0',
      bump: 'minor',
    });
    expect(entry(entries, 'serde')).toMatchObject({
      status: 'update',
      target: '1.0.210',
      bump: 'patch',
      installed: '1.0.200',
    });
    expect(entry(entries, 'tokio-postgres')).toMatchObject({ status: 'update', current: '~0.7.10', target: '~0.8.0' });
    expect(entry(entries, 'insta')).toMatchObject({ status: 'update', target: '^1.40.0' });
    expect(entry(entries, 'nix')).toMatchObject({ status: 'update', target: '0.29.0', bump: 'major' });
  });

  it('lists an exact requirement the newest release falls outside, and never moves it', async () => {
    const { entries } = await plan(repo(), index());
    expect(entry(entries, 'pinned')).toMatchObject({
      status: 'skipped',
      current: '=0.3.0',
      latest: '0.4.0',
      reason: 'not a ^ or ~ requirement - rman moves only those',
    });
  });

  it('keeps inside deps.target, and says which key held it', async () => {
    const { entries } = await plan(repo({ deps: { target: 'minor' } }), index());
    expect(entry(entries, 'nix')).toMatchObject({ status: 'skipped', reason: 'major - deps.target is "minor"' });
    expect(entry(entries, 'tokio-postgres')).toMatchObject({ status: 'update', target: '~0.7.12' });
  });

  it('lists a rejected crate as skipped, and refuses every move under deps.minAge', async () => {
    const rejected = await plan(repo({ deps: { reject: ['tokio'] } }), index());
    expect(entry(rejected.entries, 'tokio')).toMatchObject({
      status: 'skipped',
      reason: 'deps.reject names it ("tokio")',
    });
    const aged = await plan(repo({ deps: { minAge: 3 } }), index());
    expect(entry(aged.entries, 'serde').status).toBe('skipped');
    expect(entry(aged.entries, 'serde').reason).toMatch(/no publish dates/);
  });

  it('reports a crate crates.io does not answer for as an error', async () => {
    const updater = index();
    delete updater.index.nix;
    const { entries } = await plan(repo(), updater);
    expect(entry(entries, 'nix')).toMatchObject({ status: 'error' });
  });

  it('writes every form back in place, and restore puts the files back byte for byte', async () => {
    const dir = repo();
    const before = { root: read(dir, 'gateway/Cargo.toml'), agent: read(dir, 'gateway/crates/agent/Cargo.toml') };
    const updater = index();
    const { ctx, entries } = await plan(dir, updater);
    const applied = await updater.applyPlan(ctx, entries);

    const root = read(dir, 'gateway/Cargo.toml');
    expect(root).toContain('tokio = { version = "1.42.0", features = ["full"] }   # shared');
    expect(root).toContain('serde = "1.0.210"');
    const agent = read(dir, 'gateway/crates/agent/Cargo.toml');
    expect(agent).toContain('pinned = "=0.3.0"');
    expect(agent).toContain('pg = { package = "tokio-postgres", version = "~0.8.0" }');
    expect(agent).toContain('[dev-dependencies.insta]\nversion = "^1.40.0"');
    expect(agent).toContain('nix = "0.29.0"');
    expect(agent).toContain('tokio.workspace = true');
    expect(applied.files.sort()).toEqual(
      [path.join(dir, 'gateway/Cargo.toml'), path.join(dir, 'gateway/crates/agent/Cargo.toml')].sort(),
    );

    applied.restore();
    expect(read(dir, 'gateway/Cargo.toml')).toBe(before.root);
    expect(read(dir, 'gateway/crates/agent/Cargo.toml')).toBe(before.agent);
  });

  it('refreshes a lock lagging behind a requirement it already meets with cargo update -p', async () => {
    const updater = index();
    const { ctx } = await plan(repo(), updater);
    await updater.refresh(ctx, ['serde', 'nix']);
    expect(updater.ran).toEqual(['gateway: cargo update -p serde']);
  });

  it('verifies with cargo update --dry-run, and returns what Cargo refused', async () => {
    const updater = index();
    const { ctx, repository } = await plan(repo(), updater);
    const gateway = repository.packages.find(p => p.platform.name === 'cargo')!;
    expect(await updater.verify(ctx, [gateway])).toBeUndefined();
    expect(updater.ran).toEqual(['gateway: cargo update --dry-run']);

    updater.failure = new Error('cargo update --dry-run failed:\nfailed to select a version for `tokio`');
    expect(await updater.verify(ctx, [gateway])).toMatch(/gateway: .*failed to select a version for `tokio`/s);
  });

  it('passes with a warning where cargo is not installed', async () => {
    const updater = index();
    const { ctx, repository } = await plan(repo(), updater);
    const gateway = repository.packages.find(p => p.platform.name === 'cargo')!;
    updater.failure = new Error('cargo update --dry-run failed:', {
      cause: Object.assign(new Error('spawn cargo ENOENT'), { code: 'ENOENT' }),
    });
    const warned: string[] = [];
    const original = console.error;
    console.error = (msg: string) => warned.push(String(msg));
    try {
      expect(await updater.verify(ctx, [gateway])).toBeUndefined();
    } finally {
      console.error = original;
    }
    expect(warned.join('\n')).toMatch(/Not verified: "cargo" is not installed/);
  });

  it('is what the cargo platform answers rman deps with', async () => {
    const repository = await createRepository(repo());
    const gateway = repository.packages.find(p => p.platform.name === 'cargo')!;
    expect(gateway.platform.dependencyUpdater).toBeInstanceOf(CargoDependencyUpdater);
  });
});
