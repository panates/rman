import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { RmanApplication } from '../../../core/application.js';
import type { Package } from '../../../core/classes/package.js';
import type { Repository } from '../../../core/classes/repository.js';
import { Service } from '../../../core/classes/service.js';
import { type PublishTarget, targetsOf } from '../../../core/interfaces/publish-target.js';
import { filesOwnedBy } from '../../../utils/bundled-packages.js';
import { exec } from '../../../utils/exec.js';
import { dirtyReason, GitHelper } from '../../../utils/git.js';
import { filterPackages, type PackageFilterOptions } from '../../../utils/package-filter.js';
import { isCalendarVersion } from '../../../utils/release-version.js';

/**
 * The name this target answers to in `publish.target` and `--target`.
 *
 * Declared beside the implementation rather than in `publish-target.ts`: the seam is general and
 * must not know any one target's name, and the adapter in `builtins/publish-targets/docker/docker.target.ts` reads it from
 * here, which keeps the dependency pointing one way.
 */
export const DOCKER_TARGET = 'docker';

/**
 * Plans and runs `publish --target docker` for the application's repository: `getPlan` says what
 * would be pushed, `applyPlan` builds and pushes it.
 *
 * Reach it with `app.getService('dockerPublish')`.
 *
 * @example
 * ```ts
 * const docker = app.getService('dockerPublish');
 * const plan = await docker.getPlan({ ignoreDirty: true });
 * const result = await docker.applyPlan(plan);
 * ```
 */
/* A service class - see `ListService` for the shape and `Service` for the three measured
 * consequences a namespace had. `repository` left the signature because the application carries it. */
export class DockerPublishService extends Service {
  /** The Docker Hub API token of the running `applyPlan`, asked for once and shared by its
   *  packages. */
  private _hubToken?: Promise<string>;

