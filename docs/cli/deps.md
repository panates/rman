<!-- verified against commit 97c4ef1 (2.47.1) - see ../cli-rman.md for the baseline convention -->

# `rman deps`

> **The command is rman's own.** *Which version a dependency may move to* is a technology's
> answer, and the [`node` built-in](../rman.md#the-node-built-in) gives npm's. A package whose
> technology has no answer is left alone.

```
rman deps [names..] [options...]
```

Lists the dependencies that have a newer version on their registry, and with `-u` writes the new
ranges to the manifests. It covers every package in the repository, the monorepo root's own
tooling included. `names` narrows the run to the dependencies matching those globs.

**A dependency may cross a major by default**, as long as every rule below allows it. To keep a
major a decision a person makes, `--target minor` does it for one run, and `deps.target` /
`deps.targets` for a standing answer.

A version is offered only when **every rule rman can see allows it**. Each package gets one table,
one row per dependency that has something newer - here under `deps.target: minor`:

```
app
  Dependency  Current  Installed  Latest   Change   Upgrade  Note
  esbuild     ^0.24.0  0.24.0     0.28.2   patch    ^0.24.2  major - deps.target is "minor"
  typescript  ^5.3.0   5.3.3      7.0.2    minor    ^5.9.3   major - deps.target is "minor"
  eslint      ^9.0.0   9.39.1     10.12.0  skipped  -        major - deps.target is "minor"
```

- **Current** is the range the manifest declares.
- **Installed** is the version the package resolves today - the first `node_modules/<name>` walking
  up from its directory, so a copy hoisted to a monorepo's root counts. `-` when it is not installed.
  **Red** when it falls outside the declared range - `node_modules` is not what the manifest says.
- **Latest** is the newest version there is, whatever the settings say. **Green** when the row
  reaches it, **yellow** when it stops short - skipped, held, or an upgrade cut short - so that is
  readable without the note.
- **Upgrade** is the range `-u` would write; `-` when the dependency stays where it is. Last before
  the note, so a row reads from what is there to what it would become.
- **Change** is the size of the move (`patch`, `minor`, `major`), or why there is none: `held` -
  another dependency's rule refuses the newer version, named in full in the note - `skipped` - the
  package's own settings leave it out (a major under `target: minor`, a version younger than
  `minAge`, a name `deps.reject` matches or `syncbridge-manifest.json` holds) - `install` - the range already takes a newer version than the one installed, so
  `node_modules` and the lockfile are behind the manifest and an install puts them right, with no
  range to write - or `error`. Rows that move come first, smallest first.
- **A range rman does not rewrite is listed too** - a pin, `>=2.3.0 <3`, `||`, a hyphen range: as
  `skipped` when the newest release falls outside it, and as `install` when the newest release
  fits it but an older one is installed. `"hl7v2": ">=2.3.0 <3"` with 2.3.0 installed and 2.3.2 out
  reads `install`, with the note `">=2.3.0 <3" takes 2.3.2 - "deps -u" installs it`.
- **Note** says why a row stops short of **Latest**, for instance
  `7.0.2 refused: @typescript-eslint/parser@8.40.0 needs typescript >=4.8.4 <6.0.0`.

When nothing moves, the first line says so - `All dependencies are up to date.` - and says that a
table of what was left out follows when there is one, so a run with nothing to do does not read as a
list of things to do.

**Sizes are read the way a caret range reads them.** `^0.1.0` stops below `0.2.0`, because a `0.x`
minor may break; so `0.1.x -> 0.2.0` is a major here, and a package that has lived on `0.x` for
years only moves inside its minor under `target: minor` until `deps.targets` says otherwise.

## What moves

Only a caret or tilde range on a plain version (`^1.2.3`, `~1.2.3`) is rewritten, and it keeps its
prefix. An exact version (`1.2.3`), a compound range (`>=1 <2`, `a || b`), a dist-tag, a URL, a
`workspace:` range and a package of this repository are left as they are - and every one of them
still counts as a rule the others must keep.

**An `npm:` alias of a caret or tilde range moves too, under the package it names.** For
`"@sb/hl7": "npm:@mirror/sb__hl7@^2.0.0"` the versions are asked of `@mirror/sb__hl7` - through the
repository's `.npmrc`, so a scoped mirror (`@mirror:registry=...`) answers - and the rewrite keeps
the `npm:@mirror/sb__hl7@` in front. Another field declaring the same name, a peer `"@sb/hl7":
"^2.0.0"` beside it, is held to those versions and moves with it: the alias is what installs.

