import fs from 'node:fs';
import path from 'node:path';
import fastGlob from 'fast-glob';
import { Package } from '../core/classes/package.js';
import { Repository } from '../core/classes/repository.js';
import { Service } from '../core/classes/service.js';
import { dirtyReason, GitHelper } from '../utils/git.js';
import { isCalendarVersion, releaseTagPattern, repositoryReleaseTag } from '../utils/release-version.js';
import { ChangeHashService } from './change-hash.service.js';

/**
 * A service class - see `ListService` for the shape and `Service` for the three measured
 * consequences a namespace had. `repository` left the signature because the application carries it.
 */
export class GithubReleaseService extends Service {
  /** What `quoteMentions` wraps: an `@name` (optionally `/pkg` and `@version`) not preceded by a
   *  word character, a path separator or a backtick. A trailing `.` stays outside the quote. */
  protected readonly mentionPattern: RegExp =
    /(^|[^\w`/.@-])(@[A-Za-z0-9][\w.-]*?(?:\/[\w.-]*?[\w-])?(?:@[\w.+-]*?[\w+-])?)(\.*(?=[^\w/@.-]|$))/g;

  /**
   * Computes what `github-release` *would* do - **one** release per run.
   *
   * A GitHub Release is a property of the repository, not of a package: the tag covers the whole
   * source tree, so everything that shipped under it belongs in it. There is deliberately **no
   * opt-in**: it isn't a place a package ships to (that's `publish.target`, which is about
   * registries - npm, Docker Hub, GitHub Packages), it's the repository's own record that a
   * release happened, and a repository always wants that record. Re-running is harmless - an
   * existing release for the tag reads `'up-to-date'`.
   *
   * The release is identified by the repository's own version (the root's - see
   * `VersionService`'s `buildRootEntry`): its release tag when that version is a calendar one, and
   * otherwise the tag of the single shared version, which is the group's own tag - so a repo with
   * one version line gets no second name for the release it already has. Whether a release exists
   * for that tag decides `'up-to-date'` vs `'publish'`.
   *
   * Uncommitted changes anywhere make it `'error'` unless `options.ignoreDirty` downgrades it to
   * `'skip'`. An unresolvable `owner/repo`, or a lookup that fails for any reason other than "no
   * such release", is `'error'` too - a blocking misconfiguration rather than a silent "not
   * released yet" that only fails later.
   */
  async getPlan(
    options: GithubReleaseService.Options = {},
    deps: GithubReleaseService.Deps = {},
  ): Promise<GithubReleaseService.Entry[]> {
    const repository = this.repository;
    const root = repository.rootPackage;
    const git = new GitHelper({ cwd: repository.dirname });
    const base = { package: root, version: root.version };

    const repo =
      options.repository ?? root.config?.githubRelease?.repository ?? repoFromRemoteUrl(await git.remoteUrl());
    if (!repo) {
      return [
        {
          ...base,
          status: 'error',
          reason: 'cannot resolve "owner/repo" - set "githubRelease.repository" or an "origin" remote',
        },
      ];
    }

    const tag = repositoryReleaseTag(root, root.version);
    const dirtyFiles = await git.listDirtyFiles();
    if (dirtyFiles.length) {
      return [
        {
          ...base,
          tag,
          repository: repo,
          status: options.ignoreDirty ? 'skip' : 'error',
          reason: dirtyReason(dirtyFiles, repository.dirname),
        },
      ];
    }

    // The tag is `version`'s to create, so a missing one means either it never ran or this clone
    // simply doesn't have the tags. Both are refused rather than released: the notes are bounded by
    // the *previous* release tag, which can't be found without it either, so the release would
    // silently come out covering the entire history instead of what actually shipped.
    if (!(await git.tagExists(tag))) {
      return [
        {
          ...base,
          tag,
          repository: repo,
          status: 'error',
          reason: `release tag "${tag}" does not exist here - run "version" first, or fetch tags into this clone`,
        },
      ];
    }

    const releaseExists = deps.releaseExists ?? defaultReleaseExists;
    try {
      const exists = await releaseExists(repo, tag);
      return [
        {
          ...base,
          tag,
          repository: repo,
          status: exists ? 'up-to-date' : 'publish',
          reason: exists ? `${repo} already has a release for ${tag}` : 'never released',
        },
      ];
    } catch (e: any) {
      return [{ ...base, tag, repository: repo, status: 'error', reason: e.message }];
    }
  }

  /**
   * Creates the repository's GitHub Release, then uploads whatever `githubRelease.assets` globs
   * match, across every package. The body covers **every** package that shipped under this
   * release, since the tag covers all of their code either way.
   *
   * Each package's notes are bounded by the *previous repository release*, and headed with that
   * package's own version, so a repo whose packages sit on different version lines still reads
   * correctly. A package with nothing in that range simply contributes no section, which is also
   * how a package that didn't ship in this release is left out - no ancestry arithmetic needed.
   *
   * An existing release for the tag is updated rather than treated as a failure, so a re-run after
   * a partial failure converges.
   */
  async applyPlan(plan: GithubReleaseService.Entry[]): Promise<GithubReleaseService.Entry[]> {
    const repository = this.repository;
    const entry = plan.find(e => e.status === 'publish');
    if (!entry) return plan;

    try {
      const body = this.quoteMentions(await this.releaseNotes(entry.tag!));
      const release = await createOrUpdateRelease(entry.repository!, entry.tag!, {
        name: entry.tag!,
        body,
        draft: !!repository.rootPackage.config?.githubRelease?.draft,
        prerelease: resolvePrerelease(repository.rootPackage, entry.version),
      });
      await uploadAssets(repository, entry.repository!, release.id);
      return plan;
    } catch (e: any) {
      return plan.map(e2 => (e2 === entry ? { ...e2, status: 'error' as const, reason: e.message } : e2));
    }
  }

  /**
   * The release body for `releaseTag`: one changelog section per package that shipped since the
   * previous repository release, each package once - the root included.
   */
  /* Generated per package rather than in one call, because each carries its own version - under
   * independent versioning they differ, and a single shared label would misname all but one.
   *
   * The boundary is deliberately the previous *release*, not `changelog`'s own auto-detection: the
   * tag being released already exists by the time `publish` runs, so auto-detection would resolve to
   * it and correctly report nothing at all.
   *
   * **Each package once, and a single-package repository is why.** There `Repository.packages` is
   * `[rootPackage]`, so the list `[...getPackages(), root]` named the root twice and every release
   * body carried its entry twice. Reported from panates/postgrejs-kysely v1.2.4; valgen v7.0.14,
   * ts-gems v4.0.5 and lightning-pool v4.15.0 had the same doubled body, while the postgrejs
   * monorepo (root not in `packages`) was right. */
  protected async releaseNotes(releaseTag: string): Promise<string> {
    const repository = this.repository;
    const git = new GitHelper({ cwd: repository.dirname });
    const root = repository.rootPackage;
    const previous = (await git.describeTag(releaseTagGlob(root), `${releaseTag}^`)) ?? (await git.rootCommit());
    if (!previous) return '';

    const sections: string[] = [];
    for (const pkg of new Set([...repository.getPackages(), root])) {
      const entries = await repository.app.getService('changelog').getEntries({
        from: previous,
        fromRoot: true,
        includeSkipped: true,
        scope: pkg.name,
        version: pkg.version,
      });
      for (const entry of entries) sections.push(entry.content.trim());
    }
    return sections.join('\n\n');
  }

  /**
   * `text` with every `@name` outside code wrapped in backticks, so GitHub renders it as code and
   * notifies nobody: `@scope/pkg@1.2.3`, `@scope/pkg`, `@name`. Fenced blocks and inline code spans
   * are left alone, as is an `@` inside a word or a path (`a@b.com`, `github.com/@x`).
   */
  /* **A release body is the one place a bare `@` costs something.** GitHub turns `@name` in a release
   * body into a mention and notifies that user or organization; the same text committed in
   * `CHANGELOG.md` notifies nobody. The changelog heading is the package name
   * (`## @syncbridge/builtins@2.5.0 (2026-11-29)`, syncbridge-io/extensions
   * release-2026.11.29-1155), and commit subjects carry scoped names too (`bump @types/node`). An
   * opra PR once notified the unrelated user `sqb` this way. So the body is quoted here, on its way
   * to GitHub, rather than in the changelog: the file keeps reading as written. */
  protected quoteMentions(text: string): string {
    let fenced = false;
    return text
      .split('\n')
      .map(line => {
        if (/^\s*(```|~~~)/.test(line)) {
          fenced = !fenced;
          return line;
        }
        if (fenced) return line;
        // Odd-indexed parts are inline code spans (the backtick runs kept by the capture group).
        return line
          .split(/(`+[^`]*`+)/)
          .map((part, i) =>
            i % 2 ? part : part.replace(this.mentionPattern, (_m, lead, name, tail) => `${lead}\`${name}\`${tail}`),
          )
          .join('');
      })
      .join('\n');
  }
}

const GITHUB_API = 'https://api.github.com';
const GITHUB_UPLOADS = 'https://uploads.github.com';

/** The glob matching the tags `repositoryReleaseTag` produces - for stepping back to the previous one. */
function releaseTagGlob(root: Package): string {
  const pattern = isCalendarVersion(root.version) ? releaseTagPattern(root) : ChangeHashService.tagPattern(root);
  return pattern.replace('{name}', root.name);
}

function resolvePrerelease(root: Package, version: string): boolean {
  const configured = root.config?.githubRelease?.prerelease;
  // A calendar version's time part is a semver prerelease identifier by construction - it says
  // nothing about the release being a preview, so it must not be read as one.
  /** The root's own scheme decides what a preview looks like - `semver.prerelease` was that
   *  question with semver's answer baked in. */
  return configured ?? (!isCalendarVersion(version) && root.versionScheme.isPrerelease(version));
}

/** `owner/repo` out of either remote URL form git hands back - `git@github.com:owner/repo.git`
 *  (SSH) or `https://github.com/owner/repo.git` (HTTPS, credentials and all). `undefined` for
 *  anything that isn't recognizably a GitHub remote. */
function repoFromRemoteUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const match = /github\.com[:/]([^/]+)\/(.+?)(?:\.git)?\/?$/.exec(url.trim());
  return match ? `${match[1]}/${match[2]}` : undefined;
}

function githubToken(): string {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN (or GH_TOKEN) environment variable is required to publish to GitHub');
  return token;
}

function githubHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${githubToken()}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

/** `GET /repos/{owner}/{repo}/releases/tags/{tag}` - `false` only for a genuine 404 (no release
 *  for that tag yet). Anything else throws rather than reading as "not published": a bad token or
 *  a typo'd repository would otherwise silently plan a publish that only fails much later. */
async function defaultReleaseExists(repository: string, tag: string): Promise<boolean> {
  const res = await fetch(`${GITHUB_API}/repos/${repository}/releases/tags/${encodeURIComponent(tag)}`, {
    headers: githubHeaders(),
  });
  if (res.ok) return true;
  if (res.status === 404) return false;
  throw new Error(`GitHub release lookup for "${tag}" failed: ${res.status} ${res.statusText}`);
}

async function createOrUpdateRelease(
  repository: string,
  tag: string,
  fields: { name: string; body: string; draft: boolean; prerelease: boolean },
): Promise<{ id: number }> {
  const res = await fetch(`${GITHUB_API}/repos/${repository}/releases`, {
    method: 'POST',
    headers: { ...githubHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ tag_name: tag, ...fields }),
  });
  if (res.ok) return (await res.json()) as { id: number };

