[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Repository

# Repository

A repository: its root package and every package below it. Build one with
[Repository.create](#create).

## Extends

- [`Package`](Package.md)

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
<th align="left">Type</th>
<th align="left">Default value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-app"></a> `app`

</td>
<td>

`readonly`

</td>
<td>

[`RmanApplication`](RmanApplication.md)

</td>
<td>

`undefined`

</td>
<td>

The application this repository belongs to - its services, its technologies, its logger.
Non-enumerable.

</td>
</tr>
<tr>
<td>

<a id="property-children"></a> `children`

</td>
<td>

`readonly`

</td>
<td>

[`Package`](Package.md)[]

</td>
<td>

`[]`

</td>
<td>

The packages whose directories sit directly inside this one - **the tree edge**, in the order
the platform that claimed this directory gave them.

Empty for a leaf, and for every package in an ordinary flat monorepo - where the root's
`children` is the whole member list. `Repository.packages` is this tree flattened.

</td>
</tr>
<tr>
<td>

<a id="property-config"></a> `config`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`{}`

</td>
<td>

Effective rman config for this package, cascaded from the repository root, with every
`${{ ... }}` expression already evaluated - a `ResolvedConfig`, where every value function has
already been called. See `rawConfig` for the unevaluated config.

</td>
</tr>
<tr>
<td>

`config.allowBranch?`

</td>
<td>

`public`

</td>
<td>

`string` \| `string`[]

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.carries?`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

`undefined`

</td>
<td>

In-repo packages that go **inside this package's artifact** without being a run-time
dependency of it - a web UI a Docker image copies in through a build context, a directory a
build script bundles. Their changes count as this package's own: `version` bumps it for their
commits, its changelog lists them, and a publish target refuses to ship it while they have
uncommitted changes.

Each entry is a package **name, or a repository-relative directory**, as in `dependencies`. An
entry naming no package is an error.

**Example**

```json
{ "carries": ["@acme/web-ui"] }
```

</td>
</tr>
<tr>
<td>

`config.changelog?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.changelog.commitHash?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

Whether each line ends with its commit's short sha, as a plain `(a1b2c3d)`. **Default `true`,
so the flag that does something is `--no-commit-hash`** - for notes read outside the
repository, where GitHub does not autolink the sha.

</td>
</tr>
<tr>
<td>

`config.changelog.filePath?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

With `--write`, the file to prepend into, relative to each package's own directory - default
 `CHANGELOG.md`.

</td>
</tr>
<tr>
<td>

`config.changelog.groupBy?`

</td>
<td>

`public`

</td>
<td>

`"package"` \| `"group"`

</td>
<td>

`...`

</td>
<td>

**What one changelog file is about.** `'package'` gives every package its own; `'group'` gives
one to each set of packages that versions and releases together (`.rmanrc group`), written at
the repository root - `CHANGELOG.md` for the default group, `CHANGELOG-<name>.md` for a named
one. A `group: false` package is a group of itself either way, so its file stays its own.

Default `'package'`. Read off the repository root and nowhere else - see `changelogGroupBy`.

</td>
</tr>
<tr>
<td>

`config.changelog.groupFiles?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Where each **named** group's changelog is written under `groupBy: 'group'`, relative to the
repository root - `{ core: 'packages/core/CHANGELOG.md', dialects: 'docs/dialects.md' }`.
Read off the repository root only.

A group not listed keeps the default rule, `CHANGELOG-<group>.md` beside the default file; the
default group's own file is `changelog.filePath`. A key naming no group, a path outside the
repository, and two groups resolving to one file are all refused before anything is written.
An explicit `--file-path` overrides the whole map for that run.

**Move an existing file with `git mv`, not by changing the path here.** A file's
`documented-up-to` marker is what the next `--write` starts from; at a new path there is none,
and the write reads the group's entire history.

</td>
</tr>
<tr>
<td>

`config.changelog.ignoreTypes?`

</td>
<td>

`public`

</td>
<td>

`string`[] \| `string`[]

</td>
<td>

`...`

</td>
<td>

Conventional-commit types to leave out of the notes entirely (e.g. `["chore", "ci"]`).

</td>
</tr>
<tr>
<td>

`config.changelog.progress?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

Show a live progress panel - default true; auto-disabled when stderr is not a TTY. **The panel
is drawn on stderr, not stdout**, so `rman changelog > NOTES.md` captures only the notes.

</td>
</tr>
<tr>
<td>

`config.changelog.scopes?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Gives a commit to a package or group by its Conventional Commits scope, whatever files it
touches - `{ gateway: 'gateway' }`. Each value is a named group (`.rmanrc group`) or a package
name. Read off the repository root only.

A commit whose scope is listed goes to that group's or package's changelog and nowhere else.
Its files are not looked at. A commit with no scope, or with a scope not listed, keeps the
default rule: it goes to every package its files fall under, and files outside every package
count for the root. The scope is matched exactly, case included. A value naming no group and no
package is refused.

Only the notes follow it. Which packages get a new version is still decided by the files.

</td>
</tr>
<tr>
<td>

`config.changelog.sortTitles?`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

`undefined`

</td>
<td>

The order the sections come out in, as a list of commit **types** - `['fix', 'feat', 'docs']`.
Per-package cascaded.

A type left out keeps its place after the listed ones; `'*'` is always last whatever this says.

</td>
</tr>
<tr>
<td>

`config.changelog.startingAt?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

**Where a package's history starts being worth documenting**, as one key taking whichever form
the answer naturally has - a version or release tag (inclusive), a `YYYY-MM-DD` date, or a
commit. Releases older than it are left out. Cascaded per package, unlike `--from`, which is
one run's boundary applied to every package.

</td>
</tr>
<tr>
<td>

`config.changelog.tagPattern?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.changelog.template?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.changelog.titles?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

The heading each Conventional Commits type is listed under -
`{ feat: 'New Features', dev: 'Development Changes' }`. Per-package cascaded.

**Merged over the defaults per key, not replacing them**, the way `vars` merges: naming `dev`
adds a section without silently costing you `feat` and `fix`, and renaming `feat` leaves it
where it was in the order. The cost, stated rather than hidden - you cannot *remove* a default
section by leaving it out; `changelog.ignoreTypes` is the key that drops a type entirely.

Two types sharing a heading share one section. `'*'` is the heading for every type that is not
named here, and is always rendered last; a subject that is not Conventional Commits at all has
no type to key off and lands there too.

Sections come out in the order the types were declared, defaults first - so a repository
chooses both the wording and the running order.

</td>
</tr>
<tr>
<td>

`config.changelog.unreleased?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

Whether the commits not released yet get an entry. **Default `true`, so the flag that does
something is `--no-unreleased`** - for a changelog of released history, with the work in
progress left out. (`auto-changelog` defaults it off.)

</td>
</tr>
<tr>
<td>

`config.changelog.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.clean?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.clean.exclude?`

</td>
<td>

`public`

</td>
<td>

`string` \| `string`[]

</td>
<td>

`undefined`

</td>
<td>

Globs to keep, applied after `include`.

</td>
</tr>
<tr>
<td>

`config.clean.include?`

</td>
<td>

`public`

</td>
<td>

`string` \| `string`[]

</td>
<td>

`undefined`

</td>
<td>

Extra files and directories to remove, beyond TypeScript's own output - globs relative to
 each package's own directory. Per-package cascaded: the `clean` block merges key by key with
 the one above it, and a package's own `include` list replaces the inherited one (write
 `${{ [...value, 'x'] }}` to add to it). Default: none.

</td>
</tr>
<tr>
<td>

`config.clean.skip?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

Config-only: `.rmanrc "clean.skip"` excludes a package from `clean` entirely. Not a flag -
 a single run narrows with `--scope`/`--ignore`, which every command already has.

</td>
</tr>
<tr>
<td>

`config.clean.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.commands?`

</td>
<td>

`public`

</td>
<td>

 \| [`CommandEntry`](../type-aliases/CommandEntry.md) \| [`CommandEntry`](../type-aliases/CommandEntry.md)[]

</td>
<td>

`undefined`

</td>
<td>

Where this repository keeps command modules of its own - a glob, or a list of them.

```yaml
commands: ['tools/commands/*.mjs']
```

Every non-built-in command - a repository's own or one a package contributes - arrives through
this key. `.rman/*.{js,mjs,cjs}` is its default value, and a package needs no plugin to
contribute a command.

**A relative glob is anchored to the file that declared it**, not to the repository root, so a
shared config can ship commands with `commands: './commands/*.js'` and have it mean its own
directory.

**Always appends**: a closer layer cannot *un*-say one.

**A glob replaces the `.rman/` default and an instance does not.** The default applies only
when *no* glob was declared anywhere, so a shared config shipping its commands by glob takes
the `.rman/` directory away from every repository inheriting it. **A config meant to be
inherited should therefore list its commands individually.**

Declared at any level, unlike `plugins` and `publishTargets`, so a package's own `.rmanrc` may
contribute one. The commands themselves are still repository-wide; a package declaring one is
contributing it to the repository.

A module exports either form: the declarative `app => ({ ... })` factory, which is the one to
write, or the `defineCommand({ ... })` object. **`.ts` is not loadable**, so a TypeScript
repository compiles them first or writes them as `.mjs`.

</td>
</tr>
<tr>
<td>

`config.dependencies?`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

`undefined`

</td>
<td>

In-repo packages this one depends on **beyond what its own manifest declares** - purely for
rman's own dependency graph (topo-sort, `--deps`/`--dependents`, `run`'s scheduling, the version
cascade). Declared from the root via a selector (`"[pkg-a]": { dependencies: [...] }`) or in the
package's own `.rmanrc`.

Each entry is a package **name, or a repository-relative directory** - tried in that order. A
directory is unique by construction where a name may not be.

A list of edges only: no version ranges. Layered on top of the dependencies read from the
manifest, and the only way a repository whose manifests rman cannot read has a graph.

</td>
</tr>
<tr>
<td>

`config.deps?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.deps.minAge?`

</td>
<td>

`public`

</td>
<td>

`number`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.deps.reject?`

</td>
<td>

`public`

</td>
<td>

`string`[] \| `string`[]

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.deps.target?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.deps.targets?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

The largest move for the dependencies a glob matches, ahead of `target` - a package that
releases a major every few weeks, or one that has stayed on `0.x` for years, where a `0.x`
minor counts as a major. The last glob matching a name wins.

**Example**

```json
{ "@types/node": "major", "esbuild": "major" }
```

</td>
</tr>
<tr>
<td>

`config.deps.types?`

</td>
<td>

`public`

</td>
<td>

`string`[] \| `string`[]

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.deps.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.extends?`

</td>
<td>

`public`

</td>
<td>

`string` \| `string`[]

</td>
<td>

`undefined`

</td>
<td>

Configs to inherit from, merged **underneath** this one - a shared package
(`"@panates/rman-monorepo"`), a relative path, or an array applied in declaration order.

A bare name resolves through *this* file's own `node_modules`, so a subpath works too. The
target may be YAML, JSON, or a module exporting a config via `defineConfig`, and may itself
`extends` another.

Top level only: a `"[selector]"` block naming one is an error rather than a no-op.

</td>
</tr>
<tr>
<td>

`config.githubRelease?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.githubRelease.assets?`

</td>
<td>

`public`

</td>
<td>

`string`[] \| `string`[]

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.githubRelease.draft?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

Config-only: create the release as a draft. Set in `.rmanrc`; there is no command-line flag.

</td>
</tr>
<tr>
<td>

`config.githubRelease.latest?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.githubRelease.perGroup?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.githubRelease.prerelease?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.githubRelease.repository?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.githubRelease.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.group?`

</td>
<td>

`public`

</td>
<td>

`string` \| `boolean`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.ignoreBranch?`

</td>
<td>

`public`

</td>
<td>

`string` \| `string`[]

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.logLevel?`

</td>
<td>

`public`

</td>
<td>

`"silent"` \| `"error"` \| `"info"` \| `"verbose"`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.name?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

**The selector this package answers to** - what a `"[glob]"` block and `--scope`/`--ignore`
match against, overriding whatever its platform said.

```yaml
# packages/web/.rmanrc
name: web
```

For an ecosystem that cannot name a package: one where a package need not be named, or where
the name is an import path nobody would type after `--scope`, leaves `ManifestProvider.selector`
unanswered and the repository fills it in here. A Node repository never writes this -
`package.json#name` identifies the package.

**It does not rename the package.** `pkg.name` is still what the manifest says, so tags,
changelogs and the registry are untouched; this sets `Package.selector`.

**Unique within the repository, and checked**: two packages answering to one selector is an
error naming both directories.

**Cascades like any unmarked key**, so one declaration above two packages gives them the same
address and fails the uniqueness check. Declare it in the package's own `.rmanrc`.

**Not inside a `"[glob]"` block**, which is refused rather than ignored.

</td>
</tr>
<tr>
<td>

`config.packageManager?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Which package manager each technology uses, keyed by `Platform.name` - `{ node: 'pnpm' }`.
Cascades per package. A technology with no choice to make (Cargo has `cargo`) adds no entry.

</td>
</tr>
<tr>
<td>

`config.packageManager.node?`

</td>
<td>

`public`

</td>
<td>

`"npm"` \| `"yarn"` \| `"pnpm"` \| `"bun"`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.packages?`

</td>
<td>

`public`

</td>
<td>

`string` \| `string`[]

</td>
<td>

`undefined`

</td>
<td>

**More package directories below this one**, beyond what its own technology lists - globs,
relative to the directory whose config says it.

```yaml
# .rmanrc.yml - a pnpm workspace with a Rust workspace beside it
extends: [rman:node, rman:cargo]
packages: [gateway]
```

Each matched directory is then claimed like any other: by its own `platform`, or by the first
loaded technology that recognizes it. One that no technology recognizes is an error naming the
directory, since listing it here says it is a package.

Read from this directory's own config only, never cascaded.

</td>
</tr>
<tr>
<td>

`config.platform?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

**Which technology a package belongs to**, by `Platform.name`.

```yaml
extends: ['rman:node', 'rman:cargo']
"[/]":
  platform: node
```

**`platforms` contributes; this selects.** `platforms` (or `extends`) says which technologies
the repository has available; this says which one a directory's package belongs to, as an
ordinary cascading key declared wherever the answer changes. **It loads nothing**: a name no
registered platform answers to is an error, and the fix is `platforms` or `extends`.

- **A declaration wins over the guess.** Without it, a directory belongs to the first
  registered platform whose manifest provider recognizes it (`app.platformFor`).
- **The named platform validates it, and a mismatch is an error** naming the file the platform
  looked for.
- **It cascades like any unmarked key**, so one line at the root covers a single-technology
  repository and a package's own `.rmanrc` overrides it for that subtree. `"[/]"` keeps it on
  the root package alone.
- Refused inside a `"[glob]"` block and inside a nested `"[/]"`.

**A plain string, never a `${{ }}` expression** - an expression here is refused.

</td>
</tr>
<tr>
<td>

`config.platforms?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`Platform`](../interfaces/Platform.md) \| (`string` \| [`Platform`](../interfaces/Platform.md))[]

