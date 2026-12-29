import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect } from 'expect';
import type { RmanApplication } from '../../src/core/application.js';
import type { Package } from '../../src/core/classes/package.js';
import { GithubReleaseService } from '../../src/services/github-release.service.js';
import { createApp, createRepository, planner, service, useTestEcosystem } from '../_fixture.js';

function mkTmp(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'rman-github-release-test-'));
}

describe('services/github-release', () => {
  useTestEcosystem();

  const dirs: string[] = [];
  function tmp(): string {
    const d = mkTmp();
    dirs.push(d);
    return d;
  }
  after(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  function writeJson(dir: string, rel: string, data: unknown) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), JSON.stringify(data));
  }

  function git(dir: string, ...args: string[]): string {
    return execFileSync('git', args, { cwd: dir, stdio: 'pipe' }).toString().trim();
  }

  function initGit(dir: string, remote = 'git@github.com:panates/example.git') {
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 't@t.com');
    git(dir, 'config', 'user.name', 't');
    if (remote) git(dir, 'remote', 'add', 'origin', remote);
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'init');
  }

  function releases(exists: boolean): GithubReleaseService.Deps {
    return { releaseExists: async () => exists };
  }

  /** A monorepo already tagged for its current version - the state `version` leaves behind and
   *  `github-release` expects. No opt-in of any kind: a release is always cut. */
  function fixture(
    options: { rootVersion?: string; rootRman?: unknown; remote?: string; tagged?: boolean } = {},
  ): string {
    const dir = tmp();
    const rootVersion = options.rootVersion ?? '1.2.0';
    writeJson(dir, 'package.json', {
      name: 'root',
      private: true,
      version: rootVersion,
      workspaces: ['packages/*'],
      rman: options.rootRman ?? {},
    });
    writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '1.2.0' });
    writeJson(dir, 'packages/b/package.json', { name: 'pkg-b', version: '1.2.0' });
    initGit(dir, options.remote ?? 'git@github.com:panates/example.git');
    if (options.tagged !== false) {
      git(dir, 'tag', rootVersion.startsWith('20') ? `release-${rootVersion}` : `v${rootVersion}`);
    }
    return dir;
  }

  describe('getPlan()', () => {
    it('needs no opt-in at all - a release records that the repository shipped', async () => {
      // Every other "should this ship?" question in rman is opt-in; this one deliberately isn't.
      // A release isn't somewhere a package ships to, so there is nothing to opt a package into.
      const dir = fixture({ rootRman: {} });
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan).toHaveLength(1);
      expect(plan[0]).toMatchObject({ status: 'publish', tag: 'v1.2.0' });
    });

    it('produces exactly one entry - a release belongs to the repository, not a package', async () => {
      const dir = fixture();
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan).toHaveLength(1);
      expect(plan[0]).toMatchObject({
        status: 'publish',
        tag: 'v1.2.0',
        repository: 'panates/example',
        reason: 'never released',
      });
      expect(plan[0].package.name).toBe('root');
    });

    it('a release already exists for that tag -> "up-to-date"', async () => {
      const dir = fixture();
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(true));
      expect(plan[0]).toMatchObject({ status: 'up-to-date' });
    });

    it('names the release after the repository release tag once the root is on a calendar version', async () => {
      // Several version lines mean no shared number, so the release needs a name of its own - and
      // one that can't be mistaken for a package tag (see releaseTagPattern).
      const dir = fixture({ rootVersion: '2026.9.15-1430' });
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan[0]).toMatchObject({ tag: 'release-2026.9.15-1430', version: '2026.9.15-1430' });
    });

    it('a "publish.skip" package changes nothing - the tag still covers its code', async () => {
      const dir = tmp();
      writeJson(dir, 'package.json', { name: 'root', private: true, version: '1.2.0', workspaces: ['packages/*'] });
      /** Marks the repository root: `Workspace.findRoot` looks for an `.rmanrc*` or a `.git`,
       *  since it runs before the plugins that would know what a package is. */
      fs.writeFileSync(path.join(dir, '.rmanrc'), '{}');
      writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '1.2.0' });
      writeJson(dir, 'packages/b/package.json', {
        name: 'pkg-b',
        version: '1.2.0',
        private: true,
        rman: { publish: { skip: true } },
      });
      initGit(dir);
      git(dir, 'tag', 'v1.2.0');

      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan).toHaveLength(1);
      expect(plan[0]).toMatchObject({ status: 'publish', tag: 'v1.2.0' });
    });

    it('root "githubRelease.repository" wins over whatever the origin remote says', async () => {
      const dir = fixture({
        rootRman: { githubRelease: { repository: 'panates/elsewhere' } },
      });
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan[0]).toMatchObject({ repository: 'panates/elsewhere' });
    });

    it('an https remote resolves to the same "owner/repo" an ssh one does', async () => {
      const dir = fixture({ remote: 'https://github.com/panates/example.git' });
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan[0]).toMatchObject({ repository: 'panates/example' });
    });

    it('no resolvable "owner/repo" at all is an error, not a silent skip', async () => {
      const dir = fixture({ remote: '' });
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan[0]).toMatchObject({ status: 'error' });
      expect(plan[0].reason).toMatch(/owner\/repo/);
    });

    it('a failing release lookup (bad token, typo\'d repo) is an error, never "never released"', async () => {
      const dir = fixture();
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan(
        {},
        {
          releaseExists: async () => {
            throw new Error('401 Unauthorized');
          },
        },
      );
      expect(plan[0]).toMatchObject({ status: 'error', reason: '401 Unauthorized' });
    });

    it('a release tag that does not exist here is an error, not a release off the whole history', async () => {
      // Either `version` never ran, or this clone has no tags. Releasing anyway would look fine and
      // silently produce notes covering everything ever, since the *previous* release tag needed to
      // bound them can't be found either.
      const dir = fixture({ tagged: false });
      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan[0]).toMatchObject({ status: 'error' });
      expect(plan[0].reason).toMatch(/does not exist here/);
    });

    /**
     * **`version` leaves the tag this looks for, whatever the members' tags are called.** The shape
     * of panates/peacox-ui: two packages in one named group, a `publish.skip` demo app, and a preset's
     * `group: false` around them. The app counts as a version line of its own for the tag pattern
     * (`{name}@*`) but not for the planner (one group, so a semver root) - and the root's `v*` tag
     * was then created by nobody, so the release that had just been published could not be cut.
     */
    it('finds the release tag "version" created for a group whose members are tagged by name', async () => {
      const dir = tmp();
      writeJson(dir, 'package.json', { name: 'root', private: true, version: '1.0.0', workspaces: ['packages/*'] });
      fs.writeFileSync(path.join(dir, '.rmanrc'), JSON.stringify({ group: false, version: { cascade: 'group' } }));
      writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '1.0.0', rman: { group: 'line' } });
      writeJson(dir, 'packages/b/package.json', { name: 'pkg-b', version: '1.0.0', rman: { group: 'line' } });
      writeJson(dir, 'packages/docs/package.json', {
        name: 'docs',
        version: '0.0.0',
        private: true,
        rman: { publish: { skip: true } },
      });
      initGit(dir);
      git(dir, 'tag', 'pkg-a@1.0.0');
      git(dir, 'tag', 'pkg-b@1.0.0');
      fs.writeFileSync(path.join(dir, 'packages/a/x.txt'), 'x');
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', 'feat: something new');

      const repo = await createRepository(dir);
      const result = await service('version').applyPlan(await planner().getPlan(repo));
      expect(result.tags.map(t => t.name)).toEqual(['pkg-a@1.1.0', 'pkg-b@1.1.0', 'v1.1.0']);
      expect(git(dir, 'tag', '--points-at', 'HEAD').split('\n')).toContain('v1.1.0');

      await createRepository(dir);
      const plan = await service('githubRelease').getPlan({}, releases(false));
      expect(plan[0]).toMatchObject({ status: 'publish', tag: 'v1.1.0', version: '1.1.0' });
    });

    it("adds no second tag when the group's own tag already names the release", async () => {
      const dir = fixture({ rootVersion: '1.2.0' });
      fs.writeFileSync(path.join(dir, 'packages/a/x.txt'), 'x');
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', 'fix: a bug');

      const repo = await createRepository(dir);
      const result = await service('version').applyPlan(await planner().getPlan(repo));
      expect(result.tags).toEqual([{ name: 'v1.2.1', created: true, group: 'default' }]);
    });

    it('uncommitted changes abort the plan, unless ignoreDirty downgrades it to a skip', async () => {
      const dir = fixture();
      fs.writeFileSync(path.join(dir, 'packages/a/dirty.txt'), 'uncommitted');
      await createRepository(dir);

      expect((await service('githubRelease').getPlan({}, releases(false)))[0]).toMatchObject({
        status: 'error',
        /** Named: the bare sentence left a CI log with nothing to go on. */
        reason: 'uncommitted local changes: packages/a/dirty.txt',
      });
      expect((await service('githubRelease').getPlan({ ignoreDirty: true }, releases(false)))[0]).toMatchObject({
        status: 'skip',
      });
    });
  });

  /**
   * **The release body names each package once.** A single-package repository's `packages` is
   * `[rootPackage]`, and the body was built from `[...getPackages(), root]` - so every release body
   * carried its changelog entry twice. Reported from panates/postgrejs-kysely v1.2.4.
   */
  describe('the release body', () => {
    /** `releaseNotes` is the step `applyPlan` writes the body from; reached here without GitHub. */
    class Notes extends GithubReleaseService {
      constructor(app: RmanApplication) {
        super(app);
      }
      read(tag: string): Promise<string> {
        return this.releaseNotes(tag);
      }
      quote(text: string): string {
        return this.quoteMentions(text);
      }
      fit(text: string): string {
        return this.fitBody(text);
      }
    }

    const headings = (body: string) => body.split('\n').filter(l => l.startsWith('## ')).length;

    async function released(dir: string, file = 'x.txt'): Promise<string> {
      fs.appendFileSync(path.join(dir, file), 'x');
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', 'fix: a bug');
      const repo = await createRepository(dir);
      await service('version').applyPlan(await planner().getPlan(repo));
      const after = await createRepository(dir);
      return new Notes(after.app).read(`v${after.rootPackage.version}`);
    }

    it('carries the entry once in a single-package repository', async () => {
      const dir = tmp();
      writeJson(dir, 'package.json', { name: 'app', version: '1.0.0' });
      initGit(dir);
      git(dir, 'tag', 'v1.0.0');
      const body = await released(dir);
      expect(body).toContain('a bug');
      expect(headings(body)).toBe(1);
    });

    it('carries one entry per package that shipped in a monorepo', async () => {
      const dir = fixture();
      const body = await released(dir, 'packages/a/x.txt');
      expect(body).toContain('a bug');
      expect(headings(body)).toBeGreaterThan(0);
      expect(new Set(body.split('\n\n## ')).size).toBe(body.split('\n\n## ').length);
    });

    /**
     * **No earlier repository release: each package from its own previous tag.** The fallback was
     * the first commit, so a repository's first `release-*` carried every package's whole history:
     * panates/rx-peacox-ui's came to 178,744 characters and GitHub refused it with 422. The package
     * tags sit on the version commit, one before the release tag, so the boundary is the tag before
     * the package's current one.
     */
    it('bounds each package by its own previous tag when the repository has no earlier release', async () => {
      const dir = fixture({ rootVersion: '2026.12.1-900', rootRman: { group: false }, tagged: false });
      const commit = (file: string, message: string) => {
        fs.appendFileSync(path.join(dir, file), 'x');
        git(dir, 'add', '-A');
        git(dir, 'commit', '-q', '-m', message);
      };
      git(dir, 'tag', 'pkg-a@1.0.0');
      git(dir, 'tag', 'pkg-b@1.0.0');
      commit('packages/a/x.txt', 'fix: ancient bug in a');
      git(dir, 'tag', 'pkg-a@1.1.0');
      commit('packages/a/x.txt', 'fix: recent bug in a');
      commit('packages/b/x.txt', 'fix: recent bug in b');
      git(dir, 'tag', 'pkg-a@1.2.0');
      git(dir, 'tag', 'pkg-b@1.2.0');
      commit('x.txt', 'chore: sync root version');
      git(dir, 'tag', 'release-2026.12.1-900');

      const repo = await createRepository(dir);
      const body = await new Notes(repo.app).read('release-2026.12.1-900');
      expect(body).toContain('recent bug in a');
      expect(body).toContain('recent bug in b');
      expect(body).not.toContain('ancient bug in a');
    });

    /**
     * **The root's own section.** Its entries were asked for by name, which selects no root in a
     * monorepo, so a commit owned by the root alone was in no section. panates/sqb v6.11.3 lost its
     * main fix that way: the commit touched 13 of 18 packages.
     */
    describe('the root section of a monorepo', () => {
      function commit(dir: string, files: string[], message: string) {
        for (const file of files) fs.appendFileSync(path.join(dir, file), 'x');
        git(dir, 'add', '-A');
        git(dir, 'commit', '-q', '-m', message);
      }

      async function notes(dir: string, tag: string): Promise<string> {
        const repo = await createRepository(dir);
        return new Notes(repo.app).read(tag);
      }

      it('carries a commit that touches only root files', async () => {
        const dir = fixture();
        commit(dir, ['x.txt'], 'fix: a root-only bug');
        commit(dir, ['packages/a/x.txt'], 'fix: a bug in a');
        git(dir, 'tag', 'v1.2.1');
        const body = await notes(dir, 'v1.2.1');
        expect(body.split('a root-only bug').length).toBe(2);
        expect(body.split('a bug in a').length).toBe(2);
        expect(headings(body)).toBe(2);
      });

      it('carries a commit that touches more than half of the packages, once', async () => {
        const dir = fixture();
        writeJson(dir, 'packages/c/package.json', { name: 'pkg-c', version: '1.2.0' });
        commit(dir, ['packages/a/x.txt', 'packages/b/x.txt', 'packages/c/x.txt'], 'fix: a broad bug');
        git(dir, 'tag', 'v1.2.1');
        const body = await notes(dir, 'v1.2.1');
        expect(body.split('a broad bug').length).toBe(2);
        expect(headings(body)).toBe(1);
      });

      /** rman v2.52.2's own body: its one commit touched `packages/rman` and `docs/`, and the body
       *  carried the same section twice. */
      it("leaves out a commit a package's section already carries", async () => {
        const dir = fixture();
        commit(dir, ['packages/a/x.txt', 'docs.txt'], 'fix: a bug in a, documented');
        git(dir, 'tag', 'v1.2.1');
        const body = await notes(dir, 'v1.2.1');
        expect(body.split('a bug in a, documented').length).toBe(2);
        expect(headings(body)).toBe(1);
      });

      it("keeps the root's own commits beside one a package's section carries", async () => {
        const dir = fixture();
        commit(dir, ['packages/a/x.txt', 'docs.txt'], 'fix: a bug in a, documented');
        commit(dir, ['x.txt'], 'fix: a root-only bug');
        git(dir, 'tag', 'v1.2.1');
        const body = await notes(dir, 'v1.2.1');
        expect(body.split('a bug in a, documented').length).toBe(2);
        expect(body.split('a root-only bug').length).toBe(2);
        expect(headings(body)).toBe(2);
      });

      it("keeps a commit whose type the package's own section ignores", async () => {
        const dir = fixture();
        writeJson(dir, 'packages/a/package.json', {
          name: 'pkg-a',
          version: '1.2.0',
          rman: { changelog: { ignoreTypes: ['chore'] } },
        });
        commit(dir, ['docs.txt'], 'chore: move the docs');
        git(dir, 'tag', 'v1.2.1');
        expect((await notes(dir, 'v1.2.1')).split('move the docs').length).toBe(2);
      });

      it("adds no section when no commit is the root's", async () => {
        const dir = fixture();
        commit(dir, ['packages/a/x.txt'], 'fix: a bug in a');
        git(dir, 'tag', 'v1.2.1');
        expect(headings(await notes(dir, 'v1.2.1'))).toBe(1);
      });

      it('does not carry the whole root history into a first repository release', async () => {
        const dir = fixture({ rootVersion: '2026.12.1-900', rootRman: { group: false }, tagged: false });
        commit(dir, ['x.txt'], 'fix: ancient root bug');
        git(dir, 'tag', 'pkg-a@1.1.0');
        git(dir, 'tag', 'pkg-b@1.1.0');
        commit(dir, ['x.txt'], 'fix: recent root bug');
        commit(dir, ['packages/a/x.txt'], 'fix: recent bug in a');
        git(dir, 'tag', 'pkg-a@1.2.0');
        commit(dir, ['x.txt'], 'chore: sync root version');
        git(dir, 'tag', 'release-2026.12.1-900');
        const body = await notes(dir, 'release-2026.12.1-900');
        expect(body).toContain('recent root bug');
        expect(body).not.toContain('ancient root bug');
      });
    });

    describe('a body over the limit', () => {
      class Small extends Notes {
        protected readonly bodyLimit = 200;
      }

      it('is cut at a line break, with a pointer to the changelogs', () => {
        const body = Array.from({ length: 40 }, (_, i) => `- change number ${i}`).join('\n');
        const fitted = new Small(createApp()).fit(body);
        expect(fitted.length).toBeLessThanOrEqual(200);
        expect(fitted).toContain('- change number 0');
        expect(fitted).not.toContain('- change number 39');
        expect(fitted).toMatch(/CHANGELOG\.md has the rest\._\n$/);
        expect(
          fitted
            .split('\n')
            .filter(l => l.startsWith('- '))
            .every(l => /^- change number \d+$/.test(l)),
        ).toBe(true);
      });

      it('leaves a body within the limit alone', () => {
        expect(new Small(createApp()).fit('- one\n- two')).toBe('- one\n- two');
      });
    });

    /**
     * **No `@name` reaches GitHub bare.** A bare `@scope` in a release body is a mention and
     * notifies that user or org. Reported from syncbridge-io/extensions release-2026.11.29-1155,
     * whose heading read `## @syncbridge/builtins@2.5.0 (2026-11-29)`.
     */
    it('wraps every @name outside code in backticks', () => {
      const notes = new Notes(createApp());
      const body = [
        '## @syncbridge/builtins@2.5.0 (2026-11-29)',
        '- bump @types/node and @sqb, then (@opra/common@1.0.0-beta.1).',
        '- mail a@b.com, see github.com/@x, keep `@done/already`',
        '```',
        'npm i @scope/pkg',
        '```',
      ].join('\n');
      expect(notes.quote(body)).toBe(
        [
          '## `@syncbridge/builtins@2.5.0` (2026-11-29)',
          '- bump `@types/node` and `@sqb`, then (`@opra/common@1.0.0-beta.1`).',
          '- mail a@b.com, see github.com/@x, keep `@done/already`',
          '```',
          'npm i @scope/pkg',
          '```',
        ].join('\n'),
      );
    });

    it('quotes a scoped name a commit subject carries into the body', async () => {
      const dir = tmp();
      writeJson(dir, 'package.json', { name: 'app', version: '1.0.0' });
      initGit(dir);
      git(dir, 'tag', 'v1.0.0');
      fs.appendFileSync(path.join(dir, 'x.txt'), 'x');
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', 'fix: work around @acme/lib');
      const repo = await createRepository(dir);
      await service('version').applyPlan(await planner().getPlan(repo));
      const after = await createRepository(dir);
      const notes = new Notes(after.app);
      const body = notes.quote(await notes.read(`v${after.rootPackage.version}`));
      expect(body).not.toMatch(/(^|[^`])@acme/m);
      expect(body).toContain('work around `@acme/lib`');
    });
  });

  /**
   * **One release per version group, on request** (`githubRelease.perGroup`). Asked for by
   * panates/postgrejs: its Rust gateway versions apart from the npm driver, and the driver's
   * releases must keep their `v*` names - with two groups the root would otherwise take a calendar
   * version and the repository one `release-*` release.
   */
  describe('per-group releases', () => {
    /** A driver group tagged `v*` and a `gateway` group tagged `gateway-v*`, both released once. */
    function twoLines(rootRman: Record<string, unknown> = { githubRelease: { perGroup: true, latest: 'default' } }) {
      const dir = tmp();
      writeJson(dir, 'package.json', {
        name: 'root',
        private: true,
        version: '3.0.0',
        workspaces: ['packages/*'],
        rman: { ...rootRman, '[*]': { changelog: { tagPattern: 'v*' } } },
      });
      writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '3.0.0' });
      writeJson(dir, 'packages/g/package.json', {
        name: 'gateway',
        version: '1.0.0',
        rman: { group: 'gateway', changelog: { tagPattern: 'gateway-v*' } },
      });
      initGit(dir);
      git(dir, 'tag', 'v3.0.0');
      git(dir, 'tag', 'gateway-v1.0.0');
      return dir;
    }

    function commit(dir: string, file: string, message: string) {
      fs.appendFileSync(path.join(dir, file), 'x');
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', message);
    }

    async function version(dir: string) {
      const repo = await createRepository(dir);
      const plan = await planner().getPlan(repo);
      return { plan, result: await service('version').applyPlan(plan) };
    }

    const rootOf = <E extends { group: string }>(plan: E[]): E | undefined => plan.find(e => e.group === 'root');

    it('keeps the root on the followed group and makes no repository release tag', async () => {
      const dir = twoLines();
      commit(dir, 'packages/a/x.txt', 'feat: driver feature');
      commit(dir, 'packages/g/x.txt', 'fix: gateway fix');
      const { plan, result } = await version(dir);
      expect(rootOf(plan)).toMatchObject({ status: 'bump', from: '3.0.0', to: '3.1.0' });
      expect(result.tags.map(t => t.name).sort()).toEqual(['gateway-v1.0.1', 'v3.1.0']);

      await createRepository(dir);
      const planned = await service('githubRelease').getPlan({}, { releaseExists: async () => false });
      expect(planned.map(e => [e.group, e.tag, e.latest, e.status])).toEqual([
        ['default', 'v3.1.0', true, 'publish'],
        ['gateway', 'gateway-v1.0.1', false, 'publish'],
      ]);
    });

    /** The root's own `v*` tag at the gateway's number would be `v1.0.1` - a driver tag name, and in
     *  panates/postgrejs an old driver release already holds `v1.0.1`. */
    it('tags no repository release when the root follows a group tagged under another name', async () => {
      const dir = twoLines({ githubRelease: { perGroup: true, latest: 'gateway' } });
      commit(dir, 'packages/a/x.txt', 'feat: driver feature');
      commit(dir, 'packages/g/x.txt', 'fix: gateway fix');
      const { plan, result } = await version(dir);
      expect(rootOf(plan)).toMatchObject({ status: 'bump', to: '1.0.1' });
      expect(result.tags.map(t => t.name).sort()).toEqual(['gateway-v1.0.1', 'v3.1.0']);
    });

    it('leaves the root alone when only another group moves', async () => {
      const dir = twoLines();
      commit(dir, 'packages/g/x.txt', 'fix: gateway fix');
      const { plan, result } = await version(dir);
      expect(rootOf(plan)).toMatchObject({ status: 'no-change', from: '3.0.0' });
      expect(result.tags.map(t => t.name)).toEqual(['gateway-v1.0.1']);
      expect(git(dir, 'status', '--porcelain')).toBe('');

      await createRepository(dir);
      const planned = await service('githubRelease').getPlan(
        {},
        { releaseExists: async (_repo, tag) => tag === 'v3.0.0' },
      );
      expect(planned.map(e => [e.tag, e.status])).toEqual([
        ['v3.0.0', 'up-to-date'],
        ['gateway-v1.0.1', 'publish'],
      ]);
    });

    it('refuses several groups with no "githubRelease.latest"', async () => {
      const dir = twoLines({ githubRelease: { perGroup: true } });
      commit(dir, 'packages/a/x.txt', 'fix: driver fix');
      const repo = await createRepository(dir);
      const root = rootOf(await planner().getPlan(repo));
      expect(root).toMatchObject({ status: 'error' });
      expect(root!.reason).toContain('needs "githubRelease.latest"');
      const planned = await service('githubRelease').getPlan({}, { releaseExists: async () => false });
      expect(planned).toMatchObject([{ status: 'error' }]);
    });

    it('refuses a "githubRelease.latest" naming no group', async () => {
      const dir = twoLines({ githubRelease: { perGroup: true, latest: 'driver' } });
      commit(dir, 'packages/a/x.txt', 'fix: driver fix');
      const repo = await createRepository(dir);
      const root = rootOf(await planner().getPlan(repo));
      expect(root!.reason).toContain('names "driver", which is no version group here (one of: default, gateway)');
    });

    it('refuses a repository already on calendar releases', async () => {
      const dir = twoLines();
      git(dir, 'tag', 'release-2026.12.1-900');
      commit(dir, 'packages/a/x.txt', 'fix: driver fix');
      const repo = await createRepository(dir);
      const root = rootOf(await planner().getPlan(repo));
      expect(root).toMatchObject({ status: 'error' });
      expect(root!.reason).toContain('cannot take a repository off calendar releases');
    });

    it('refuses a moving group whose members would be tagged under several names', async () => {
      const dir = tmp();
      writeJson(dir, 'package.json', {
        name: 'root',
        private: true,
        version: '1.0.0',
        workspaces: ['packages/*'],
        rman: { githubRelease: { perGroup: true, latest: 'line' } },
      });
      writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '1.0.0', rman: { group: 'line' } });
      writeJson(dir, 'packages/b/package.json', { name: 'pkg-b', version: '1.0.0', rman: { group: 'line' } });
      writeJson(dir, 'packages/c/package.json', { name: 'pkg-c', version: '1.0.0', rman: { group: 'other' } });
      initGit(dir);
      commit(dir, 'packages/a/x.txt', 'fix: a fix');
      const repo = await createRepository(dir);
      const root = rootOf(await planner().getPlan(repo));
      expect(root).toMatchObject({ status: 'error' });
      expect(root!.reason).toContain('tagged under several names (pkg-a@1.0.1, pkg-b@1.0.1)');
    });

    it("skips a group whose tag is not here yet, and refuses when no group's tag is", async () => {
      const dir = twoLines();
      git(dir, 'tag', '-d', 'gateway-v1.0.0');
      await createRepository(dir);
      const planned = await service('githubRelease').getPlan({}, { releaseExists: async () => false });
      expect(planned.map(e => [e.tag, e.status])).toEqual([
        ['v3.0.0', 'publish'],
        ['gateway-v1.0.0', 'skip'],
      ]);

      git(dir, 'tag', '-d', 'v3.0.0');
      await createRepository(dir);
      const none = await service('githubRelease').getPlan({}, { releaseExists: async () => false });
      expect(none).toMatchObject([{ status: 'error' }]);
      expect(none[0]!.reason).toContain("no group's release tag exists here");
    });

    it("bounds the root by the followed group's previous tag when the root has none of its own", async () => {
      class Notes extends GithubReleaseService {
        constructor(app: RmanApplication) {
          super(app);
        }
        read(tag: string, packages: readonly Package[]): Promise<string> {
          return this.groupReleaseNotes(tag, packages);
        }
      }
      const dir = twoLines({ githubRelease: { perGroup: true, latest: 'gateway' } });
      git(dir, 'tag', '-d', 'v3.0.0');
      commit(dir, 'x.txt', 'fix: ancient root bug');
      commit(dir, 'packages/g/x.txt', 'fix: ancient gateway bug');
      git(dir, 'tag', 'gateway-v1.0.1');
      commit(dir, 'x.txt', 'fix: recent root bug');
      commit(dir, 'packages/g/x.txt', 'fix: recent gateway bug');
      git(dir, 'tag', 'gateway-v1.0.2');
      const repo = await createRepository(dir);
      const gateway = repo.packages.find(p => p.name === 'gateway')!;
      const body = await new Notes(repo.app).read('gateway-v1.0.2', [gateway, repo.rootPackage]);
      expect(body).toContain('recent root bug');
      expect(body).toContain('recent gateway bug');
      expect(body).not.toContain('ancient');
    });

    it("creates each group's release from its own packages, and only the followed one as Latest", async () => {
      const sent: { tag: string; fields: GithubReleaseService.ReleaseFields; assets: string[] }[] = [];
      class Capture extends GithubReleaseService {
        constructor(app: RmanApplication) {
          super(app);
        }
        protected async createOrUpdateRelease(_repo: string, tag: string, fields: GithubReleaseService.ReleaseFields) {
          sent.push({ tag, fields, assets: [] });
          return { id: sent.length };
        }
        protected async uploadAssets(_repo: string, _id: number, packages: readonly Package[]) {
          sent[sent.length - 1]!.assets = packages.map(p => p.name);
        }
      }

      const dir = twoLines();
      commit(dir, 'packages/a/x.txt', 'feat: driver feature');
      commit(dir, 'x.txt', 'fix: a root-only bug');
      commit(dir, 'packages/g/x.txt', 'fix: gateway fix');
      fs.appendFileSync(path.join(dir, 'packages/g/x.txt'), 'x');
      commit(dir, 'x.txt', 'fix: a shared bug');
      await version(dir);
      const repo = await createRepository(dir);
      const capture = new Capture(repo.app);
      const applied = await capture.applyPlan(await capture.getPlan({}, { releaseExists: async () => false }));
      expect(applied.every(e => e.status === 'publish')).toBe(true);

      const [driver, gateway] = sent;
      expect(driver).toMatchObject({ tag: 'v3.1.0', assets: ['pkg-a', 'root'] });
      expect(driver!.fields.make_latest).toBeUndefined();
      expect(driver!.fields.body).toContain('driver feature');
      expect(driver!.fields.body).toContain('a root-only bug');
      expect(driver!.fields.body).not.toContain('gateway fix');
      expect(gateway).toMatchObject({ tag: 'gateway-v1.0.1', assets: ['gateway'] });
      expect(gateway!.fields.make_latest).toBe('false');
      expect(gateway!.fields.body).toContain('gateway fix');
      expect(gateway!.fields.body).not.toContain('driver feature');
      expect(gateway!.fields.body).not.toContain('a root-only bug');
      // Another group's section is in another release, so the followed one still carries its root part.
      expect(driver!.fields.body!.split('a shared bug').length).toBe(2);
      expect(gateway!.fields.body).toContain('a shared bug');
    });
  });
});
