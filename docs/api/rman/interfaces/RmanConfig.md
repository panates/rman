[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RmanConfig

# RmanConfig

The shape of `.rmanrc`/`.rmanrc.yml`/`.rmanrc.cjs`/`.mjs`/`.js` (and `package.json`'s own
`"rman"` key). A directory declares at most one of them: two config files in one directory are
an error naming both. Every field is optional and cascades from the repository root down to each
package's own directory.

A bare `.rmanrc` is JSON, `.rmanrc.yml` is YAML, and the three module forms are loaded as
CommonJS or ESM. A module may export a function instead of the object; rman calls it (and awaits
it) and uses what it returns.
Purely a typing aid - never read by rman itself, which only ever sees the plain JS object a
config file exports.

`RmanConfigKeys` holds the keys no command owns; `CommandConfigs` is what every command
contributes its own keys into (see `CommandContribution`).

This is the type a config *author* writes: a value may be written as a **function**, which rman
calls while the config resolves. `ResolvedConfig`, derived from it, is what a *reader* of
`pkg.config` gets. Every option a command declares may be written as a function (see
`CommandConfigFromMetadata`).

## Extends

- [`RmanConfigKeys`](RmanConfigKeys.md)
- [`CommandConfigs`](../namespaces/RmanConfig/interfaces/CommandConfigs.md)

## Extended by

- [`RmanNodeConfig`](RmanNodeConfig.md)

## Indexable

```ts
[selector: `[${string}]`]: RmanConfig
```

Config for a **narrower audience**, keyed by a `"[selector]"` naming it - `"[/]"` for the root
package alone, `"[*]"` for the packages below this directory, `"[*-dialect]"` for a glob over
their names, `"[pkg-a]"` for one. Everything else in this object reaches this directory *and*
every package under it, so a selector is how a statement stops being everyone's.

In a monorepo a glob never matches the root, which is nobody's child - `"[/]"` addresses it.
In a single-package repository the root is the one package, so `"[*]"` reaches it too.

`"[platform:node]"` (or `"[platform:node,cargo]"`) speaks for every package of those
technologies, by `Platform.name`, the root included. A package no technology claimed matches
no platform block. `"[ws:*]"` and `"[workspace:*]"` are accepted and mean exactly `"[*]"`.

```yaml
# the repository root's own .rmanrc.yml
"[/]":
  run:
    build:
      before: node support/generate.cjs   # a repo-wide bookend, run once at the root
"[*]":
  run:
    build:
      after: node ../../support/postbuild.cjs   # run in each package's own directory
```

In YAML the quotes are **required**: a bare `[*]` parses as a flow sequence, and `*` as an
alias indicator. Precedence: the unmarked keys first, then these blocks **in the order they
were written** - later wins. A directory level closer to the package wins over all of them.

Recursive: whatever a `.rmanrc` may say about its own package it may say here about the ones
it names - nested selectors included. **Nesting is an AND**: a nested block applies where its
own audience and every audience it sits in all match. It narrows the audience without raising
precedence - blocks are merged depth-first in declaration order, so a later sibling still wins.

Refused when the config loads, naming the file:
- a selector block under a setting (`"[*]" > run > build > "[pkg-*]"`);
- `"[/]"` nested with a glob, either way round, and two platform blocks naming no technology in
  common - pairs that could never match together;
- `platform` inside a nested `"[/]"`, and `platform` or `name` inside a glob block.

Inside `vars`, `plugins`, `platforms`, `commands` and `publishTargets` a bracketed key is data,
not a selector.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-allowbranch"></a> `allowBranch?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Branch globs (micromatch) a command may run on - the others are refused. Unset means every
branch. Read off the repository root only.

Checked by `run`, `build`, `test`, `exec`, `version`, `publish`, `github-release`, and the
`node` built-in's `ci` and `clean`. `--allow-branch` replaces this value when given; the two are
never merged. A detached HEAD, or a directory that is not a git repository, is never refused.

</td>
</tr>
<tr>
<td>

<a id="property-carries"></a> `carries?`

</td>
<td>

`string`[]

</td>
<td>

In-repo packages that go **inside this package's artifact** without being a run-time
dependency of it - a web UI a Docker image copies in through a build context, a directory a
build script bundles. Their changes count as this package's own: `version` bumps it for their
commits, its changelog lists them, and a publish target refuses to ship it while they have
uncommitted changes.

Each entry is a package **name, or a repository-relative directory**, as in `dependencies`. An
entry naming no package is an error. A listed package is carried even when it takes a version
of its own.

**Example**

```json
{ "carries": ["@acme/web-ui"] }
```

</td>
</tr>
<tr>
<td>

<a id="property-changelog"></a> `changelog?`

</td>
<td>

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & [`ChangelogExtraKeys`](ChangelogExtraKeys.md)\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-clean"></a> `clean?`

</td>
<td>

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & [`CleanExtraKeys`](CleanExtraKeys.md)\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-commands"></a> `commands?`

</td>
<td>

 \| [`CommandEntry`](../type-aliases/CommandEntry.md) \| [`CommandEntry`](../type-aliases/CommandEntry.md)[]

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

<a id="property-dependencies"></a> `dependencies?`

</td>
<td>

`string`[]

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

<a id="property-deps"></a> `deps?`

</td>
<td>

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & [`DepsExtraKeys`](DepsExtraKeys.md)\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-extends"></a> `extends?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Configs to inherit from, merged **underneath** this one - a shared package
(`"@panates/rman-monorepo"`), one of rman's own presets (`"rman:node"`), a relative path, or
an array applied in declaration order, later entries winning.

A bare name resolves through *this* file's own `node_modules`, so a subpath works too. The
target may be YAML, JSON, or a module exporting a config via `defineConfig` - ESM or CommonJS
(`.mjs`, `.cjs`, or a `.js` read as its nearest `package.json` says). It may itself `extends`
another; a cycle is an error naming the chain.

**A key set to `null` in this file keeps the inherited value** rather than clearing it - the
merge skips `null` and `undefined`. In YAML that is a key with nothing after it (`run:`).
`extends` itself must be a non-empty string or a list of them; anything else is an error.

**A target that cannot be found**: a relative or absolute path that does not exist is always
an error. A package or `rman:` preset that does not resolve is an error too, unless the caller
passed `onMissingExtends` to `Repository.create`; then it is reported there and left out. The
CLI passes one: it lists the missing presets, goes on under `--yes`, asks on a terminal, and
fails with no terminal to ask on (CI) unless `--yes` was given.

Top level only: a `"[selector]"` block naming one is an error rather than a no-op.

An inherited unmarked key behaves exactly as one written in this file: it reaches this
directory and every package below it. So the same base inherited by the root is the
repository's baseline, and inherited by a package's own `.rmanrc` is that package's. A base
that must always mean the root writes `"[/]"`.

</td>
</tr>
<tr>
<td>

<a id="property-githubrelease"></a> `githubRelease?`

</td>
<td>

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<\{ `assets?`: [`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`[]\>; `draft?`: [`ConfigValue`](../type-aliases/ConfigValue.md)\<`boolean`\>; `latest?`: [`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>; `perGroup?`: [`ConfigValue`](../type-aliases/ConfigValue.md)\<`boolean`\>; `prerelease?`: [`ConfigValue`](../type-aliases/ConfigValue.md)\<`boolean`\>; `repository?`: [`ConfigValue`](../type-aliases/ConfigValue.md)\<`string`\>; \}\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-group"></a> `group?`

</td>
<td>

`string` \| `boolean`

</td>
<td>

The version group this package releases with. Per-package cascaded.

- `true`, unset or `''` - the repository's default group.
- a name - joins the other packages naming the same group. At most 15 characters: a letter or
  digit, then letters, digits, `.`, `-` and `_`. Any other name is an error when a command reads
  the group, since `changelog.groupBy: 'group'` writes it into a file name.
- `false` - a group of its own: the package versions independently.

</td>
</tr>
<tr>
<td>

<a id="property-ignorebranch"></a> `ignoreBranch?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

Branch globs (micromatch) a command refuses to run on. Unset means none. Read off the
repository root only, by the same commands as `allowBranch`. `--ignore-branch` replaces this
value when given. A branch must pass both keys.

</td>
</tr>
<tr>
<td>

<a id="property-loglevel"></a> `logLevel?`

</td>
<td>

`"silent"` \| `"error"` \| `"info"` \| `"verbose"`

</td>
<td>

The default verbosity of every command - `info` when unset. Read off the repository root
only. `--log-level` wins when given, and a value that is not one of the four is ignored (the
default `info` applies). Also the fallback for `run.<script>.logLevel`.

</td>
</tr>
<tr>
<td>

<a id="property-name"></a> `name?`

</td>
<td>

`string`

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

<a id="property-packagemanager"></a> `packageManager?`

</td>
<td>

[`PackageManagers`](PackageManagers.md)

</td>
<td>

Which package manager each technology uses, keyed by `Platform.name` - `{ node: 'pnpm' }`.
Cascades per package. A technology with no choice to make (Cargo has `cargo`) adds no entry.

Under the `node` built-in, `packageManager.node` is `'npm'`, `'yarn'`, `'pnpm'` or `'bun'`.
The order is: `--package-manager` when given, then this entry, then the lockfile nearest the
package (its own directory, then each one up to the repository root), then `npm`. Two package
managers' lockfiles in that nearest directory are an error. `ci`, `install` and `info` read the
root's entry, `publish` each package's own. `deps` is the exception: it uses the root's
lockfile first and this entry only when there is no lockfile, or two. The old bare string
(`packageManager: pnpm`) is an error naming the spelling to use.

An entry for a technology the repository does not load is ignored, so one shared preset can
name several.

</td>
</tr>
<tr>
<td>

<a id="property-packages"></a> `packages?`

</td>
<td>

`string` \| `string`[]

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

<a id="property-platform"></a> `platform?`

</td>
<td>

`string`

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

<a id="property-platforms"></a> `platforms?`

</td>
<td>

 \| `string` \| [`Platform`](Platform.md) \| (`string` \| [`Platform`](Platform.md))[]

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

<a id="property-plugins"></a> `plugins?`

</td>
<td>

`string` \| [`Plugin`](Plugin.md) \| (`string` \| [`Plugin`](Plugin.md))[]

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

**Always appends** across layers: a closer config adds plugins, never removes one.

**Root level only**: an entry in a package's own `.rmanrc` is never seen.

</td>
</tr>
<tr>
<td>

<a id="property-publish"></a> `publish?`

</td>
<td>

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & [`PublishExtraKeys`](PublishExtraKeys.md)\>

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

<a id="property-publishtargets"></a> `publishTargets?`

</td>
<td>

 \| [`PublishTargetEntry`](../type-aliases/PublishTargetEntry.md) \| [`PublishTargetEntry`](../type-aliases/PublishTargetEntry.md)[]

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

<a id="property-run"></a> `run?`

</td>
<td>

[`RunConfig`](../namespaces/RmanConfig/type-aliases/RunConfig.md)

</td>
<td>

Keyed by npm script name (e.g. `"build"`, `"lint"`, `"test"`). A bare string (or array of
 them) is shorthand for `{ exec: ... }` - `test: "mocha"` and `test: { exec: "mocha" }` mean
 exactly the same thing, and a bare function is the same shorthand for a function step.

</td>
</tr>
<tr>
<td>

<a id="property-skip"></a> `skip?`

</td>
<td>

`boolean`

</td>
<td>

Leave this package alone: **every command that acts on packages skips it** - `run`/`build`/
`test`, `exec`, `clean`, `publish`, `version`, `changelog`. Per-package cascaded, so a root
`"[selector]"` block can say it for several at once.

For when only one command should stop: `run.<script>.skip` for a single script, `publish.skip`
for "never distributed, by any target" (which `changelog` also reads).

**The commands that *report* ignore it** - `list` still shows the package. `changed` follows
`version`.

Applied before `--deps`/`--dependents` expand the selection, so a dependency edge never brings
a skipped package back in.

</td>
</tr>
<tr>
<td>

<a id="property-vars"></a> `vars?`

</td>
<td>

`Record`\<`string`, `unknown`\>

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

`vars` may also be declared inside any nested block (`run.vars`, `run.build.vars`) to scope
that subtree - see `ScopedVars`. It is reserved at every level, so no script can be called
`vars`.

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version?`

</td>
<td>

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & [`VersionExtraKeys`](VersionExtraKeys.md)\>

</td>
<td>

&hyphen;

</td>
</tr>
</tbody>
</table>