</td>
<td>

`undefined`

</td>
<td>

**The technologies available here** - how a directory's packages are recognized, where they
are, how their versions are planned.

Each entry is a `Platform`, or a **glob** naming `.js` modules that `export default` one - the
same two forms `plugins`, `commands` and `publishTargets` take. It **appends**: naming one
never means "and drop the ones my preset brought", so a polyglot repository writes
`extends: ['rman:node', 'rman:cargo']` and holds both. Read at any level, not only the root.

```js
// presets/node.js
export default defineConfig({ platforms: [new NodePlatform()], commands, publishTargets });
```

**Not the same key as `platform`** (singular), which *selects* one for a directory rather than
contributing it: this says what is available, that says which one a package is. A package-level
setting meant for one technology goes under `"[platform:node]"`.

</td>
</tr>
<tr>
<td>

`config.plugins?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`Plugin`](../interfaces/Plugin.md) \| (`string` \| [`Plugin`](../interfaces/Plugin.md))[]

</td>
<td>

`undefined`

</td>
<td>

Plugins - a name and a hook run after one of the core's two stages (see `Plugin`). A
technology is not one of these: it goes in `platforms`, and a platform found here is refused
with a message naming that key.

Each entry is **a plugin declared with `definePlugin`, or a glob naming `.js` modules that
`export default` one** - the same two forms `commands` and `publishTargets` take:

```js
// .rmanrc.mjs - the instance, which a JS config can hand over and a YAML one cannot
import { defineConfig, definePlugin } from 'rman';
export default defineConfig({
  plugins: [definePlugin({ name: 'audit', afterInitRepository({ repository }) {} })],
});
```

A *published* plugin is not usually named here at all: its package exports a config carrying
it, so the repository writes `extends` and the plugin arrives with everything else the package
declares.

```yaml
# .rmanrc.yml - a glob, anchored to this file's own directory
plugins: './plugins/*.js'
```

**A package name is not one of the forms**: naming a package here is refused with a message
saying so. A package's way in is `extends`.

A plugin that cannot be loaded is an error, not a skip.

**Root level only**: an entry in a package's own `.rmanrc` is never seen.

</td>
</tr>
<tr>
<td>

`config.publish?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.publish.after?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run after publishing succeeded.