  // 422 is how the API reports "a release for this tag already exists" - converge onto it instead
  // of failing, so re-running after a partially failed release finishes the job.
  if (res.status !== 422) {
    throw new Error(`Unable to create GitHub release "${tag}": ${res.status} ${res.statusText}`);
  }
  const existing = await fetch(`${GITHUB_API}/repos/${repository}/releases/tags/${encodeURIComponent(tag)}`, {
    headers: githubHeaders(),
  });
  if (!existing.ok) {
    throw new Error(`Unable to create GitHub release "${tag}": ${res.status} ${res.statusText}`);
  }
  const release = (await existing.json()) as { id: number };
  const updated = await fetch(`${GITHUB_API}/repos/${repository}/releases/${release.id}`, {
    method: 'PATCH',
    headers: { ...githubHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  });
  if (!updated.ok) {
    throw new Error(`Unable to update GitHub release "${tag}": ${updated.status} ${updated.statusText}`);
  }
  return release;
}

/** Every `githubRelease.assets` glob across the repository, each resolved against its own
 *  package's directory - an app ships its artifacts from its own folder, but they all land on the
 *  one release the repository cut. */
async function uploadAssets(repository: Repository, repo: string, releaseId: number): Promise<void> {
  for (const pkg of [repository.rootPackage, ...repository.getPackages()]) {
    const patterns = pkg.config.githubRelease?.assets;
    if (!patterns?.length) continue;

    const files = await fastGlob(patterns, { cwd: pkg.dirname, absolute: true, onlyFiles: true });
    for (const file of files) {
      const name = path.basename(file);
      const res = await fetch(
        `${GITHUB_UPLOADS}/repos/${repo}/releases/${releaseId}/assets?name=${encodeURIComponent(name)}`,
        {
          method: 'POST',
          headers: { ...githubHeaders(), 'Content-Type': 'application/octet-stream' },
          body: fs.readFileSync(file),
        },
      );
      if (!res.ok) throw new Error(`Unable to upload asset "${name}": ${res.status} ${res.statusText}`);
    }
  }
}

export namespace GithubReleaseService {
  /** Injectable "does this release already exist" check - mainly for tests, so they don't depend
   *  on network access or a real GitHub token. Same shape as `DockerPublishService.Deps`' own
   *  `imageExists`. */
  export interface Deps {
    releaseExists?: (repository: string, tag: string) => Promise<boolean>;
  }

  export interface Options {
    /** Uncommitted local changes anywhere in the repository make the release `'skip'` instead of
     *  `'error'` - same as `version`/`publish`'s other targets. */
    ignoreDirty?: boolean;
    /** `owner/repo` override - otherwise the root's own `githubRelease.repository`, falling back
     *  to the `origin` remote's URL. */
    repository?: string;
  }

  /** The repository's release outcome - see `getPlan`. At most one of these: a GitHub Release
   *  belongs to the repository, not to a package. */
  export interface Entry {
    /** Always the repository root - a release covers the whole source tree, not one package. */
    package: Package;
    /** The repository's own release version (see `buildRootEntry`). */
    version: string;
    status: 'publish' | 'skip' | 'up-to-date' | 'error';
    /** The tag this release belongs to - the repository release tag on a calendar version, the
     *  single shared version's tag otherwise. */
    tag?: string;
    /** `owner/repo` this release lands in - unset only when it couldn't be resolved (an `'error'`). */
    repository?: string;
    reason?: string;
  }
}

declare module '../core/classes/service.js' {
  interface ServiceMap {
    githubRelease: GithubReleaseService;
  }
}
