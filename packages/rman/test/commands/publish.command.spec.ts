import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect } from 'expect';
import publishCommand from '../../src/commands/publish.command.js';
import { type PublishTarget, shipsTo } from '../../src/core/interfaces/publish-target.js';
import { filterPackages } from '../../src/utils/package-filter.js';
import { createRepository, runCli, service, useTarget, useTestEcosystem } from '../_fixture.js';

function mkTmp(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'rman-publish-cmd-test-'));
}

function writeJson(dir: string, rel: string, data: unknown) {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), JSON.stringify(data));
}

/** `console.log` and `console.error` together - `publish`'s own failure line goes to stderr, so a
 *  `--json` stdout stays one document, and these cases are about what was said, not where. */
async function captureLogs(fn: () => Promise<void>): Promise<string[]> {
  const original = { log: console.log, error: console.error };
  const lines: string[] = [];
  const capture = (...args: unknown[]) => {
    lines.push(args.map(a => (typeof a === 'string' ? a : String(a))).join(' '));
  };
  console.log = capture;
  console.error = capture;
  try {
    await fn();
  } finally {
    console.log = original.log;
    console.error = original.error;
  }
  return lines;
}

async function expectCliFailure(fn: () => Promise<void>): Promise<void> {
  await fn().then(
    () => {
      throw new Error('expected the command to fail, but it resolved');
    },
    () => undefined,
  );
}

/**
 * What the fake target was asked, so a spec can assert on the seam rather than on a registry.
 *
 * Module-scope and cleared per case, which is the same shape `registryCalls` has: the target object
 * itself is stateless (one instance is shared by every application the fixture builds), so the
 * recording has to live beside it.
 */
const calls: {
  target: string;
  method: 'getPlan' | 'applyPlan' | 'wait';
  packages: string[];
  options: PublishTarget.Options;
  args: Record<string, any>;
}[] = [];

/** What either fake target did, in order - the seam, rather than a registry, is what these assert. */
function callsTo(name: string) {
  return calls.filter(c => c.target === name);
}

/**
 * A publish target the core could never ship, contributed the way a plugin's is.
 *
 * `claims` is the field worth demonstrating: only the technology that read a manifest can say
 * whether a package with no explicit `publish.target` belongs to a given registry, so this one
 * answers for the fixture's own ecosystem (`'test'`).
 */
function fakeTarget(name: string, options: { claims: boolean }): PublishTarget {
  const target: PublishTarget = {
    name,
    describe: `The core specs' own "${name}" registry`,
    claims: options.claims ? pkg => pkg.provider === 'test' : undefined,
    options: {
      [`${name}Tag`]: {
        target: 'cli',
        cliName: `${name}-tag`,
        describe: `A flag only the "${name}" target knows about`,
        type: 'string',
      },
    },
    async getPlan(ctx) {
      /** Through `shipsTo`, exactly as `DockerPublishService` does: which packages are a target's
       *  own is one question with one implementation, or `publish` and `list --json` drift apart. */
      const packages = filterPackages(ctx.repository.getPackages(), ctx.options).filter(pkg => shipsTo(pkg, target));
      calls.push({
        target: name,
        method: 'getPlan',
        packages: packages.map(p => p.name),
        options: ctx.options,
        args: ctx.args,
      });
      return packages.map(pkg => ({
        package: pkg,
        version: pkg.version,
        status: 'publish' as const,
        detail: `${name}:${pkg.name}`,
        reason: 'never published',
      }));
    },
    async applyPlan(ctx, plan) {
      calls.push({
        target: name,
        method: 'applyPlan',
        packages: plan.map(e => e.package.name),
        options: ctx.options,
        args: ctx.args,
      });
      return plan;
    },
  };
  return target;
}

/** Claims the fixture's packages, so a package that declares nothing lands here. */
const fixtureTarget = fakeTarget('fixture', { claims: true });
/** Claims nothing, so a package reaches it only by naming it - which is what `docker` is, and what
 *  makes "declared beats claimed" testable without a real registry on either side. */
const optInTarget = fakeTarget('optin', { claims: false });

/** Plans every package it is shown, asking nothing about where each one ships - the shape the npm
 *  target had, which the command has to correct for. */