</td>
</tr>
<tr>
<td>

`config.publish.before?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Required once `"cloudflare"` is one of a package's `publish.target`s - `kind` says Pages or
 Workers.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.after?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run after publishing succeeded.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.before?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.branch?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Pages: the branch the deployment is made for - the project's production branch puts it live.
 Default `"main"`.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.config?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Workers: the wrangler configuration file, relative to the package. Default: the first of
 `wrangler.jsonc`, `wrangler.json`, `wrangler.toml` in the package.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.directory?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Pages: the directory to upload, relative to the package. Default `"dist"`.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.env?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Workers: the wrangler environment to deploy (`--env`) - one the configuration declares,
 `staging` or `production`.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.files?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Destination → source, both relative to the package:
`{ "dist/config.json": "deploy/cloudflare/config.json" }`. A source may be a file of any kind
or a directory. What a destination held is moved aside and put back once the target is done, so
each target sees only its own files.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.kind`

</td>
<td>

`public`

</td>
<td>

`"pages"` \| `"workers"`

</td>
<td>

`undefined`

</td>
<td>

What the package deploys as: `"pages"` - a directory of static files uploaded to a Pages
project (`wrangler pages deploy`) - or `"workers"` - a Worker, static assets included, as its
own wrangler configuration describes it (`wrangler deploy`).

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.project?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Pages: the project to deploy to. Required for `"pages"`.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.variables?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Workers: variables the Worker reads from `env` at run time (`--var NAME:value`), over the
 configuration's own `vars`. Not for secrets - they show in the dashboard; those are
 `wrangler secret`'s. Pages takes none from the command line: a file through `files` instead.