**Left alone, but not left out.** An exact version or a compound range that the newest release
falls outside is listed as a `skipped` row - `mocha  11.7.5  -  12.0.3  skipped  not a ^ or ~ range`
- so a pin is never mistaken for "up to date". `-u` still does not touch it; change it by hand, or
write it as a caret range if it should move. A dist-tag and a URL have no version to
compare and get no row.

**A name `deps.reject` (or `--reject`) matches is listed the same way** - `skipped`, with
`deps.reject names it ("<glob>")` - when the registry has something newer. Its ranges stay as
written and still count as rules for the rest.

**`syncbridge-manifest.json` holds what it names.** A package beside one keeps every dependency
named in that file's `dependencies` where it is declared, listed as `skipped` with
`held by syncbridge-manifest.json (^2.2.1)`. `spm add` writes the types of a host module as a
devDependency alias carrying exactly the manifest's range
(`"@syncbridge/builtins": "npm:@sbext/syncbridge__builtins@^2.2.1"`), and `spm build` refuses the
package when the two differ - so the range is the manifest's to raise, by `spm add`, not `-u`'s.

**`peerDependencies` move like the rest.** A peer range is a promise to the package's consumers, so
moving it to a new major narrows what they may install. To keep a peer range where it is, write it
as a range rman does not rewrite - `">=5.3.0 <6"` rather than `"^5.3.0"`. It then also holds the
same name's `devDependencies` entry inside it (see rule 2 below).

That is the policy an `.ncurc.yml`'s `rejectVersion: "/(\\|\\|)|(&&)|>|<|^[0-9]/"` wrote by hand, so
an `.ncurc.yml` carrying it needs no translation.

A version is never offered when it is deprecated, above the registry's `latest` dist-tag, or a
prerelease while the declared range is not on one. The one exception is deprecation itself: when
the declared version is deprecated too - npm deprecates a retired package by marking every release,
as `@angular/platform-browser-dynamic` is from 21.x on - a newer deprecated release is offered, since
it is no worse than staying, and staying holds back every sibling that pins it as a peer.

## What holds a version back

In this order:

1. **The package's own settings** - `deps.target` / `deps.targets`, `deps.reject`, `deps.minAge`
   (below). **In a pnpm repository a package setting no `deps.minAge` takes pnpm's own
   `minimumReleaseAge`** (minutes, as `pnpm config get` reads it - `pnpm-workspace.yaml`, the user's
   config, the environment - and a day when nothing sets it, pnpm 11's default), and
   `minimumReleaseAgeExclude` lets in what it names. Without it, `-u` wrote versions younger than
   pnpm allows, and the next plain `pnpm install` did not refuse them: it added each one to
   `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, switching the check off for exactly those
   releases. A held-back version is listed with the reason -
   `published 21 hour(s) ago - pnpm's minimumReleaseAge is 1440 minutes`.
2. **The package's other declarations of the same name.** A `devDependencies` caret is not moved
   outside the package's own `peerDependencies` range for that name. When every declaration of a
   name is a movable range, they move together.
3. **Node**, two questions, and a version has to pass both:
   - does its `engines.node` take the Node running rman;
   - does it share **at least one** Node with the package's own `engines.node` (or else the root's).

   A gap is not a refusal: jsdom 30.1.3 needs `^22.22.2 || ^24.15.0 || >=26.0.0`, leaving Node 25
   out, and on Node 24.15.0 it is taken by a package saying `>=22`. A range with nothing in common
   is - `>=22` against a package on `^20`. Either way a version is only held when the currently
   declared one passes the same question, so a rule the repository already breaks holds nothing.
4. **Another dependency's peer range**, at the version *that* dependency moves to - the
   `npm-check-updates --peer` check. When a newer version of the dependency stating the range would
   allow more, both move.
5. **A sibling package's peer range**, for a package that depends on that sibling.

Rules 4 and 5 are solved together: everything starts at its newest allowed version, and while a
rule is broken the side the rule is *about* steps down to the newest version it allows. When no
version of it keeps the rule - not even the one declared today - it is left where it is and the side
stating the range steps down instead, and the note says why the first side could not follow
(`common@0.14.0: major - deps.target is "minor"`). Nothing moves below what is declared
today, and a rule that the declared versions already break is left alone - it is the repository's
current state, not something this run introduced.

**A dependency's own dependency is out of sight.** Seeing it would mean reimplementing npm's
resolver, so `-u` asks the real one instead: after writing, rman runs
`npm install --dry-run --ignore-scripts` at the repository root. That writes nothing, and npm
refuses a peer conflict anywhere in the tree with `ERESOLVE`. If it does:

