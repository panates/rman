<!-- verified against commit 97c4ef1 (2.47.1) - see ../cli-rman.md for the baseline convention -->

# `rman github-release`

```
rman github-release [options...]
```

Creates the repository's GitHub Release for the version that just shipped - **one** per run, named
after the repository's own release tag, with notes covering every package that shipped under it.
A repository can ask for [one per version group](#one-release-per-group) instead. Shows the plan
first, then asks for confirmation (unless `--yes` or `--dry-run`).

## Not a publish target, and not optional

A release is easy to mistake for a third [`publish`](publish.md) target, and it is neither half of
one:

- **It isn't a registry.** `publish.target` says where a *package's artifact* goes - npm, Docker
  Hub, GitHub Packages. A GitHub Release is the *repository's* record that a version shipped. Its
  tag covers the whole source tree, so a per-package release would have to invent a tag no package
  owns.
- **It isn't opt-in.** Every other "should this ship?" question in rman is a per-package decision
  with a real alternative. There is no useful repository that releases its code and wants no record
  of having done so - making it configurable would only mean some repos silently stop having one.

So there is nothing to declare: `github-release` works in any repository, with no `.rmanrc` at all.

## Options

Accepts [branch guard](../cli-rman.md#branch-guard) options, in addition to:

| Option | Alias | Type | Description |
| --- | --- | --- | --- |
| `--yes` | `-y` | boolean | Skip the confirmation prompt and create the release immediately. |
| `--dry-run` | - | boolean | Only show the plan - never creates anything, regardless of `--yes`. |
| `--json` | `-j` | boolean | Print the plan as JSON (`tag`, `repository`, `status`, `version`, `reason`, and under `perGroup` also `group` and `latest`) instead of text. |
| `--repository <owner/repo>` | - | string | Where the release is created. Default: `.rmanrc "githubRelease.repository"`, falling back to the `origin` remote's URL. |
| `--ignore-dirty` | - | boolean | Release anyway when the working tree has uncommitted changes, instead of aborting. |

There is no [package filtering](../cli-rman.md#package-filtering) here - a release belongs to the
repository, so there is nothing for `--scope`/`--ignore` to narrow down.

```bash
rman github-release             # show the plan, then ask for confirmation
rman github-release --yes       # create it immediately, no confirmation (CI)
rman github-release --dry-run
rman github-release --repository panates/my-repo
```

## Which tag it releases

The release is identified by the repository's own version (the monorepo root's - see
[`rman version`](version.md#the-repositorys-own-version)): its release tag (`.rmanrc
"version.releaseTagPattern"`, default `release-*`) when that version is a calendar one, and
otherwise the root's own tag at the single shared version (`v*`, e.g. `v1.4.0`) - which `rman
version` creates even when the members are tagged `{name}@*`. Whether a release already exists for that tag
decides `up-to-date` vs `release`, which makes a re-run harmless - including on a run that shipped
nothing at all.

Requires a `GITHUB_TOKEN` (or `GH_TOKEN`) environment variable. A lookup that fails for any reason
other than "no such release" (a bad token, a typo'd repository) is an `error`, never a silent "not
released yet".

Because both the tag and the notes' boundary are read from git, **the tags have to be present**: a
bump made locally and pushed with a plain `git push` leaves them behind (`rman version --push` sends
them), and a CI checkout has to fetch them. A missing release tag is an `error` - without it the
notes would silently cover the entire history instead of what actually shipped.

## Release notes

Notes come from [`changelog`](changelog.md) itself: one entry per package, each bounded by the
**previous repository release**. With none, each package starts after its own previous tag, and a
package never tagged covers its whole history. Each entry is headed the
way `changelog` heads one - by the release tag that closes it, which under independent versioning
is the package's own (`pkg-a@1.3.0`), so a repo whose packages sit on different version lines still
reads correctly. A monorepo's root has a section too, holding the commits that belong to no single package: those
touching only files outside every package, and those touching at least three packages and more than
half of them. A commit touching both a package and files outside every package is written in the
package's section only. With no previous repository release it starts after the newest of the packages'
previous tags. A package with nothing in that range contributes nothing, which is also how one
that didn't ship this time is left out, with no ancestry arithmetic needed. The boundary is
deliberately not the usual auto-detection, which would resolve to the very tag being released and
correctly find nothing new.

The entries follow the repository's own `changelog.*` settings - section headings, order, the sha
on each line. A package with `.rmanrc "publish.skip"` is **not** left out here: that key excludes a
package from the registries, and a release is the repository's record, not a registry.

An existing release for the tag is updated rather than treated as a failure, so a re-run after a
partial failure converges.

## One release per group

A monorepo whose version groups release on their own can set `githubRelease.perGroup` at the root.
`github-release` then plans one release per version group instead of one for the repository:

- **Each release is named after the group's own tag** at its version - `v3.18.0` for one group,
  `gateway-v1.0.0` for another. A group whose members would be tagged under several names (a
  `changelog.tagPattern` with `{name}`) is an `error`: its release would have no single tag, so
  such a group declares a pattern without `{name}`.
- **One group is followed**, named by `githubRelease.latest` (`default` for the implicit group,
  otherwise the name `group` gave). Its release is the one GitHub marks **Latest**, and carries the
  root's own notes and assets. Every other group's release is created with GitHub's
  `make_latest: false`. With a single group, that group is followed and `latest` is not needed.
- **Notes and assets are the group's own**: one changelog section per package in the group, each
  bounded by that package's previous tag (the root's by the newest of them), and the `assets` of those packages only. A package that
  takes no version (`version.skip`, `publish.skip`) belongs to no group, so it has no section and
  no assets here - unlike the repository-wide release, which carries every package.
- **A group whose tag is not here yet is `skip`** - a line not released under its pattern so far -
  so it does not stop the others. When no group's tag is here, it is an `error`, as a missing
  release tag is above.

[`rman version`](version.md#the-repositorys-own-version) follows the same setting: the root takes
the followed group's version instead of a calendar one, stays as it is when only another group
moves, and gets no repository release tag. A repository already on calendar releases cannot switch:
going back would lower the root's version, so `version` refuses it.

```jsonc
// .rmanrc at the repository root
{
  "githubRelease": { "perGroup": true, "latest": "default" },
  "[*]": { "changelog": { "tagPattern": "v*" } }
}

// .rmanrc in the group's package
{ "group": "gateway", "changelog": { "tagPattern": "gateway-v*" } }
```

The `"[*]"` block keeps the followed group on `v*`: with two groups, the tag pattern a repository
does not declare becomes `{name}@*`.

## Configuration (`.rmanrc "githubRelease"`)

Entirely optional - every fact it needs already has a default source. Nothing here decides
*whether* a release is cut.

```jsonc
// .rmanrc at the repository root
{
  "githubRelease": {
    "repository": "panates/my-repo", // default: parsed from the "origin" remote
    "draft": false,
    "prerelease": false, // default: whether the released version is itself a semver prerelease
    "assets": ["dist/*.tar.gz"], // globs, relative to each package's own directory
    "perGroup": false, // one release per version group - see above
    "latest": "default" // under perGroup: the group marked Latest, whose version the root follows
  }
}
```

`assets` is the one key read **per package** (each package's own build output ends up on the same
release, or under `perGroup` on its group's); the rest is root-level only.

## In CI

Run it unconditionally, after [`publish`](publish.md) - so a failed registry push doesn't leave a
release announcing code that never arrived. It needs no gate of its own: a tag that already has a
release is a no-op.

```yaml
- run: npx rman publish --yes
- run: npx rman github-release --yes
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

## See also

- [`rman version`](version.md) - creates the tag this releases, and decides the repository's own release identity.
- [`rman publish`](publish.md) - the registry side, run right before this.
- [`GithubReleaseService`](../rman.md#githubreleaseservice) - the underlying service.