</td>
</tr>
<tr>
<td>

`config.publish.cloudflare.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.publish.docker?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Required once `"docker"` is one of a package's `publish.target`s - `publish --target docker`
 errors clearly on a package that opts in here but leaves this out.

</td>
</tr>
<tr>
<td>

`config.publish.docker.after?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run after publishing succeeded.

</td>
</tr>
<tr>
<td>

`config.publish.docker.architectures?`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

`undefined`

</td>
<td>

The architectures to build for - `docker buildx build --platform`. Default `["linux/amd64"]`.

</td>
</tr>
<tr>
<td>

`config.publish.docker.before?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list.

</td>
</tr>
<tr>
<td>

`config.publish.docker.buildArgs?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

`docker buildx build --build-arg <name>=<value>` entries - a value of exactly `"$NAME"`
 expands to `process.env.NAME` at build time (e.g. to pass a CI secret through).

</td>
</tr>
<tr>
<td>

`config.publish.docker.buildContexts?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Named `docker buildx build --build-context <name>=<path>` entries, keyed by name - each
 path is relative to the package's own directory (or absolute).

</td>
</tr>
<tr>
<td>

`config.publish.docker.cache?`

</td>
<td>

`public`

</td>
<td>

 \| \{ `from?`: `string` \| `string`[]; `to?`: `string` \| `string`[]; \} \| \{ `from?`: `string` \| `string`[]; `to?`: `string` \| `string`[]; \}

</td>
<td>

`undefined`

</td>
<td>

`--cache-from` / `--cache-to` - where the build reads and writes its layer cache
 (`type=gha` on GitHub Actions). Each a single value or a list.

</td>
</tr>
<tr>
<td>

`config.publish.docker.cwd?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Build `cwd` override, relative to the repository root - only needed when the Dockerfile's
 own `COPY`/`ADD` paths expect something other than the package's own directory (rare).

</td>
</tr>
<tr>
<td>

`config.publish.docker.dockerfile?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Relative to the package's own directory. Default `"Dockerfile"`.

</td>
</tr>
<tr>
<td>

`config.publish.docker.files?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Destination → source, both relative to the package:
`{ "dist/config.json": "deploy/cloudflare/config.json" }`. A source may be a file of any kind
or a directory. What a destination held is moved aside and put back once the target is done, so
each target sees only its own files.

</td>
</tr>
<tr>
<td>

`config.publish.docker.image`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

DockerHub image name/repository - bare (e.g. `"my-app"`) to be prefixed with
 `--docker-namespace`/`DOCKERHUB_NAMESPACE`, or already-namespaced (contains a `/`) to use
 verbatim.

</td>
</tr>
<tr>
<td>

`config.publish.docker.labels?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

`docker buildx build --label` entries - labels on the image beside the Dockerfile's own.

</td>
</tr>
<tr>
<td>

`config.publish.docker.readme?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

A file (relative to the package's own directory) whose contents become the DockerHub repo's
 full description, if present. Default `"DOCKER_README.md"`.

</td>
</tr>
<tr>
<td>

`config.publish.docker.secrets?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

`docker buildx build --secret` entries, keyed by the secret's id: a build-time value the image's
layers never record, where a `buildArgs` value is visible in its history. `"$NAME"` takes it
from `process.env.NAME`; anything else is a file, relative to the package. A Dockerfile reads
one with `RUN --mount=type=secret,id=<id>`.

</td>
</tr>
<tr>
<td>

`config.publish.docker.tags?`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

`undefined`

</td>
<td>

Tags pushed besides the version's own and its floating one (`latest`, or a prerelease's
 identifier) - `"${{ semver.major(pkg.version) }}"` for a major line.

</td>
</tr>
<tr>
<td>

`config.publish.docker.target?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

`docker buildx build --target` - the stage of a multi-stage Dockerfile that becomes the image.

</td>
</tr>
<tr>
<td>

`config.publish.docker.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.publish.npm?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

The `npm` target's block, named after the target exactly as the core's `docker` one is.

</td>
</tr>
<tr>
<td>

`config.publish.npm.after?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run after publishing succeeded.

</td>
</tr>
<tr>
<td>

`config.publish.npm.before?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list.

</td>
</tr>
<tr>
<td>

`config.publish.npm.directory?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

Where this package's publishable output lives, relative to its own directory (e.g.
 `"build"`). Per-package cascaded, so a root `"[*]"` block can say it once for the whole
 repository instead of repeating `publishConfig.directory` in every `package.json` - which
 still wins when a package declares it, being the more specific statement.

 Publishing from such a directory means the manifest there is **generated by `publish`**,
 from the package's own - see `PublishService`. There is nothing to configure about it.

