import type { Package } from '../core/classes/package.js';
import type { Repository } from '../core/classes/repository.js';
import { ChangeHashService } from '../services/change-hash.service.js';
import { unversionedReason } from './bundled-packages.js';
import type { GitHelper } from './git.js';
import { groupKeyOf, groupNameOf } from './version-group.js';

/**
 * A calendar release version: `YYYY.M.D-HHmm`, every part **unpadded** (`2026.9.5-930`, not
 * `2026.09.05-0930`). The padding isn't a style choice - semver forbids leading zeroes in numeric
 * identifiers, so a padded month or time makes the version invalid, and a monorepo root's
 * `package.json` has to hold a valid one. Unpadded still orders correctly: the date parts compare
 * numerically as major/minor/patch, and the time compares numerically as a prerelease identifier
 * (`930` before `1430`).
 */
export const CALENDAR_VERSION_PATTERN = /^\d{4}\.\d{1,2}\.\d{1,2}-\d+$/;

/** `.rmanrc version.releaseTagPattern` (root-level) - the tag naming the repository's own release,
 *  as opposed to the per-package/group tags `changelog.tagPattern` names. Default `release-*`. */
/* Deliberately a **separate** pattern with a non-`v` default: `findLatestTag` resolves a repo-wide
 * package pattern with `git describe --match`, so a release tag that also matched `v*` would be
 * picked up as some package's own last release - corrupting both its changelog boundary and the
 * version its entry is headed with. */
export function releaseTagPattern(root: Package): string {
  const cfg = root.config?.version?.releaseTagPattern;
  return typeof cfg === 'string' && cfg ? cfg : DEFAULT_RELEASE_TAG_PATTERN;
}

/**
 * Whether `version` is a calendar release version (`2026.9.15-1430`), as rman writes it for a
 * repository with several version lines.
 *
 * A calendar version's time part is a semver prerelease identifier, so check this first before
 * asking whether a version is a prerelease.
 *
 * @param version - The version string, without a tag prefix.
 * @returns `true` when `version` matches `YYYY.M.D-HHmm` with unpadded parts.
 */
export function isCalendarVersion(version: string): boolean {
  return CALENDAR_VERSION_PATTERN.test(version);
}

/** `date` as a calendar release version - see `CALENDAR_VERSION_PATTERN` for why nothing is padded.
 *  The time becomes a single number (`14:30` → `1430`, `09:30` → `930`), which is both unpadded
 *  by construction and ordered the way the clock is. */