  /**
   * Computes what `publish --target docker` *would* do. Unlike the npm side (opt-out via
   * `"private"`), the docker target is opt-in: only packages whose own (cascaded)
   * `.rmanrc "publish.target"` includes `"docker"` are candidates at all - everything else is left
   * out of the plan entirely, not shown as `'skip'`. A package with `.rmanrc "publish.skip"` is
   * left out the same way.
   *
   * A candidate missing the required `publish.docker.image` config is `'error'`. A candidate with
   * uncommitted local changes is `'error'` too, unless `options.ignoreDirty` downgrades it to
   * `'skip'` - same rule the npm side uses. Otherwise, whether `<image>:<version>` already exists on
   * the registry (via `docker manifest inspect`, queried concurrently) decides the rest:
   * `'up-to-date'` if so, `'publish'` if not.
   *
   * A bare `publish.docker.image` (no `/`) is prefixed with `options.namespace`, then with the
   * `DOCKERHUB_NAMESPACE` environment variable; with neither, the entry is `'error'`. A registry
   * check that fails for any reason reads as "not published". Each entry's `detail` lists every
   * tag it would push.
   *
   * A package's problem becomes an `'error'` entry; the method does not throw for it.
   *
   * @param deps - Test seams. Leave empty to ask the registry with `docker manifest inspect`.
   * @returns One entry per candidate package, in topological order.
   */
  /* Non-candidates are left out rather than shown as `'skip'` since most packages in a repo aren't
   * docker images. A missing `publish.docker.image` is `'error'` because it is a clear, blocking
   * misconfiguration (opted into the target, forgot the config) rather than a silent no-op. */
  async getPlan(
    options: DockerPublishService.Options = {},
    deps: DockerPublishService.Deps = {},
  ): Promise<DockerPublishService.Entry[]> {
    const repository = this.repository;
    const git = new GitHelper({ cwd: repository.dirname });
    /** Which packages are the docker target's is the one question `PublishTarget` answers for every
     *  target alike (`publish.target`, or `claims` when a package declares none) - asked through
     *  `targetsOf` rather than re-read here, so `publish` and `list --json` cannot disagree about
     *  where a package ships. */
    const packages = filterPackages(repository.getPackages({ toposort: true }), options).filter(
      pkg => targetsOf(this.app, pkg).some(t => t.name === DOCKER_TARGET) && !pkg.config.publish?.skip,
    );
    const dirtyFiles = await git.listDirtyFiles({ absolute: true });
    const isDirty = (pkg: Package) => filesOwnedBy(dirtyFiles, pkg).length > 0;
    const imageExists = deps.imageExists ?? defaultImageExists;

    const entries = new Map<string, DockerPublishService.Entry>();
    const toCheck: { pkg: Package; image: string }[] = [];
    for (const pkg of packages) {
      const docker = pkg.config.publish?.docker;
      if (!docker?.image) {
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          status: 'error',
          reason: '"docker" is a publish target but "publish.docker.image" is not configured',
        });
        continue;
      }
      let image: string;
      try {
        image = resolveImageRef(docker.image, options.namespace);
      } catch (e: any) {
        entries.set(pkg.name, { package: pkg, version: pkg.version, status: 'error', reason: e.message });
        continue;
      }
      if (isDirty(pkg)) {
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          image,
          detail: image,
          status: options.ignoreDirty ? 'skip' : 'error',
          reason: dirtyReason(filesOwnedBy(dirtyFiles, pkg), repository.dirname),
        });
        continue;
      }
      toCheck.push({ pkg, image });
    }

    /** What the plan prints beside a package is every tag it pushes, so `--dry-run` shows whether a
     *  prerelease would move `latest`. */
    const describe = (pkg: Package, image: string) => `${image}:${imageTags(pkg).join(', ')}`;

    await Promise.all(
      toCheck.map(async ({ pkg, image }) => {
        const exists = await imageExists(image, pkg.version);
        entries.set(pkg.name, {
          package: pkg,
          version: pkg.version,
          image,
          detail: describe(pkg, image),
          status: exists ? 'up-to-date' : 'publish',
          reason: exists ? `registry already has ${image}:${pkg.version}` : 'never published',
        });
      }),
    );

    return packages.map(pkg => entries.get(pkg.name)!);
  }

  /**
   * Publishes every `'publish'` entry in `plan`: one `docker login` and one `docker buildx create`
   * up front (each package's own build reuses them), then per package a single
   * `docker buildx build --push` using that package's `publish.docker` config (architectures, named
   * build-contexts, build-args, an optional `cwd` override). A package's `publish.docker.readme`
   * file (default `DOCKER_README.md`), if present, updates the DockerHub repo description
   * afterward. A package's own failure doesn't stop unrelated packages elsewhere in the plan.
   *
   * Defaults: `architectures` is `["linux/amd64"]` and `dockerfile` is `Dockerfile`. `dockerfile`,
   * `buildContexts`, a file in `secrets` and `readme` are relative to the package's directory; `cwd`
   * is relative to the repository root and defaults to the package's directory.
   *
   * A `buildArgs` value of exactly `"$NAME"` is replaced with `process.env.NAME`, or an empty string
   * when it is not set. A `secrets` value of `"$NAME"` reads the variable at build time and fails the
   * package when it is not set.
   *
   * An image on Docker Hub needs its repository there before the push. A missing one is created
   * first, private unless `publish.docker.private` is `false`; an existing one is left as it is. When
   * the repository can be neither found nor created, the package fails before anything is built.
   *
   * Each image is pushed as `<image>:<version>`, then `latest` for a release or the prerelease
   * identifier for a prerelease (none when the prerelease has no word, as in `2.0.0-1`), then every
   * `publish.docker.tags` entry. A calendar version counts as a release.
   *
   * Updating the description needs the same DockerHub credentials. If it fails, the entry stays
   * published and a warning goes to stderr.
   *
   * @param plan - The entries from {@link DockerPublishService.getPlan}. Only `publish` entries are built.
   * @returns The plan's entries in the same order. A pushed entry carries `artifact` with the image
   * and its digest when buildx reported one. A failed entry has status `'error'` and the reason.
   * @throws Error when there is a `'publish'` entry and `DOCKERHUB_USERNAME` or `DOCKERHUB_PASSWORD`
   * is not set, or when `docker login` fails. Nothing is built then.
   */
  async applyPlan(plan: DockerPublishService.Entry[]): Promise<DockerPublishService.Entry[]> {
    const repository = this.repository;
    const toPublish = plan.filter(e => e.status === 'publish');
    if (!toPublish.length) return plan;

    await dockerLogin(repository.app, repository.dirname);
    await exec('docker buildx create --use', {
      cwd: repository.dirname,
      app: repository.app,
      stdio: 'stderr',
      throwOnError: false,
    });

    this._hubToken = undefined;
    const result: DockerPublishService.Entry[] = [];
    for (const entry of plan) {
      if (entry.status !== 'publish') {
        result.push(entry);
        continue;
      }
      try {
        await this.ensureHubRepository(entry);
        const digest = await buildAndPush(repository, entry);
        /* The image is out once the push succeeds; a failed description update after it must not
         * read as an unpublished image. */
        await this.updateDescription(entry).catch((e: any) =>
          console.error(`[${entry.package.name}] Pushed, but the DockerHub description was not updated: ${e.message}`),
        );
        result.push(digest ? { ...entry, artifact: { ref: entry.image!, digest } } : entry);
      } catch (e: any) {
        result.push({ ...entry, status: 'error', reason: e.message });
      }
    }
    return result;
  }

  /**
   * Makes sure the Docker Hub repository of `entry.image` exists before the push: creates it when it
   * is missing, private unless the package's `publish.docker.private` is `false`. An existing
   * repository is not touched. Does nothing for an image on another registry.
   *
   * @throws Error when the repository can be neither read nor created.
   */
  /* **Fails closed.** Whatever stops this - a token without the scope to create a repository, a
   * network error, a Docker Hub outage - has to stop the push too, because the push would then
   * create the repository itself, and `docker push` creates it public. That is the leak this step
   * exists for: private products were published on Docker Hub that way.
   *
   * **The visibility of an existing repository is never changed.** Turning a public image private
   * breaks whoever pulls it, and that is not a decision a release should make.
   *
   * A 4xx from the create is read again before it fails the package: two jobs releasing the same
   * image at once both see a 404, and the second create loses to the first. */
  protected async ensureHubRepository(entry: DockerPublishService.Entry): Promise<void> {
    const repo = this.hubRepositoryOf(entry.image!);
    if (!repo) return;
    const isPrivate = entry.package.config.publish?.docker?.private !== false;
    const url = `${HUB_API}/namespaces/${repo.namespace}/repositories`;
    const headers = { Authorization: `Bearer ${await this.hubToken()}`, 'Content-Type': 'application/json' };
    const exists = async (): Promise<boolean> => {
      const res = await fetch(`${url}/${repo.name}`, { headers });
      if (res.ok) return true;
      if (res.status === 404) return false;
      throw new Error(`Docker Hub did not say whether ${entry.image} exists (${res.status}), so it was not pushed`);
    };
    if (await exists()) return;
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        namespace: repo.namespace,
        name: repo.name,
        registry: 'docker.io',
        is_private: isPrivate,
        description: entry.package.manifest.raw.description ?? '',
      }),
    });
    if (res.ok) {
      console.error(
        `[${entry.package.name}] Created the ${isPrivate ? 'private' : 'public'} repository ${entry.image}`,
      );
      return;
    }
    if (res.status < 500 && (await exists().catch(() => false))) return;
    throw new Error(
      `Could not create the Docker Hub repository ${entry.image} (${res.status}${await errorMessage(res)}), so it ` +
        'was not pushed - a push would create it public. The DOCKERHUB_PASSWORD token needs the scope to ' +
        'create repositories, or create the repository on Docker Hub first.',
    );
  }

  /**
   * The Docker Hub namespace and repository name of `image`, or `undefined` when the image is on
   * another registry (`ghcr.io/...`, `localhost:5000/...`).
   */
  /* Docker's own rule: the first segment names a registry when it has a `.` or a `:` or is
   * `localhost`; otherwise the image is on Docker Hub. */
  protected hubRepositoryOf(image: string): { namespace: string; name: string } | undefined {
    const parts = image.split('/');
    if (parts.length > 1 && (/[.:]/.test(parts[0]!) || parts[0] === 'localhost')) {
      if (parts[0] !== 'docker.io' && parts[0] !== 'index.docker.io') return;
      parts.shift();
    }
    if (parts.length < 2) return;
    return { namespace: parts[0]!, name: parts.slice(1).join('/') };
  }

  /** A Docker Hub API token for `DOCKERHUB_USERNAME` / `DOCKERHUB_PASSWORD`, asked for once per
   *  `applyPlan`. */
  protected hubToken(): Promise<string> {
    this._hubToken ??= (async () => {
      const res = await fetch(`${HUB_API}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: process.env.DOCKERHUB_USERNAME, secret: process.env.DOCKERHUB_PASSWORD }),
      });
      if (!res.ok) throw new Error(`Docker Hub API login failed (${res.status})`);
      const { access_token: token } = await res.json();
      if (typeof token !== 'string' || !token) throw new Error('Docker Hub API login returned no token');
      return token;
    })();
    /* A failed login is not kept: the next package asks again rather than inheriting the failure. */
    this._hubToken.catch(() => (this._hubToken = undefined));
    return this._hubToken;
  }

  /** Sets the Docker Hub repository's description from the package's `publish.docker.readme` file
   *  (default `DOCKER_README.md`), when the file exists and the image is on Docker Hub. */
  protected async updateDescription(entry: DockerPublishService.Entry): Promise<void> {
    const pkg = entry.package;
    const docker = pkg.config.publish!.docker!;
    const readmeFile = path.join(pkg.dirname, docker.readme || 'DOCKER_README.md');
    const repo = this.hubRepositoryOf(entry.image!);
    if (!repo || !fs.existsSync(readmeFile)) return;

    const username = process.env.DOCKERHUB_USERNAME;
    const password = process.env.DOCKERHUB_PASSWORD;
    const loginRes = await fetch('https://hub.docker.com/v2/users/login/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!loginRes.ok) throw new Error(`DockerHub login (for description update) failed: ${loginRes.status}`);
    const { token } = await loginRes.json();

    const readme = fs.readFileSync(readmeFile, 'utf-8');
    const res = await fetch(`https://hub.docker.com/v2/repositories/${repo.namespace}/${repo.name}/`, {
      method: 'PATCH',
      headers: { Authorization: `JWT ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: pkg.manifest.raw.description, full_description: readme }),
    });
    if (!res.ok) throw new Error(`DockerHub description update failed: ${res.status}`);
  }
}

const HUB_API = 'https://hub.docker.com/v2';

const execFileAsync = promisify(execFile);

/** `docker manifest inspect <image>:<tag>` - `false` for any failure (tag doesn't exist yet, no
 *  network, not logged in, ...). Not every target's shape any more: npm and spm make a failed
 *  lookup an `'error'` entry, and only cloudflare still reads one as "not published" - see
 *  docs/decisions/publish.md. */
async function defaultImageExists(image: string, tag: string): Promise<boolean> {
  try {
    await execFileAsync('docker', ['manifest', 'inspect', `${image}:${tag}`]);
    return true;
  } catch {
    return false;
  }
}

function resolveImageRef(image: string, namespaceOverride: string | undefined): string {
  if (image.includes('/')) return image;
  const namespace = namespaceOverride || process.env.DOCKERHUB_NAMESPACE;
  if (!namespace) {
    throw new Error(
      `"publish.docker.image" ("${image}") has no namespace and no --docker-namespace/DOCKERHUB_NAMESPACE is set`,
    );
  }
  return `${namespace}/${image}`;
}

/**
 * Every tag an image of `pkg` is pushed under: its version, its floating tag, then
 * `publish.docker.tags`, each once.
 *
 * The floating tag is `latest` for a release and the identifier for a prerelease - `2.0.0-beta.1`
 * goes to `beta`, and one with no word to name it (`2.0.0-1`) to none. A calendar version is a
 * release however its time is spelled.
 */
/* **Every image used to be pushed as `latest`**, a beta included, so a plain `docker pull` took
 * whatever was pushed last - the mistake npm's `distTagFor` exists to prevent, made on the other
 * registry. Same rule, same scheme questions. */
function imageTags(pkg: Package): string[] {
  const version = pkg.version;
  const preview = !isCalendarVersion(version) && pkg.versionScheme.isPrerelease(version);
  const floating = preview ? pkg.versionScheme.prereleaseId(version) : 'latest';
  const extra = (pkg.config.publish?.docker?.tags ?? []).filter((t): t is string => typeof t === 'string' && !!t);
  return [...new Set([version, ...(floating ? [floating] : []), ...extra])];
}

/** `--secret`'s value: `"$NAME"` reads the environment, anything else is a file in the package. */
function secretSpec(pkg: Package, id: string, value: string): string {
  const env = /^\$([A-Za-z_][A-Za-z0-9_]*)$/.exec(value);
  if (env) {
    if (process.env[env[1]!] === undefined) {
      throw new Error(`"publish.docker.secrets.${id}" reads ${env[1]}, which is not set`);
    }
    return `id=${id},env=${env[1]}`;
  }
  return `id=${id},src=${path.resolve(pkg.dirname, value)}`;
}

function asList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

/** A value of exactly `"$NAME"` expands to `process.env.NAME` (empty string if unset) - anything
 *  else (including a value with `$` only as part of a larger string) is passed through verbatim. */
function expandEnvValue(value: string): string {
  const match = /^\$([A-Za-z_][A-Za-z0-9_]*)$/.exec(value);
  return match ? (process.env[match[1]] ?? '') : value;
}

async function dockerLogin(app: RmanApplication, cwd: string): Promise<void> {
  const username = process.env.DOCKERHUB_USERNAME;
  const password = process.env.DOCKERHUB_PASSWORD;
  if (!username || !password) {
    throw new Error('DOCKERHUB_USERNAME/DOCKERHUB_PASSWORD environment variables are required to publish to Docker');
  }
  await exec(`echo "${password}" | docker login --username "${username}" --password-stdin`, {
    cwd,
    app,
    stdio: 'stderr',
  });
}

async function buildAndPush(repository: Repository, entry: DockerPublishService.Entry): Promise<string | undefined> {
  const pkg = entry.package;
  const docker = pkg.config.publish!.docker!;
  const architectures = docker.architectures?.length ? docker.architectures : ['linux/amd64'];
  const dockerfile = path.resolve(pkg.dirname, docker.dockerfile || 'Dockerfile');
  const cwd = docker.cwd ? path.resolve(repository.dirname, docker.cwd) : pkg.dirname;

  const args = ['buildx', 'build', '--platform', architectures.join(',')];
  for (const [name, dir] of Object.entries(docker.buildContexts ?? {})) {
    args.push('--build-context', `${name}="${path.resolve(pkg.dirname, dir)}"`);
  }
  for (const [name, value] of Object.entries(docker.buildArgs ?? {})) {
    args.push('--build-arg', `${name}="${expandEnvValue(value)}"`);
  }
  for (const [id, value] of Object.entries(docker.secrets ?? {}))
    args.push('--secret', `"${secretSpec(pkg, id, value)}"`);
  for (const [name, value] of Object.entries(docker.labels ?? {})) args.push('--label', `"${name}=${value}"`);
  if (docker.target) args.push('--target', `"${docker.target}"`);
  for (const from of asList(docker.cache?.from)) args.push('--cache-from', `"${from}"`);
  for (const to of asList(docker.cache?.to)) args.push('--cache-to', `"${to}"`);
  args.push('-f', `"${dockerfile}"`);
  for (const tag of imageTags(pkg)) args.push('-t', `"${entry.image}:${tag}"`);
  /** buildx writes what it pushed here - `containerimage.digest` is the pushed index's own, the
   *  address `docker buildx imagetools inspect` reports for the tag right after. */
  const metadataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rman-buildx-'));
  const metadataFile = path.join(metadataDir, 'metadata.json');
  args.push('--metadata-file', `"${metadataFile}"`);
  args.push('--push', '.');

  /** **Shown as it runs and kept**, so a failure can say why. It ran with `stdio: 'inherit'`, and the
   *  one thing left to report was the exit code - measured on `panates/syncbridge`, the line that
   *  explained the failure sat forty lines above the plan's recap and the recap said
   *  `Command failed (1)`. On stderr, so a `--json` stdout stays one document. */
  const lines: string[] = [];
  const result = await exec(`docker ${args.join(' ')}`, {
    cwd,
    app: repository.app,
    throwOnError: false,
    onLine: line => {
      lines.push(line);
      process.stderr.write(line + '\n');
    },
  });
  try {
    if (result.code) throw new Error(`docker build exited with code ${result.code}${failureLines(lines)}`);
    return readPushedDigest(metadataFile);
  } finally {
    fs.rmSync(metadataDir, { recursive: true, force: true });
  }
}

/** The digest buildx recorded for what it pushed, or `undefined` when its metadata says none. */
/* Unreadable metadata is not a failed publish - the image is on the registry either way - so it
 * reads as "no digest", which leaves the entry without an `artifact` rather than failing it. */
function readPushedDigest(file: string): string | undefined {
  try {
    const digest = JSON.parse(fs.readFileSync(file, 'utf-8'))['containerimage.digest'];
    return typeof digest === 'string' && /^sha256:[0-9a-f]{64}$/.test(digest) ? digest : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The lines of a failed build worth putting in a one-paragraph reason: those saying "error", with
 * BuildKit's `#42 31.01 ` step prefix removed, each once - BuildKit prints a failing step's output
 * twice, once as it runs and again in its summary - and without npm's pointer to its own log file.
 * At most four, as an indented block under the first line.
 */
function failureLines(lines: string[]): string {
  const seen = new Set<string>();
  for (const raw of lines) {
    const line = raw
      .replace(/^#\d+\s+[\d.]+\s+/, '')
      .replace(/^[\d.]+\s+/, '')
      .trim();
    if (!/\berror\b/i.test(line) || /complete log of this run/i.test(line)) continue;
    seen.add(line);
  }
  const picked = [...seen].slice(0, 4);
  return picked.length ? ':\n' + picked.map(l => `    ${l}`).join('\n') : '';
}

/** `: <message>` from a Docker Hub error body, or nothing when it has none. */
async function errorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json();
    return typeof body?.message === 'string' && body.message ? `: ${body.message}` : '';
  } catch {
    return '';
  }
}

/** Types used by {@link DockerPublishService}. */
export namespace DockerPublishService {
  /** Injectable "does this tag already exist" check - mainly for tests, so they don't depend on
   *  network access or a real Docker daemon. */
  export interface Deps {
    /** Answers whether `<image>:<tag>` exists on the registry. Absent means `docker manifest inspect`
     *  runs, and any failure reads as `false`. */
    imageExists?: (image: string, tag: string) => Promise<boolean>;
  }

  /** Options of {@link DockerPublishService.getPlan}. */
  export interface Options extends PackageFilterOptions {
    /** A package with uncommitted local changes is excluded (status `'skip'`) instead of aborting
     *  the whole plan (status `'error'`) - same as `version`/`publish --target npm`'s own option. */
    ignoreDirty?: boolean;
    /** Prefixed onto a bare (no `/`) `publish.docker.image` - falls back to the
     *  `DOCKERHUB_NAMESPACE` environment variable. */
    namespace?: string;
  }

  /** Options of an apply. The same as {@link DockerPublishService.Options}; `applyPlan` takes none today. */
  export type ApplyOptions = Options;

  /**
   * One package's outcome in a docker-publish plan - see `getPlan`. A `PublishTarget.Entry` with
   * one field of its own.
   */
  /* A `PublishTarget.Entry` with one field of its own, which is the shape that interface expects: a
   * target knows things about its own registry that no other target has a word for, and `detail` is
   * where it puts whatever the command should print beside the package. */
  export interface Entry extends PublishTarget.Entry {
    /** The fully-qualified `<namespace>/<image>` this entry publishes to - unset only when the
     *  package's own `publish.docker.image` config is missing entirely (an `'error'` entry). */
    image?: string;
  }
}

declare module '../../../core/classes/service.js' {
  interface ServiceMap {
    /** The {@link DockerPublishService}. */
    dockerPublish: DockerPublishService;
  }
}
