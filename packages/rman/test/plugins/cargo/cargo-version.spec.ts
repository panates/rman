import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect } from 'expect';
import { createRepository, planner, service, useNodeEcosystem } from '../node/_fixture.js';

/**
 * **A Rust workspace beside a pnpm one, on one version line** - panates/postgrejs' shape: the pnpm
 * packages and a `gateway/` Cargo workspace outside `pnpm-workspace.yaml`, found through the root's
 * `packages` key and released together under one `v*` tag.
 */
describe('plugins/cargo: a Cargo workspace in a pnpm repository', () => {
  useNodeEcosystem();

  const dirs: string[] = [];
  after(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, stdio: 'pipe' }).toString().trim();

  function write(dir: string, rel: string, content: string): void {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), content);
  }

  function fixture(rmanrc: Record<string, unknown>): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rman-cargo-repo-'));
    dirs.push(dir);
    write(dir, 'package.json', JSON.stringify({ name: 'root', version: '1.0.0', private: true }));
    write(dir, 'pnpm-workspace.yaml', 'packages:\n  - packages/*\n');
    write(dir, 'packages/client/package.json', JSON.stringify({ name: 'client', version: '1.0.0' }));
    write(dir, '.rmanrc', JSON.stringify(rmanrc));
    write(dir, 'gateway/Cargo.toml', '[workspace]\nmembers = ["crates/*"]\n\n[workspace.package]\nversion = "1.0.0"\n');
    write(dir, 'gateway/crates/agent/Cargo.toml', '[package]\nname = "agent"\nversion.workspace = true\n');
    write(dir, 'gateway/Cargo.lock', 'version = 4\n\n[[package]]\nname = "agent"\nversion = "1.0.0"\n');
    git(dir, 'init');
    git(dir, 'config', 'user.email', 'test@example.com');
    git(dir, 'config', 'user.name', 'Test');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-m', 'init');
    git(dir, 'tag', 'v1.0.0');
    return dir;
  }

  it('finds the workspace through "packages" and claims it as a cargo package', async () => {
    const dir = fixture({ extends: ['rman:cargo'], packages: ['gateway'], group: true });
    const repo = await createRepository(dir);
    const gateway = repo.packages.find(p => p.dirname === path.join(dir, 'gateway'))!;
    expect(gateway.platform.name).toBe('cargo');
    expect(gateway.version).toBe('1.0.0');
    expect(repo.packages.map(p => p.platform.name).sort()).toEqual(['cargo', 'node']);
  });

  it('bumps it with the group and commits Cargo.toml and Cargo.lock in the release commit', async () => {
    const dir = fixture({
      extends: ['rman:cargo'],
      packages: ['gateway'],
      group: true,
      version: { cascade: 'group' },
    });
    write(dir, 'gateway/crates/agent/src/main.rs', 'fn main() {}\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-m', 'feat: the agent');

    const repo = await createRepository(dir);
    const plan = await planner().getPlan(repo);
    const gateway = plan.find(e => e.package.dirname === path.join(dir, 'gateway'))!;
    expect(gateway).toMatchObject({ status: 'bump', to: '1.1.0' });
    expect(plan.find(e => e.package.name === 'client')).toMatchObject({ status: 'bump', to: '1.1.0' });

    await service('version').applyPlan(plan);
    expect(fs.readFileSync(path.join(dir, 'gateway/Cargo.toml'), 'utf-8')).toContain('version = "1.1.0"');
    expect(fs.readFileSync(path.join(dir, 'gateway/Cargo.lock'), 'utf-8')).toContain('version = "1.1.0"');
    expect(git(dir, 'status', '--porcelain')).toBe('');
    expect(git(dir, 'show', '--name-only', '--format=', 'HEAD').split('\n')).toEqual(
      expect.arrayContaining(['gateway/Cargo.toml', 'gateway/Cargo.lock']),
    );
  });

  it('refuses a listed directory no technology recognizes', async () => {
    const dir = fixture({ packages: ['gateway'], group: true });
    await expect(createRepository(dir)).rejects.toThrow(
      /"packages" lists "gateway".*no technology this repository has recognizes it/,
    );
  });

  it('refuses a "packages" value that is not a glob', async () => {
    const dir = fixture({ extends: ['rman:cargo'], packages: [3] });
    await expect(createRepository(dir)).rejects.toThrow(/"packages" takes a glob or a list of them/);
  });
});