- **The upgrade npm names is held back, and the rest are written again.** npm's verdict is the
  line under `Could not resolve dependency:`; an upgrade it names at the version this run moved it
  to is listed under _Held back_ with that line as the reason, and npm is asked again without it.
  When that line names none, every upgrade the output mentions at its new version is held. A
  release whose own peers contradict each other is caught this way - `@hookform/resolvers@6.0.0`,
  whose optional peers want `effect ^4` and, through `@typeschema/main`, `effect ^3`, installs
  nowhere with npm.
- **When the refusal names no upgrade, every manifest is put back as it was** and the command
  fails with npm's own lines.

Under `-u --json` the document is printed after this, so a held upgrade reads `held`. A plain
`rman deps` does not ask npm, so a conflict like this shows only once you run `-u`.
`--no-verify` skips the check.

**A pnpm repository is asked with pnpm** - `pnpm install --dry-run --strict-peer-dependencies
--ignore-scripts`, which writes nothing either. Which package manager that is comes from the
**lockfile first**, and only then from `.rmanrc "packageManager.node"` (else npm) - the reverse of
every other command. The check is about the tool that installs, and `packageManager.node` also
decides who publishes: a pnpm workspace that sets `node: npm` to keep npm's provenance statement on
`rman publish` would otherwise be checked by npm, which cannot read `workspace:^`. Two managers'
lockfiles in one directory fall back to the setting.

- **`--strict-peer-dependencies` is what makes it a check.** pnpm treats an unmet peer as a warning
  by default, so the plain dry run exits 0 on exactly the conflict above.
- **Only an issue one of this run's upgrades is part of counts** - the peer at the version this run
  moved it to, or a package wanting it at its new version. Strict is stricter than the repository,
  which has lived with its peer warnings; an issue none of the upgrades touches is the repository's
  own and does not stop the run. A conflict an upgrade brings in only through a dependency of its
  own names that dependency, not the upgrade, and passes too - as it would under pnpm's default.
- **The peer is held before the packages wanting it**: `typescript` moved to 7.0.2 beside
  `@typescript-eslint/parser` wanting `<6` holds `typescript`; with `typescript` already on 7, the
  parser's move is held instead.
- **pnpm 11.8 is the first with `--dry-run`.** An older one is not asked, and a note says which
  version it found.
- Any other failure puts every manifest back, as with npm.

yarn and bun are not asked, and a note says so.

`-u` installs only what a declared range already takes and the lockfile lags behind - the `install`
rows, and a `skipped` or `held` row whose installed copy is behind its own range. Once the
manifests are written and verified, it runs the repository's package manager at the root with
`--no-save`, so no range changes: `pnpm update -r <names> --no-save` or
`npm update <names> --no-save`. Without `--no-save` both would rewrite a `^` range to the version
they installed. That install also takes the ranges `-u` just wrote. yarn and bun are not asked,
and a note says so. With no such row, `-u` installs nothing and leaves the lockfile alone; run your
usual install afterwards.

## Cargo packages

A `cargo` package (see [`rman:cargo`](../cli-rman.md)) gets the same table, answered by crates.io's
sparse index (`index.crates.io`, what Cargo itself reads - no token, no extra tool):

- **Every crate directory of the package is read**: the workspace root's `[workspace.dependencies]`
  and each member's `[dependencies]`, `[dev-dependencies]`, `[build-dependencies]` and their
  `[target.'cfg(..)'.*]` forms. One crate is one row, and all its declarations move together. A
  renamed dependency (`pg = { package = "tokio-postgres", ... }`) is asked about under the crate.
- **A caret or tilde requirement moves, keeping its operator** - `1.2.3` (a caret in Cargo), `^1.2`,
  `~0.7.10`. `=1.2.3`, `>=1, <2` and `*` are left as written and listed as `skipped` when the newest
  release falls outside them. A path, git, `workspace = true` or other-registry dependency has no
  crates.io version and gets no row.
- **Yanked releases are never offered**, nor a prerelease unless the requirement is on one.
  `deps.target`, `deps.targets` and `deps.reject` work as for npm; `deps.types` takes `dependencies`,
  `dev-dependencies`, `build-dependencies`, `workspace.dependencies` (or `prod`/`dev`/`build`).
- **`deps.minAge` refuses every move**: the index carries no publish dates, so the age cannot be
  checked, and ignoring the setting would be the silent answer.