const carelessTarget: PublishTarget = {
  ...fakeTarget('careless', { claims: true }),
  async getPlan(ctx) {
    const packages = filterPackages(ctx.repository.getPackages(), ctx.options);
    calls.push({
      target: 'careless',
      method: 'getPlan',
      packages: packages.map(p => p.name),
      options: ctx.options,
      args: ctx.args,
    });
    return packages.map(pkg => ({
      package: pkg,
      version: pkg.version,
      status: 'publish' as const,
      detail: `careless:${pkg.name}`,
      reason: 'never published',
    }));
  },
};

/**
 * `publish` is the **core's** command, and every case here is about the seam that made that
 * possible rather than about any one registry.
 *
 * It was `rman-node`'s until publish targets became contributions, which had the ownership
 * backwards: the plan/confirm/apply shape, the dependency order, `--dry-run` and the JSON a CI gate
 * reads are all facts about a repository, while "is this version on the registry, and how do I push
 * it" is the only part an ecosystem owns. The measured consequence was that
 * `publish --target docker` - implemented in the core all along - could only be reached by
 * installing a Node plugin.
 *
 * So these specs never load `rman-node`. The npm half is exercised where it lives, in that
 * package's own tests.
 */
describe('commands/publish', () => {
  useTestEcosystem();
  useTarget(fixtureTarget);
  useTarget(optInTarget);
  beforeEach(() => {
    calls.length = 0;
  });

  const dirs: string[] = [];
  function tmp(): string {
    const d = mkTmp();
    dirs.push(d);
    return d;
  }
  after(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  /** A repository the fixture's technology claims, with one package below the root. */
  function fixtureRepo(publish?: unknown): string {
    const dir = tmp();
    writeJson(dir, 'package.json', { name: 'root', private: true, workspaces: ['packages/*'] });
    fs.writeFileSync(path.join(dir, '.rmanrc'), JSON.stringify(publish ? { '[*]': { publish } } : {}));
    writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '1.0.0' });
    return dir;
  }

  it('is a built-in now, so it exists in a repository that names no plugin at all', async () => {
    const dir = fixtureRepo();
    const lines = await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] }));
    expect(lines.some(l => l.includes('[fixture]') && l.includes('pkg-a'))).toBe(true);
  });

  /**
   * Asserted on the declaration rather than by driving `--help`: yargs' own help handler calls
   * `process.exit`, which in mocha's parallel mode takes the whole worker down with it (measured -
   * "Workerpool Worker terminated Unexpectedly", with the suite still reporting the old count).
   * `toYargsCommand` turns this block into the options, and the argv cases below prove that half.
   */
  it("offers every registered target's flags, the core's docker one included", async () => {
    const dir = fixtureRepo();
    const repository = await createRepository(dir);
    const meta = publishCommand(repository.app);
    const keys = Object.keys(meta.config ?? {});
    /** The core ships `docker` and `cloudflare`, so this flag is there with no plugin asked - which
     *  is the half of the move a Cargo repository actually feels. */
    expect(keys).toContain('dockerNamespace');
    /** And the contributed one beside it: the same mechanism, seen from the other side. */
    expect(keys).toContain('fixtureTag');
    /** `--target`'s choices can only come from the registry now - `'npm' | 'docker'` was written
     *  down by a core that could not know what a repository installed.
     *
     *  **No `npm` here, and that is this fixture opting out rather than the target being absent.**
     *  rman's own presets go under every real repository root (`DEFAULT_PRESETS`) and the `node`
     *  preset contributes it; `test/_fixture.ts` passes `presets: []` because the core brings its
     *  own ecosystem - see there for what happened when it did not. */
    expect(meta.config?.target?.choices).toEqual(['docker', 'cloudflare', 'spm', 'fixture', 'optin']);
  });

  /**
   * Two targets wanting the same flag is a real possibility (npm has a `--registry`, so would a
   * Cargo target), and every rule for picking a winner - registration order, last wins - produces a
   * flag that silently means the other target's thing.
   */
  it('refuses two targets that declare the same option name, instead of letting one win', async () => {
    const dir = fixtureRepo();
    const repository = await createRepository(dir);
    repository.app.publishTargets.add({
      ...fixtureTarget,
      name: 'second',
      options: { fixtureTag: { target: 'cli', describe: 'the same name', type: 'string' } },
    });
    expect(() => publishCommand(repository.app)).toThrow(/both declare an option named "fixtureTag"/);
  });

  describe('a contributed target', () => {
    it("reads its own flag off argv - the core never had to know the flag's name", async () => {
      const dir = fixtureRepo();
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run', '--fixture-tag', 'next'] }));
      expect(callsTo('fixture')[0]?.args.fixtureTag).toBe('next');
    });

    it('is handed the shared filters, so --scope reaches it without the target parsing anything', async () => {
      const dir = fixtureRepo();
      writeJson(dir, 'packages/b/package.json', { name: 'pkg-b', version: '1.0.0' });
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run', '--scope', 'pkg-a'] }));
      /** Off `ctx.options`, not `ctx.args`: the shared filters are read once by the command through
       *  `readPackageFilterOptions`, so a target never re-parses argv for something every target
       *  needs identically. */
      expect(callsTo('fixture')[0]?.options.scope).toEqual('pkg-a');
      expect(callsTo('fixture')[0]?.packages).toEqual(['pkg-a']);
    });

    it('applyPlan runs only once the plan is confirmed - --dry-run stops before it', async () => {
      const dir = fixtureRepo();
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] }));
      expect(callsTo('fixture').map(c => c.method)).toEqual(['getPlan']);

      calls.length = 0;
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
      expect(callsTo('fixture').map(c => c.method)).toEqual(['getPlan', 'applyPlan']);
    });

    it("prints the target's own detail beside a published package, not just the version", async () => {
      const dir = fixtureRepo();
      const lines = await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
      expect(lines.some(l => l.includes('published') && l.includes('fixture:pkg-a'))).toBe(true);
    });
  });

  describe('which packages ship where', () => {
    /**
     * `claims` replaces a hardcoded `['npm']` default in the core - the type half of which was
     * `PublishTarget = 'npm' | 'docker'`. Both are gone: a package that declares nothing is offered
     * to whichever target says it is its own, and a core that knows no ecosystem can say that.
     */
    it('a package declaring no target at all goes to every target that claims it', async () => {
      const dir = fixtureRepo();
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] }));
      expect(callsTo('fixture')[0]?.packages).toEqual(['pkg-a']);
      /** And to no target that does not claim it - which is what makes `docker` opt-in. */
      expect(callsTo('optin')[0]?.packages).toEqual([]);
    });

    it('a package declaring a target goes only there, and claims is not consulted at all', async () => {
      const dir = fixtureRepo({ target: ['optin'] });
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] }));
      expect(callsTo('optin')[0]?.packages).toEqual(['pkg-a']);
      /** `fixture` claims every `'test'` package, and is still passed over: an explicit
       *  `publish.target` is the whole answer, not one input to it. */
      expect(callsTo('fixture')[0]?.packages).toEqual([]);
    });

    /** The command drops it, whatever the target returned - the npm target never asked
     *  `shipsTo`, and planned a docker-only package for npm (panates/rman#40). */
    describe('a target that plans every package it is shown', () => {
      useTarget(carelessTarget);

      it('still leaves out a package declaring another target, and never publishes it there', async () => {
        const dir = fixtureRepo({ target: ['optin'] });
        const lines = await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
        expect(callsTo('careless')[0]?.packages).toEqual(['pkg-a']);
        expect(callsTo('careless').flatMap(c => (c.method === 'applyPlan' ? c.packages : []))).toEqual([]);
        expect(lines.some(l => l.includes('careless:pkg-a'))).toBe(false);
        expect(callsTo('optin').find(c => c.method === 'applyPlan')?.packages).toEqual(['pkg-a']);
      });
    });

    it('list --json reports the same answer publish would - never a guess at ["npm"]', async () => {
      const dir = fixtureRepo();
      await createRepository(dir);
      const items = await service('list').getPackages();
      expect(items.find(i => i.name === 'pkg-a')?.publishTargets).toEqual(['fixture']);
    });

    it('list --json follows an explicit publish.target too, not just what claims it', async () => {
      const dir = fixtureRepo({ target: ['optin'] });
      await createRepository(dir);
      const items = await service('list').getPackages();
      expect(items.find(i => i.name === 'pkg-a')?.publishTargets).toEqual(['optin']);
    });
  });

  /**
   * **`publish.<target>.files`: each target sees its own files, and none is left behind.** Two
   * targets copy different content to one path; each reads that path while it publishes. The
   * reason it is pinned: a file one target needs, left in place, ships with the next target.
   */
  describe('publish.<target>.files', () => {
    /** What `dist/config.json` held while this target was publishing - `absent` when nothing. */
    const seen: Record<string, string> = {};
    function peekTarget(name: string): PublishTarget {
      return {
        name,
        describe: `peeks at the package while "${name}" publishes`,
        async getPlan(ctx) {
          return ctx.repository.getPackages().map(pkg => ({
            package: pkg,
            version: pkg.version,
            status: 'publish' as const,
          }));
        },
        async applyPlan(_ctx, plan) {
          for (const entry of plan) {
            const file = path.join(entry.package.dirname, 'dist/config.json');
            seen[name] = fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : 'absent';
          }
          return plan;
        },
      };
    }
    useTarget(peekTarget('first'));
    useTarget(peekTarget('second'));
    beforeEach(() => {
      for (const k of Object.keys(seen)) delete seen[k];
    });

    function filesRepo(secondSource = 'deploy/second.json'): string {
      const dir = fixtureRepo({
        target: ['first', 'second'],
        first: { files: { 'dist/config.json': 'deploy/first.json' } },
        second: { files: { 'dist/config.json': secondSource } },
      });
      writeJson(dir, 'packages/a/deploy/first.json', { platform: 'first' });
      writeJson(dir, 'packages/a/deploy/second.json', { platform: 'second' });
      return dir;
    }

    it("copies each target's own file in while it publishes, and leaves nothing behind", async () => {
      const dir = filesRepo();
      await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
      expect(JSON.parse(seen.first!)).toEqual({ platform: 'first' });
      expect(JSON.parse(seen.second!)).toEqual({ platform: 'second' });
      expect(fs.existsSync(path.join(dir, 'packages/a/dist'))).toBe(false);
    });

    it('--dry-run says what it would copy, and copies nothing', async () => {
      const dir = filesRepo();
      const lines = await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] }));
      expect(lines.some(l => l.includes('pkg-a: dist/config.json <- deploy/first.json'))).toBe(true);
      expect(fs.existsSync(path.join(dir, 'packages/a/dist'))).toBe(false);
    });

    it('fails the plan on a source that does not exist, before anything is published', async () => {
      const dir = filesRepo('deploy/missing.json');
      const lines = await captureLogs(() => expectCliFailure(() => runCli({ cwd: dir, argv: ['publish', '--yes'] })));
      expect(lines.join('\n')).toMatch(
        /publish\.second\.files\["dist\/config\.json"\]: deploy\/missing\.json does not exist/,
      );
      expect(seen).toEqual({});
    });
  });

  describe('a target nothing implements', () => {
    /**
     * This used to be impossible to write: `publish.target` was typed `'npm' | 'docker'` and
     * `--target` carried the same two as `choices`. With targets contributed, the core cannot
     * enumerate them ahead of time, so the check moved to where the facts are - and staying silent
     * would mean a package publishing nowhere at all.
     */
    it('.rmanrc naming an unregistered target fails, naming the ones this repository has', async () => {
      const dir = fixtureRepo({ target: ['cargo'] });
      const lines = await captureLogs(() =>
        expectCliFailure(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] })),
      );
      const text = lines.join('\n');
      expect(text).toContain('cargo');
      expect(text).toContain('docker, cloudflare, spm, fixture, optin');
    });

    it('--target naming one fails the same way', async () => {
      const dir = fixtureRepo();
      const lines = await captureLogs(() =>
        expectCliFailure(() => runCli({ cwd: dir, argv: ['publish', '--target', 'cargo'] })),
      );
      expect(lines.join('\n')).toContain('cargo');
    });

    it('an explicitly requested target that matches no package is an error, not an empty run', async () => {
      const dir = fixtureRepo();
      const lines = await captureLogs(() =>
        expectCliFailure(() => runCli({ cwd: dir, argv: ['publish', '--target', 'docker'] })),
      );
      expect(lines.some(l => l.includes('no package ships there'))).toBe(true);
    });
  });
});