</td>
</tr>
<tr>
<td>

`config.publish.npm.files?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Destination → source, both relative to the package:
`{ "dist/config.json": "deploy/cloudflare/config.json" }`. A source may be a file of any kind
or a directory. What a destination held is moved aside and put back once the target is done, so
each target sees only its own files.

</td>
</tr>
<tr>
<td>

`config.publish.npm.latestPrereleases?`

</td>
<td>

`public`

</td>
<td>

`string`[]

</td>
<td>

`undefined`

</td>
<td>

The prerelease identifiers that are **not previews** for this package - a version on one of
them publishes to `latest` like a release, instead of under a dist-tag of its own.

For a package whose every release is a prerelease by design: `["rev"]` publishes
`4.13.3-rev.9` to `latest`, while a `4.14.0-beta.0` of the same package keeps its own `beta`
tag. Pairs with `.rmanrc "version.preid"`.

**Example**

```ts
["rev"]
```

</td>
</tr>
<tr>
<td>

`config.publish.npm.staged?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`undefined`

</td>
<td>

Publish into npm's **staging queue** (`npm stage publish`) instead of straight to the
registry: the version is held pending until a maintainer approves it with `npm stage approve`,
which is the step that carries the 2FA challenge.

Per package like every other key here, so a repository can stage the one package that matters
and publish the rest directly.

Requires npm 11.15.0 or later and Node 22.14.0 or later on whatever runs the publish. rman
does not check either; an older npm fails with its own "Unknown command: stage".

</td>
</tr>
<tr>
<td>

`config.publish.npm.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.publish.skip?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.publish.spm?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

`"spm"`'s settings - who may see the package, and which registry. Both optional.

</td>
</tr>
<tr>
<td>

`config.publish.spm.access?`

</td>
<td>

`public`

</td>
<td>

`"public"` \| `"private"`

</td>
<td>

`undefined`

</td>
<td>

Who may see the package: `"public"` or `"private"`. spm's own default - a new package is
 private - applies when unset. `--spm-access` overrides it.

</td>
</tr>
<tr>
<td>

`config.publish.spm.after?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run after publishing succeeded.

</td>
</tr>
<tr>
<td>

`config.publish.spm.before?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Run before publishing - `npx spm verify`, `npm run lint`. A string, a function, or a list.

</td>
</tr>
<tr>
<td>

`config.publish.spm.files?`

</td>
<td>

`public`

</td>
<td>

 \| `Record`\<`string`, `string`\> \| \{ \[`key`: `string`\]: `string`; \}

</td>
<td>

`undefined`

</td>
<td>

Destination → source, both relative to the package:
`{ "dist/config.json": "deploy/cloudflare/config.json" }`. A source may be a file of any kind
or a directory. What a destination held is moved aside and put back once the target is done, so
each target sees only its own files.

</td>
</tr>
<tr>
<td>

`config.publish.spm.registry?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

The registry's address. spm's own default - `SB_REGISTRY_URL`, else registry.syncbridge.io -
 applies when unset. `--spm-registry` overrides it.

</td>
</tr>
<tr>
<td>

`config.publish.spm.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.publish.target?`

</td>
<td>

`public`

</td>
<td>

`string`[] \| `string`[]

</td>
<td>

`...`

</td>
<td>

Filled in from the registry: `--target` can only offer what this repository installed.

</td>
</tr>
<tr>
<td>

`config.publish.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

`config.publishTargets?`

</td>
<td>

`public`

</td>
<td>

 \| [`PublishTargetEntry`](../type-aliases/PublishTargetEntry.md) \| [`PublishTargetEntry`](../type-aliases/PublishTargetEntry.md)[]

</td>
<td>

`undefined`

</td>
<td>

Publish targets this repository has - where a package's artifact ships. An instance, or a glob
naming `.js` modules that `export default` one.

The same two forms as `plugins` and `commands`. rman's own `docker` target is built in; the
`node` built-in contributes `npm`.

Always appends. **Root level only, like `plugins`**; `commands` is the one of the three that is
read at any level.

</td>
</tr>
<tr>
<td>

`config.run?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Keyed by npm script name (e.g. `"build"`, `"lint"`, `"test"`). A bare string (or array of
 them) is shorthand for `{ exec: ... }` - `test: "mocha"` and `test: { exec: "mocha" }` mean
 exactly the same thing, and a bare function is the same shorthand for a function step.

</td>
</tr>
<tr>
<td>

`config.skip?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`undefined`

</td>
<td>

Leave this package alone: **every command that acts on packages skips it** - `run`/`build`/
`test`, `exec`, `clean`, `publish`, `version`, `changelog`. Per-package cascaded, so a root
`"[selector]"` block can say it for several at once.

For when only one command should stop: `run.<script>.skip` for a single script, `publish.skip`
for "never distributed, by any target" (which `changelog` also reads).

**The commands that *report* ignore it** - `list` still shows the package. `changed` follows
`version`.

</td>
</tr>
<tr>
<td>

`config.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read - a name for something the config would otherwise repeat:

```yaml
vars:
  outDir: build
  image: 'panates/${{ pkg.basename }}'
"[*]":
  publish:
    npm:
      directory: '${{ vars.outDir }}'
```

Any shape, and the values may themselves be expressions - they are evaluated for the package
reading them, so one `vars.image` gives each package its own.

Like any unmarked key it reaches this directory and every package below it. A package (or a
`"[selector]"` block) overrides it **per key**, so redefining one var keeps the rest.

</td>
</tr>
<tr>
<td>

`config.version?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.after?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Same, after it (`postversion` in a Node repository).

</td>
</tr>
<tr>
<td>

`config.version.before?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Same, before the write (`preversion` in a Node repository).

</td>
</tr>
<tr>
<td>

`config.version.cascade?`

</td>
<td>

`public`

</td>
<td>

`"dependents"` \| `"group"` \| `"changed"`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.changelog?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.commitMessage?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.dependentRanges?`

</td>
<td>

`public`

</td>
<td>

`"rewrite"` \| `"keep"`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.exec?`

</td>
<td>

`public`

</td>
<td>

 \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \} \| ( \| `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md) \| \{ `command?`: `string` \| [`RunStepFn`](../type-aliases/RunStepFn.md); `if?`: `string` \| [`RunConditionFn`](../type-aliases/RunConditionFn.md); `topo?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Command(s) run at the version write itself, when the package does not declare a hook for that
 slot of its own (`version` in a Node repository's `package.json#scripts`, whatever a plugin's
 step source answers elsewhere - the package's own declaration wins, as in `run`). An array
 runs them in sequence. `${{ pkg.targetVersion }}` is bound here and in the two below, and
 nowhere else.

 A `RunStepFn` runs in place of a shell command - but note that `${{ pkg.targetVersion }}` is a
 *string* substitution, so a function reads the written version off `pkg` instead.

</td>
</tr>
<tr>
<td>

`config.version.preid?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

Makes the bump a prerelease with this identifier - as a flag for one prerelease, or as
 `.rmanrc "version.preid"` for a repository that releases on a prerelease line for good
 (`4.13.3-rev.N`). Every member of a group has to agree on it.

</td>
</tr>
<tr>
<td>

`config.version.releaseTagPattern?`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.skip?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

Whether this package takes a version at all. Unset, a package kept out of publishing
 (`publish.skip`, or private) is left out; `true` leaves out one that publishes, `false`
 versions one that does not.

</td>
</tr>
<tr>
<td>

`config.version.stamp?`

</td>
<td>

`public`

</td>
<td>

 \| [`VersionStampEntry`](../type-aliases/VersionStampEntry.md) \| [`VersionStampEntry`](../type-aliases/VersionStampEntry.md)[] \| \{ `constant?`: `string`; `file`: `string`; `optional?`: `boolean`; \} \| ( \| `string` \| \{ `constant?`: `string`; `file`: `string`; `optional?`: `boolean`; \})[]

</td>
<td>

`undefined`

</td>
<td>

Files whose hard-coded version is rewritten to the version being written, in the same commit
 as the bump - paths relative to the package's own directory (e.g. `["src/constants.ts"]`).
 Per-package cascaded; a listed file a package doesn't have is a silent no-op, so one `"[*]"`
 declaration covers a repo where only some packages carry one. A file that *exists* and holds
 nothing rewritable is an error instead - unless the entry is `{ file, optional: true }`, which
 is how a shared preset says "stamp it where there is one".

</td>
</tr>
<tr>
<td>

`config.version.stampDockerfile?`

</td>
<td>

`public`

</td>
<td>

`boolean`

</td>
<td>

`...`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`config.version.vars?`

</td>
<td>

`public`

</td>
<td>

`object`

</td>
<td>

`undefined`

</td>
<td>

Values for `${{ vars.* }}` to read, for this node and everything under it.

</td>
</tr>
<tr>
<td>

<a id="property-cwd"></a> `cwd`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

`dirname`

</td>
<td>

The directory `Repository.create()` was actually invoked from - unlike `dirname` (the
 resolved repository root, possibly several levels up), this is where the user's shell
 really was. Used by `currentPackage` to scope commands to "the package I'm standing in".

</td>
</tr>
<tr>
<td>

<a id="property-dependencies"></a> `dependencies`

</td>
<td>

`public`

</td>
<td>

[`Package`](Package.md)[]

</td>
<td>

`[]`

</td>
<td>

In-repo packages this one depends on - **the full transitive closure**, not just its direct
dependencies (see `Repository._updateDependencies`). References, not names: compare by
identity.

</td>
</tr>
<tr>
<td>

<a id="property-dirname"></a> `dirname`

</td>
<td>

`readonly`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-manifest"></a> `manifest`

</td>
<td>

`public`

</td>
<td>

[`Manifest`](../interfaces/Manifest.md)

</td>
<td>

`undefined`

</td>
<td>

This package's identity, read by the manifest provider of the platform that claimed its directory.
`manifest.raw` is the whole document, for a command that knows its own ecosystem.

</td>
</tr>
<tr>
<td>

<a id="property-manifestfilename"></a> `manifestFileName`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

The file the manifest was read from, absolute - for a command that has to say which file it
 changed (a commit's path list). Empty when no provider recognized this directory.

</td>
</tr>
<tr>
<td>

<a id="property-monorepo"></a> `monorepo`

</td>
<td>

`readonly`

</td>
<td>

`boolean`

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-packages"></a> `packages`

</td>
<td>

`readonly`

</td>
<td>

[`Package`](Package.md)[]

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-parent"></a> `parent?`

</td>
<td>

`readonly`

</td>
<td>

[`Package`](Package.md)

</td>
<td>

`undefined`

</td>
<td>

The package whose directory contains this one - the repository root for an ordinary member, and
a genuine enclosing package for one nested inside another (which `Repository.currentPackage`
already has to reason about). `undefined` for the root itself, which nothing contains.

Non-enumerable, unlike `children`, so a walk or a serialization follows the tree downwards
only.

</td>
</tr>
<tr>
<td>

<a id="property-platform"></a> `platform`

</td>
<td>

`public`

</td>
<td>

[`Platform`](../interfaces/Platform.md)

</td>
<td>

`undefined`

</td>
<td>

**The technology this package belongs to** - the platform whose manifest provider claimed the
directory, or `basePlatform` when none did.

Per package, not per repository: a polyglot monorepo can hold a `node` package beside a `cargo`
one. It also carries the rest of the technology's answers - where its binaries live, where its
scripts come from, how its releases are planned.

</td>
</tr>
<tr>
<td>

<a id="property-rawconfig"></a> `rawConfig`

</td>
<td>

`public`

</td>
<td>

[`RmanConfig`](../interfaces/RmanConfig.md)

</td>
<td>

`{}`

</td>
<td>

The same config **before** interpolation - every `${{ ... }}` and every value function still as
the author wrote it.

`Workspace` produces this when it cascades the directory chain; `Repository` evaluates it into
[config](Package.md#property-config). Read `config` unless you specifically want the unevaluated text.

</td>
</tr>
<tr>
<td>

<a id="property-repository"></a> `repository`

</td>
<td>

`public`

</td>
<td>

`Repository`

</td>
<td>

`undefined`

</td>
<td>

The repository this package belongs to - so anything holding a package can reach the whole
picture (its siblings, the root's config, git) without being handed it separately.

Assigned by `Repository.create`, not by the constructor; a repository's own is itself.
Non-enumerable, so it does not appear in `Object.keys`, spreads or `JSON.stringify`.

</td>
</tr>
<tr>
<td>

<a id="property-rootpackage"></a> `rootPackage`

</td>
<td>

`readonly`

</td>
<td>

[`Package`](Package.md)

</td>
<td>

`undefined`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-selector"></a> `selector`

</td>
<td>

`public`

</td>
<td>

`string`

</td>
<td>

`undefined`

</td>
<td>

**What addresses this package**: what a `.rmanrc "[glob]"` block and `--scope`/`--ignore` match
against, and what must be unique within the repository.

Three sources, first one that answers:

1. the package's own `.rmanrc "name"` - the repository assigning one;
2. its platform's `manifestProvider.selector`;
3. the manifest's own `name`, which is the default that answer falls back to.

Not the same as `name`, which is what the package calls itself in its manifest. A glob never
matches the root in a monorepo; the root is addressed as `/`.

Assigned by `Repository.create`, which is what has the config; a bare `new Package(dir, app)`
gets [platformSelector](Package.md#platformselector), which is sources 2 and 3 with no config to consult.

</td>
</tr>
<tr>
<td>

<a id="property-versionscheme"></a> `versionScheme`

</td>
<td>

`public`

</td>
<td>

[`VersionScheme`](VersionScheme.md)

</td>
<td>

`semverScheme`

</td>
<td>

How this package's versions are numbered - `pkg.versionScheme.next(pkg.version, 'minor')`.

Comes from the same provider that read the manifest; defaults to semver. A group must not mix
schemes - `assertOneScheme` refuses it.

</td>
</tr>
</tbody>
</table>

## Accessors

### basename

#### Get Signature

```ts
get basename(): string;
```

##### Returns

`string`

#### Inherited from

[`Package`](Package.md).[`basename`](Package.md#basename)

***

### currentPackage

#### Get Signature

```ts
get currentPackage(): Package | undefined;
```

The package whose own directory contains `cwd` (the deepest match, so a package nested
inside another's directory resolves to the innermost one) - or `undefined` when `cwd` *is*
the repository root itself, or isn't inside any known package (e.g. a non-monorepo checkout,
or a stray directory the workspace glob doesn't cover).

##### Returns

[`Package`](Package.md) \| `undefined`

***

### dependencyCycles

#### Get Signature

```ts
get dependencyCycles(): readonly (readonly string[])[];
```

Every dependency cycle in the repository, each a path of package names returning to its start.
Empty when the graph can be ordered.

A cycle is not an error on its own - `list`, `info` and `config` answer perfectly well without
an order, and refusing them would take away the commands you would use to find the cycle. It
becomes one where something actually needs the order: see `getPackages({ toposort: true })`.

##### Returns

readonly (readonly `string`[])[]

***

### isPrivate

#### Get Signature

```ts
get isPrivate(): boolean;
```

##### Returns

`boolean`

#### Inherited from

[`Package`](Package.md).[`isPrivate`](Package.md#isprivate)

***

### isRoot

#### Get Signature

```ts
get isRoot(): boolean;
```

Whether this is the repository's **own root package** - what `--scope /` and `.rmanrc`'s
`"[/]"` both select.

**By directory, and deliberately not by name or by identity.** The documented rule is that the
root package is the one whose directory *is* the repository root, because a name can be
anything - and identity (`this === repository.rootPackage`) is not equivalent either:
`Repository extends Package` while holding a separate `rootPackage` instance for the same
directory, so a comparison by reference answers `false` for one of the two objects that are
both, truthfully, the root.

`false` before `Repository.create` has assigned `repository` - a bare `new Package(dir, app)`
(which the test fixtures build) belongs to no repository yet, so there is no root for it to be.

##### Returns

`boolean`

#### Inherited from

[`Package`](Package.md).[`isRoot`](Package.md#isroot)

***

### name

#### Get Signature

```ts
get name(): string;
```

##### Returns

`string`

#### Inherited from

[`Package`](Package.md).[`name`](Package.md#name)

***

### provider

#### Get Signature

```ts
get provider(): string;
```

**Which ecosystem this package belongs to** - `'node'` for one the `node` built-in read. Empty when
no platform claimed the directory.

The escape hatch for code that legitimately knows one technology: `if (pkg.provider === 'node')`
before reaching into `manifest.raw` for something only npm has.

Not a union type on purpose: the set of ecosystems is whatever the repository's `platforms`
contribute, so narrowing it here would mean the core listing platforms it cannot know about.

##### Returns

`string`

#### Inherited from

[`Package`](Package.md).[`provider`](Package.md#provider)

***

### version

#### Get Signature

```ts
get version(): string;
```

##### Returns

`string`

#### Inherited from

[`Package`](Package.md).[`version`](Package.md#version)

## Methods

### configScope()

```ts
configScope(pkg, options?): ConfigScope;
```

The scope a `${{ ... }}` expression is evaluated against for `pkg`, optionally with the version
a run is about to write bound into it as `pkg.targetVersion`.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`pkg`

</td>
<td>

[`Package`](Package.md)

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

\{ `targetVersion?`: `string`; \}

</td>
</tr>
<tr>
<td>

`options.targetVersion?`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`ConfigScope`](../interfaces/ConfigScope.md)

***

### getPackage()

```ts
getPackage(name): Package | undefined;
```

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`name`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Package`](Package.md) \| `undefined`

***

### getPackages()

```ts
getPackages(options?): Package[];
```

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`options?`

</td>
<td>

\{ `scope?`: `string` \| `string`[]; `toposort?`: `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.scope?`

</td>
<td>

`string` \| `string`[]

</td>
</tr>
<tr>
<td>

`options.toposort?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Package`](Package.md)[]

***

### listStatus()

```ts
listStatus(options?): Promise<Record<string, PackageStatus>>;
```

Reports each package's git change status. `dirty` (uncommitted local
changes) is always checked first, regardless of `hash` - a file can be
dirty no matter what it's being compared against. Once a package isn't
dirty, the reference point decides the rest: without `hash`, `committed`
means committed but not yet in the upstream branch; with `hash`, `changed`
means it differs from that commit. Otherwise a package is `clean`.