- **Installed** is the version in the workspace's `Cargo.lock`. A lock behind a requirement it
  already meets is brought up under `-u` with `cargo update -p <crate>...`.
- **`-u` asks Cargo's resolver** with `cargo update --dry-run` in each workspace, which resolves
  against crates.io and writes no lockfile. A refusal puts every written requirement back and prints
  Cargo's answer; `--no-verify` skips the check. Without `cargo` installed it prints
  `Not verified: "cargo" is not installed` and keeps the writes. `Cargo.lock` itself follows on the
  next `cargo build`.
- **Version constants**: read the version with `env!("CARGO_PKG_VERSION")` rather than listing a
  `.rs` file in `version.stamp` - Cargo fills it from the `Cargo.toml` rman wrote.
- **Binaries per target** are built and attached to the GitHub Release after it is created, by
  panates/github-actions'
  [`rust-binaries.yaml`](https://github.com/panates/github-actions/blob/v3/docs/rust-binaries.md),
  from the release commit - not through `githubRelease.assets`, which uploads files that already
  exist when `github-release` runs. Keep `target/` in `.gitignore`: `github-release` refuses a tree
  with untracked files.

## Speed

The registry is asked **once per dependency name**, however many packages declare it, and the
lookups run in parallel - 16 at a time by default (`--concurrency`). Measured on this organization's
repositories: 2.6s on `rman` against 6.8s for `ncu` over its two `package.json` files, and 5.8s on
`opra` (20 packages) against 27.2s for `ncu --workspaces --root`.

## Options

Accepts `--scope`, `--ignore` and `--platform` from [package filtering](../cli-rman.md#package-filtering),
in addition to:

| Option | Alias | Type | Description |
| --- | --- | --- | --- |
| `--upgrade` | `-u` | boolean | Write the new ranges to the manifests, check that they still install, then install what a range already takes and the lockfile lags behind. |
| `--target` | - | `patch` \| `minor` \| `major` | The largest move a dependency may make (default `major`). Overrides `deps.target` **and** `deps.targets` for this run. |
| `--reject` | - | string (repeatable) | Leave the dependencies matching these globs alone. Added to `deps.reject`. |
| `--min-age` | - | number | Only move to a version published at least this many days ago. Overrides `deps.minAge`, and pnpm's `minimumReleaseAge`. |
| `--concurrency` | - | number | How many registry lookups run at once (default `16`). |
| `--no-verify` | - | boolean | Do not ask the package manager whether the upgraded manifests install. |
| `--json` | `-j` | boolean | Print the plan as JSON: one row per package and dependency, with `package`, `name`, `types`, `status` (`update`/`held`/`skipped`/`up-to-date`/`error`), `current`, `target`, `latest` (newest the settings allow), `available` (newest there is), `bump`, `reason`. |

## Configuration

`.rmanrc "deps"`, read per package, so it cascades and a `"[selector]"` block can narrow it:

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `target` | `patch` \| `minor` \| `major` | `major` | The largest move a dependency may make. The sizes are the version scheme's own; the default is the largest. `minor` keeps every dependency inside its major. |
| `targets` | `{ [glob]: size }` | - | The same, for the dependencies a glob matches - ahead of `target`. The last glob matching a name wins. |
| `reject` | string \| string[] | - | Globs over dependency names to leave alone - listed as `skipped`, never moved. |
| `minAge` | number | `0` - pnpm's `minimumReleaseAge` in a pnpm repository | Days a version must have been published before it is offered. Fractions are allowed (`0.5` is twelve hours). Set, it replaces pnpm's age and its exclusions. |
| `types` | string[] | every kind | The dependency kinds to look at. npm's: `dependencies`, `devDependencies`, `optionalDependencies`, `peerDependencies`, or `prod`/`dev`/`optional`/`peer`. |

```yaml
# .rmanrc.yml
deps:
  minAge: 3
  target: minor            # majors are a decision - except for these
  targets:
    "@types/node": major   # releases a major every few months
    esbuild: major         # has stayed on 0.x, where every minor counts as a major
"[legacy-*]":
  deps:
    target: patch
    reject: [typescript]
```

A kind left out of `types` is not moved, but its ranges still count as rules: a `peerDependencies`
range that is not looked at still holds back the `devDependencies` entry of the same name.

## Exit status

Non-zero when a registry lookup failed (the package is not on the registry, or there was no access),
or when `-u`'s check refused the upgrade. Everything that could be planned is still printed, and
under `-u` still written.