/**
 * **What a release reads at the end of a long log**, and the order targets run in. Both measured on
 * `panates/syncbridge`: the `docker` target ran before `npm`, so the image's `npm install` asked for
 * a version not published yet; and the only line saying anything had failed was `"publish" failed`,
 * landing among the `published` lines with no package named.
 */
describe('commands/publish: order, recap and the job summary', () => {
  useTestEcosystem();
  /** Registered first and marked last - so the order the specs see is the flag's, not registration's. */
  const image: PublishTarget = { ...fakeTarget('image', { claims: true }), publishesLast: true };
  /** Records each wait in the same list as the other calls, so the order across the two is visible;
   *  `missing` is what it reports as still unserved. */
  let missing: string[] = [];
  const registryTarget: PublishTarget = {
    ...fakeTarget('reg', { claims: true }),
    async waitUntilAvailable(ctx, published) {
      calls.push({
        target: 'reg',
        method: 'wait',
        packages: published.map(e => e.package.name),
        options: ctx.options,
        args: ctx.args,
      });
      return published.filter(e => missing.includes(e.package.name));
    },
  };
  /** Reports a failure for every package it was asked to publish, with a reason of two lines. */
  const broken: PublishTarget = {
    ...fakeTarget('broken', { claims: false }),
    async applyPlan(_ctx, plan) {
      return plan.map(e => ({
        ...e,
        status: 'error' as const,
        reason: 'docker build exited with code 1:\n    npm error notarget',
      }));
    },
  };
  /** Reports what it pushed by content, the way docker's target does with buildx's digest. */
  const addressed: PublishTarget = {
    ...fakeTarget('addressed', { claims: false }),
    async applyPlan(_ctx, plan) {
      return plan.map(e => ({ ...e, artifact: { ref: `org/${e.package.name}`, digest: 'sha256:abc' } }));
    },
  };
  useTarget(image);
  useTarget(registryTarget);
  useTarget(broken);
  useTarget(addressed);
  beforeEach(() => {
    calls.length = 0;
    missing = [];
  });

  const dirs: string[] = [];
  after(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  function repo(publish?: unknown): string {
    const dir = mkTmp();
    dirs.push(dir);
    writeJson(dir, 'package.json', { name: 'root', private: true, workspaces: ['packages/*'] });
    fs.writeFileSync(path.join(dir, '.rmanrc'), JSON.stringify(publish ? { '[*]': { publish } } : {}));
    writeJson(dir, 'packages/a/package.json', { name: 'pkg-a', version: '1.0.0' });
    return dir;
  }

  it('applies a target marked publishesLast after the others, whatever order they were registered in', async () => {
    const dir = repo();
    await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
    expect(calls.filter(c => c.method === 'applyPlan').map(c => c.target)).toEqual(['reg', 'image']);
  });

  /**
   * **And waits for the registry to serve what it just published** - a version is accepted before
   * it is served, and an image built in that window fails on `ETARGET`. Measured on
   * `panates/syncbridge`, where running `docker` after `npm` was not enough on its own.
   */
  it('waits for the earlier targets to serve what they published before a publishesLast target runs', async () => {
    const dir = repo();
    await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
    expect(calls.filter(c => c.method !== 'getPlan').map(c => `${c.method} ${c.target}`)).toEqual([
      'applyPlan reg',
      'wait reg',
      'applyPlan image',
    ]);
    expect(calls.find(c => c.method === 'wait')?.packages).toEqual(['pkg-a']);
  });

  it('names what is still not served when the wait gives up, and builds anyway', async () => {
    const dir = repo();
    missing = ['pkg-a'];
    const lines = await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
    expect(lines.join('\n')).toMatch(/\[reg\] still does not serve pkg-a@1\.0\.0/);
    expect(calls.filter(c => c.method === 'applyPlan').map(c => c.target)).toEqual(['reg', 'image']);
  });

  it('does not wait when no publishesLast target has anything to do', async () => {
    const dir = repo({ target: ['reg'] });
    await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
    expect(calls.some(c => c.method === 'wait')).toBe(false);
  });

  it('ends with a recap naming every failure and its reason, and names them in the error line too', async () => {
    const dir = repo({ target: ['reg', 'broken'] });
    let error: Error | undefined;
    const lines = await captureLogs(() =>
      runCli({ cwd: dir, argv: ['publish', '--yes'] }).catch((e: Error) => {
        error = e;
      }),
    );
    const text = lines.join('\n');
    expect(text).toMatch(/publish.*1 published.*1 failed/);
    expect(text).toContain('npm error notarget');
    expect(error?.message).toContain('"publish" failed for [broken] pkg-a');
  });

  /** stdout alone - the document a pipeline parses - with everything else on stderr discarded. */
  async function stdoutOf(fn: () => Promise<void>): Promise<string> {
    const original = { log: console.log, error: console.error };
    const out: string[] = [];
    console.log = (...args: unknown[]) => void out.push(args.map(String).join(' '));
    console.error = () => undefined;
    try {
      await fn();
    } finally {
      Object.assign(console, original);
    }
    return out.join('\n');
  }

  /**
   * **Under `--yes`, `--json` is what happened, printed once it has**, so a release workflow reads the
   * digest of what this run pushed from the run itself. Asked for by `syncbridge-io/syncbridge`,
   * whose production deploy pins `<image>@sha256:...`.
   */
  it('prints one document after publishing - "published" rows, with the artifact a target reports', async () => {
    const dir = repo({ target: ['reg', 'addressed'] });
    const doc = JSON.parse(await stdoutOf(() => runCli({ cwd: dir, argv: ['publish', '--yes', '--json'] })));
    expect(doc).toEqual([
      expect.objectContaining({ name: 'pkg-a', target: 'reg', status: 'published', version: '1.0.0' }),
      expect.objectContaining({
        name: 'pkg-a',
        target: 'addressed',
        status: 'published',
        artifact: { ref: 'org/pkg-a', digest: 'sha256:abc' },
      }),
    ]);
    expect(doc[0].artifact).toBeUndefined();
  });

  /** A failed publish still leaves the document - the one thing a pipeline needs to say which. */
  it('prints the document before failing, with the failed row as "error"', async () => {
    const dir = repo({ target: ['reg', 'broken'] });
    let failed = false;
    const text = await stdoutOf(() =>
      runCli({ cwd: dir, argv: ['publish', '--yes', '--json'] }).catch(() => {
        failed = true;
      }),
    );
    expect(failed).toBe(true);
    expect(JSON.parse(text).map((e: any) => `${e.target} ${e.status}`)).toEqual(['reg published', 'broken error']);
  });

  /** The control: `--dry-run --json` is still the plan, exactly as a release gate reads it. */
  it('keeps --dry-run --json the plan - "publish", and nothing applied', async () => {
    const dir = repo({ target: ['addressed'] });
    const doc = JSON.parse(await stdoutOf(() => runCli({ cwd: dir, argv: ['publish', '--dry-run', '--json'] })));
    expect(doc).toEqual([expect.objectContaining({ target: 'addressed', status: 'publish' })]);
    expect(doc[0].artifact).toBeUndefined();
    expect(calls.some(c => c.method === 'applyPlan')).toBe(false);
  });

  /** Steps that append one line each to a log the case reads back - what ran, and in what order. */
  function hookRepo(publish: Record<string, unknown>): { dir: string; log: () => string[] } {
    const dir = repo(publish);
    const file = path.join(dir, 'hooks.log');
    return { dir, log: () => (fs.existsSync(file) ? fs.readFileSync(file, 'utf-8').trim().split('\n') : []) };
  }
  const say = (dir: string, word: string) => `echo ${word} >> ${JSON.stringify(path.join(dir, 'hooks.log'))}`;

  /**
   * **Global hooks around the package, and each target's around its own publish** - the user's
   * shape: `publish.before` ahead of every target, `publish.<target>.before` / `.after` around that
   * target, `publish.after` once all of them published it.
   */
  it("runs publish.before, each target's before/after around it, then publish.after", async () => {
    const probe = hookRepo({});
    const dir = probe.dir;
    fs.writeFileSync(
      path.join(dir, '.rmanrc'),
      JSON.stringify({
        '[*]': {
          publish: {
            target: ['reg', 'image'],
            before: say(dir, 'before'),
            after: say(dir, 'after'),
            reg: { before: say(dir, 'reg-before-$RMAN_PUBLISH_TARGET'), after: say(dir, 'reg-after') },
            image: { before: say(dir, 'image-before'), after: say(dir, 'image-after') },
          },
        },
      }),
    );
    await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
    expect(probe.log()).toEqual(['before', 'reg-before-reg', 'reg-after', 'image-before', 'image-after', 'after']);
    expect(calls.filter(c => c.method === 'applyPlan').map(c => c.target)).toEqual(['reg', 'image']);
  });

  /**
   * **A function inside a step object is a step here too**, as it is under `run` and `version`:
   * `{ command: fn }` at `publish.before` or `publish.<target>.after` is called by `publish` with a
   * step context, never while the config loads. Without `STEP_PATHS` entries for these paths it
   * was taken for a value function and called with the config scope on every command - and a
   * function `if` collapsed to the boolean it returned, which reads as "no condition".
   */
  it('runs a function under a step object\'s "command" at publish time, not while the config loads', async () => {
    const probe = hookRepo({});
    const dir = probe.dir;
    fs.rmSync(path.join(dir, '.rmanrc'));
    const log = JSON.stringify(path.join(dir, 'hooks.log'));
    const step = (word: string) =>
      `{ command: ctx => require('fs').appendFileSync(${log}, '${word} ' + (ctx.pkg ? ctx.pkg.name : 'NO-PKG') + '\\n') }`;
    fs.writeFileSync(
      path.join(dir, '.rmanrc.cjs'),
      `module.exports = { '[*]': { publish: { target: ['reg'], before: [${step('before')}], reg: { after: [${step('reg-after')}, { if: () => false, ...${step('SKIPPED')} }] } } } };\n`,
    );
    await captureLogs(() => runCli({ cwd: dir, argv: ['list'] }));
    expect(probe.log()).toEqual([]);
    await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--yes'] }));
    expect(probe.log()).toEqual(['before pkg-a', 'reg-after pkg-a']);
  });

  /** A failing `before` fails the package and publishes nothing of it - the reason is the step's. */
  it("fails the package when publish.before fails, and runs neither the targets' hooks nor publish.after", async () => {
    const probe = hookRepo({});
    const dir = probe.dir;
    fs.writeFileSync(
      path.join(dir, '.rmanrc'),
      JSON.stringify({
        '[*]': {
          publish: {
            target: ['reg'],
            before: 'echo verification failed && exit 1',
            after: say(dir, 'after'),
            reg: { before: say(dir, 'reg-before') },
          },
        },
      }),
    );
    let failed = false;
    const text = await stdoutOf(() =>
      runCli({ cwd: dir, argv: ['publish', '--yes', '--json'] }).catch(() => {
        failed = true;
      }),
    );
    expect(failed).toBe(true);
    expect(probe.log()).toEqual([]);
    const doc = JSON.parse(text);
    expect(doc[0]).toMatchObject({ target: 'reg', status: 'error' });
    expect(doc[0].reason).toContain('verification failed');
    expect(doc[0].reason).toContain('publish.before');
  });

  it('runs no hook under --dry-run', async () => {
    const probe = hookRepo({});
    const dir = probe.dir;
    fs.writeFileSync(
      path.join(dir, '.rmanrc'),
      JSON.stringify({
        '[*]': { publish: { target: ['reg'], before: say(dir, 'before'), reg: { before: say(dir, 'x') } } },
      }),
    );
    await captureLogs(() => runCli({ cwd: dir, argv: ['publish', '--dry-run'] }));
    expect(probe.log()).toEqual([]);
  });

  it('writes the outcome to the GitHub job summary when there is one', async () => {
    const dir = repo({ target: ['reg', 'broken'] });
    const summary = path.join(dir, 'summary.md');
    const previous = process.env.GITHUB_STEP_SUMMARY;
    process.env.GITHUB_STEP_SUMMARY = summary;
    try {
      await captureLogs(() => expectCliFailure(() => runCli({ cwd: dir, argv: ['publish', '--yes'] })));
    } finally {
      if (previous === undefined) delete process.env.GITHUB_STEP_SUMMARY;
      else process.env.GITHUB_STEP_SUMMARY = previous;
    }
    const written = fs.readFileSync(summary, 'utf-8');
    expect(written).toContain('### rman publish - 1 published, 1 failed');
    expect(written).toContain('| ✅ published | reg | `pkg-a` | 1.0.0 |');
    expect(written).toContain('| ❌ failed | broken | `pkg-a` | 1.0.0 | docker build exited with code 1:<br>');
  });
});