**Keyed by `Package.selector`**, which is what addresses a package.

**`includeRoot` is opt-in.** The root's directory contains every other package, so it reports
`dirty` whenever *anything* in the repository is dirty.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`options?`

</td>
<td>

\{ `hash?`: `string`; `includeRoot?`: `boolean`; \}

</td>
</tr>
<tr>
<td>

`options.hash?`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options.includeRoot?`

</td>
<td>

`boolean`

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`Record`\<`string`, [`PackageStatus`](../namespaces/Repository/type-aliases/PackageStatus.md)\>\>

***

### platformSelector()

```ts
platformSelector(): string;
```

What this package's **platform** says addresses it, before any config is consulted - the
 manifest's own name when the platform has no opinion, and the directory when it has no name
 either (which is unique among siblings and is all there is to go on).

#### Returns

`string`

#### Inherited from

[`Package`](Package.md).[`platformSelector`](Package.md#platformselector)

***

### reloadManifest()

```ts
reloadManifest(): Manifest;
```

Re-reads from disk - for a command that has just written the manifest itself and wants the
package to agree with the file again. Reads through this package's own platform's provider,
like the constructor, and returns the new manifest.

#### Returns

[`Manifest`](../interfaces/Manifest.md)

#### Inherited from

[`Package`](Package.md).[`reloadManifest`](Package.md#reloadmanifest)

***

### resolveDeclaredPackage()

```ts
resolveDeclaredPackage(entry): Package | undefined;
```

The package a config entry names - its name, else a directory relative to the repository root
- or `undefined`. How `dependencies` and `carries` entries are read.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`entry`

</td>
<td>

`string`

</td>
</tr>
</tbody>
</table>

#### Returns

[`Package`](Package.md) \| `undefined`

***

### writeManifest()

```ts
writeManifest(): string[];
```

Writes the manifest back through its platform, and returns the absolute paths of any other
 files that wrote alongside it (see `ManifestProvider.write`).

#### Returns

`string`[]

#### Inherited from

[`Package`](Package.md).[`writeManifest`](Package.md#writemanifest)

***

### create()

```ts
static create(root?, options?): Promise<Repository>;
```

Opens the repository containing `root` (default: the current directory).

Two steps, in this order because the second needs the first:

1. **Find the root** without knowing any ecosystem - see `Workspace.findRoot`. It cannot be
   otherwise: the platforms that know what a package is are named in the config file this
   step is looking for.
2. **Walk down from the root** (`Workspace.create`): read each directory's config, which
   registers the platforms and plugins it names, let the platform that claims the directory
   say where its child packages are, and repeat for each child. A root no platform gives
   children to is a repository that is itself the one package.

**A repository no technology recognizes has no packages beyond itself.** rman's own presets
are laid under every root (see `DEFAULT_PRESETS`), so a plain Node repository needs no config
file to say so; anything else arrives through `extends` or `platforms`. `options.presets`
replaces that list - `[]` for none.

#### Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`root?`

</td>
<td>

`string`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

\{ `app?`: [`RmanApplication`](RmanApplication.md); `deep?`: `number`; `onMissingExtends?`: (`target`, `from`) => `void`; `presets?`: readonly `string`[]; \}

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.app?`

</td>
<td>

[`RmanApplication`](RmanApplication.md)

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.deep?`

</td>
<td>

`number`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`options.onMissingExtends?`

</td>
<td>

(`target`, `from`) => `void`

</td>
<td>

See `ConfigReader`'s constructor: an `extends` package that cannot be found is reported
 here and left out, rather than failing the read.

</td>
</tr>
<tr>
<td>

`options.presets?`

</td>
<td>

readonly `string`[]

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`Repository`\>