export function formatCalendarVersion(date: Date): string {
  const time = date.getHours() * 100 + date.getMinutes();
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}-${time}`;
}

/**
 * Whether this repository's releases are identified by a calendar version rather than a shared
 * semver one. Derived, never configured - a repo that picked "highest package version" would only
 * be picking a bug: with two version lines the highest can stay put while a lower one releases,
 * leaving the release with no identity of its own.
 *
 * `groupCount > 1` makes the first call: with several version lines there is no meaningful shared
 * number, so any semver-looking identity would claim something untrue. The other two make it
 * **sticky** - going back would *lower* the root version (`2026.9.15-1430` → `1.4.0` compares as a
 * decrease), so once a calendar release exists the repo stays on calendar even if its groups later
 * collapse back to one. The last-release-tag check is the authoritative one (tags record what was
 * actually released); the root's own current version covers the case where tags aren't available
 * at all, e.g. a shallow clone.
 */
export function usesCalendarVersion(options: {
  groupCount: number;
  rootVersion: string;
  lastReleaseVersion?: string;
}): boolean {
  if (options.lastReleaseVersion && isCalendarVersion(options.lastReleaseVersion)) return true;
  if (isCalendarVersion(options.rootVersion)) return true;
  return options.groupCount > 1;
}

/** The tag naming a given repository release - `releaseTagPattern` run forward, the way
 *  `expandTag` runs `changelog.tagPattern` forward for a package. */
export function expandReleaseTag(root: Package, version: string): string {
  return ChangeHashService.applyTagPattern(releaseTagPattern(root), root.name, version);
}

/**
 * The tag naming the repository's release at `version` (the root's): its release tag on a calendar
 * version, the root's own `changelog.tagPattern` tag (`v*` unless configured) otherwise. `version`
 * creates it and `github-release` looks it up, so both name it through this one function.
 */
/* **One function, because two copies drifted.** `github-release` expected `v<version>` for a semver
 * root while `version` created a root tag only on the calendar path, trusting the group's own tag to
 * be the same name. It is not whenever the members' tags are `{name}@*` - declared, or derived by
 * `versionLineCount` counting a package the planner leaves out (a `publish.skip` app). Reported from
 * panates/peacox-ui: one named group plus a private demo app, `version` tagged
 * `@panates-prv/peacox-ui@2.0.0-beta.0` and `github-release` refused for want of `v2.0.0-beta.0`. */
export function repositoryReleaseTag(root: Package, version: string): string {
  return isCalendarVersion(version) ? expandReleaseTag(root, version) : ChangeHashService.expandTag(root, version);
}

/** The version of the repository's most recent release, from its release tags (highest by version
 *  sort) - `undefined` for a repo that has never cut one, or whose tags aren't available (a shallow
 *  clone). The authoritative half of `usesCalendarVersion`'s stickiness check: tags record what was
 *  actually released, unlike a `package.json` that can drift. */
export async function findLastReleaseVersion(git: GitHelper, root: Package): Promise<string | undefined> {
  const glob = releaseTagPattern(root).replace('{name}', root.name);
  const tag = (await git.listTags(glob))[0];
  return tag ? ChangeHashService.extractVersion(tag, glob) : undefined;
}

/**
 * Whether the repository cuts one GitHub Release per version group -
 * `.rmanrc "githubRelease.perGroup"` at the root - rather than one for the whole repository. The
 * root then follows one group's version (`followedGroupKey`) instead of taking a calendar one, and
 * `version` creates no repository release tag: each group's own tag names its release.
 */
/* **Opt-in, and only ever set by the repository.** The default stays one release per repository:
 * the reasons recorded in docs/decisions/release-detection.md hold for most monorepos, and a
 * repository already on calendar releases cannot leave them (`buildRootEntry` refuses it). Asked for
 * by panates/postgrejs, whose Rust gateway versions apart from its npm driver while the driver's
 * releases keep their `v*` names. `version` and `github-release` both ask this one function, so
 * the root's version and the releases cannot disagree about the mode. */
export function releasesPerGroup(root: Package): boolean {
  return root.config?.githubRelease?.perGroup === true;
}

/**
 * The group the repository follows when it releases per group, out of `keys` (its version groups'
 * keys): the only one, or the one `.rmanrc "githubRelease.latest"` names. The root takes that
 * group's version, and its release is the one GitHub marks Latest. Throws when several groups exist
 * and the setting names none of them.
 */
export function followedGroupKey(root: Package, keys: readonly string[]): string {
  if (keys.length === 1) return keys[0]!;
  const names = keys.map(groupNameOf);
  const latest = root.config?.githubRelease?.latest;
  if (!latest) {
    throw new Error(
      `"githubRelease.perGroup" with several version groups needs "githubRelease.latest": the group ` +
        `whose release is the repository's latest, and whose version the root follows ` +
        `(one of: ${names.join(', ')})`,
    );
  }
  const key = keys.find(k => groupNameOf(k) === latest);
  if (!key) {
    throw new Error(
      `"githubRelease.latest" names "${latest}", which is no version group here (one of: ${names.join(', ')})`,
    );
  }
  return key;
}

/**
 * The tag naming one group's release at `version`: the tag every member gets at that version.
 * Throws when the members' tags differ - a pattern with `{name}` gives each member a tag of its
 * own, and the release would have no single name.
 */
/* **Refused rather than picking one member's tag.** The release a CI job finds by its tag has to be
 * the group's, and a group of `pkg-a@1.1.0` and `pkg-b@1.1.0` has no tag that is. A group releasing
 * on its own declares a pattern without `{name}` (`gateway-v*`). */
export function groupReleaseTag(members: readonly Package[], version: string): string {
  const tags = [...new Set(members.map(pkg => ChangeHashService.expandTag(pkg, version)))];
  if (tags.length !== 1) {
    throw new Error(
      `the group's members are tagged under several names (${tags.join(', ')}), so its release has no ` +
        `single tag - declare a "changelog.tagPattern" without "{name}" for the group`,
    );
  }
  return tags[0]!;
}

/** Every version group of `repository`: its key and the packages in it, leaving out a package that
 *  takes no version (`unversionedReason`). */
export function versionGroupsOf(repository: Repository): Map<string, Package[]> {
  const groups = new Map<string, Package[]>();
  for (const pkg of repository.getPackages()) {
    if (unversionedReason(pkg)) continue;
    const key = groupKeyOf(pkg);
    const members = groups.get(key);
    if (members) members.push(pkg);
    else groups.set(key, [pkg]);
  }
  return groups;
}

const DEFAULT_RELEASE_TAG_PATTERN = 'release-*';
