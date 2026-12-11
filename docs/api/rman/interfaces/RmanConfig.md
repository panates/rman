[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / RmanConfig

# RmanConfig

The shape of `.rmanrc`/`.rmanrc.yml`/`.rmanrc.cjs`/`.mjs`/`.js` (and `package.json`'s own
`"rman"` key). A directory declares at most one of them. Every field is optional and cascades
from the repository root down to each package's own directory.
Purely a typing aid - never read by rman itself, which only ever sees the plain JS object a
config file exports.

**Two halves, and the split is who declares a key.** `RmanConfigKeys` holds the ones no command
owns; `CommandConfigs` is what every command contributes its own into, from beside the command
(see `CommandContribution`). This used to be two files and two types both called `RmanConfig` -
one for the config shape, one for the command declarations - which is why the package could not
export the second at all.

**This is the type an *author* writes**, and `ResolvedConfig` - derived from it - is what a
*reader* gets. One type could not be both: a value may be written as a **function** here, because
rman calls it while the config resolves, and by the time anything reads `pkg.config` it has
already been called. Answering only the reader's question is what this type used to do, and it
made `docs/rman.md`'s own `changelog: { filePath: ({ vars }) => ... }` a compile error.

**The direction matters, and it was measured the wrong way round first.** Widening this type
while `Package.config` still used it moved the cast to every **read** - six sites broke
(`version.command.ts`, `publish-target.ts`, `changelog.service.ts`, three in
`github-release.service.ts`). The widening was right; leaving the reader on the same name was not.
So the author's view is the declared one and the reader's is computed: see `Resolved`, which also
records the two guards that make a mechanical transform safe here.

**Deriving the other direction is what cannot work, and the reason is this name.** `RmanConfig` is
also a **namespace** (`RmanConfig.CommandConfigs`, `CommandContribution`, …) that the `node` built-in
augments; a `type` alias cannot merge with a namespace, and the resulting circular reference
resolves to `{}` **silently** - measured, every key then read as "does not exist", `vars` and
`run` included. A derived *reader* view needs no such merge, which is why it is the half that is
derived.

Which keys may be written as a function is not a judgement made key by key: every option a
command declares is one, because an option's value is by construction a value rather than a step
(`CommandConfigFromMetadata`). Only the hand-written `Extra` keys are decided individually, since
that is where a step key lives.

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

Recursive, mirroring the schema's own `"$ref": "#"`: whatever a `.rmanrc` may say about its own
package it may say here about the ones it names - nested selectors included. Typed as
`RmanConfig` rather than `unknown` so the contents are actually checked; `unknown` let any
shape through, which is the opposite of the point.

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

&hyphen;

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
entry naming no package is an error.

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

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & `ChangelogExtraKeys`\>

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

[`ConfigBlock`](../namespaces/RmanConfig/type-aliases/ConfigBlock.md)\<`object` & `CleanExtraKeys`\>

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

**Where a command comes from, whoever ships it.** A repository writing one of its own, and a
package contributing three, reach yargs by this one key - so there is one source of
non-built-in commands and one precedence slot. `.rman/*.{js,mjs,cjs}` is simply this key's
default value rather than a second mechanism beside it, and a package needs no plugin to
contribute a command: a plugin is a *technology*, and a command is not one.

**A relative glob is anchored to the file that declared it**, not to the repository root (see
`anchorContributions`), so a shared config can ship commands with `commands: './commands/*.js'`
and have it mean its own directory.

**Always appends** (`ALWAYS_APPEND`), like the other two contribution keys and for the same
reason: naming a directory of your own never means "and stop loading the ones my shared config
ships". It follows that a closer layer cannot *un*-say one.

**Trap: a glob replaces the `.rman/` default and an instance does not.** The default applies
only when *no* glob was declared anywhere - the key appends onto other layers, not onto a
built-in fallback - so a shared config shipping its commands by glob silently takes the
`.rman/` directory away from every repository inheriting it. Measured both ways on the same
pair of repositories: with the shared config declaring instances, the consumer's own
`.rman/hello.mjs` is in `rman --help`; with it declaring `'./commands/*.js'`, that command is
simply gone. **A config meant to be inherited should therefore list its commands
individually.**

Declared at any level, unlike `plugins` and `publishTargets`, because by the time this is read
the packages exist - so a package's own `.rmanrc` may contribute one. The commands themselves
are still repository-wide, because there is one command list; a package declaring one is
contributing it to the repository.

A module exports either form: the declarative `app => ({ ... })` factory, which is the one to
write, or the `defineCommand({ ... })` object. **`.ts` is not loadable** - rman imports these in
its own process, with no loader registered - so a TypeScript repository compiles them first or
writes them as `.mjs`.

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

Each entry is a package **name, or a repository-relative directory** - tried in that order. The
path form is not a convenience: a name identifies a package only where the ecosystem guarantees
uniqueness, which npm does and others do not, while a directory is unique by construction. It is
the same reason `Workspace.Layout` carries paths and `Package.dependencies` holds references
rather than names.

**A list, and only a list.** It used to accept a `Record<string, string>` too, documented as "an
explicit name → range map" - and the ranges went nowhere: the one reader took `Object.keys` and
dropped the values. Nor could they ever mean anything here, since the cascade works from groups
and severities, and `Plugin.updateDependencyVersions` rewrites ranges in the
*manifest* - a range declared only in `.rmanrc` has no file to be written to. What this key
states is an **edge**, and an edge needs two ends and nothing else.

**Core, and it has to be**: it is layered on top of whatever `Plugin.readDependencies`
read, and it is the *only* way a repository with no provider at all has a graph - a repo whose
manifests rman cannot read can still state its edges by hand. Moving it to an ecosystem plugin
would take that away from exactly the repositories that need it.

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
(`"@panates/rman-monorepo"`), a relative path, or an array applied in declaration order.

A bare name resolves through *this* file's own `node_modules`, so a subpath works too. The
target may be YAML, JSON, or a module exporting a config via `defineConfig`, and may itself
`extends` another.

Top level only: a `"[selector]"` block naming one is an error rather than a no-op, since
inheritance is a statement about this config and not about the packages a selector names.

Resolved away long before a reader sees one, and kept on this type because `rman config` prints
the object it was resolved from.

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

&hyphen;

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

&hyphen;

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

&hyphen;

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

**The escape hatch for an ecosystem that cannot name a package, and only that.** npm can:
`package.json#name` exists and identifies the package, so a Node repository never writes this.
An ecosystem where a package need not be named, or where the name is an import path nobody
would type after `--scope`, leaves `ManifestProvider.selector` unanswered and the repository
fills it in here.

**It does not rename the package.** `pkg.name` is still what the manifest says, so tags,
changelogs and the registry are untouched - this is an address, and `Package.selector` is where
it lands.

**Unique within the repository, and checked.** Two packages answering to one selector make
`"[that]"` and `--scope that` ambiguous, and the ambiguity is silent: the config reaches both
and `getPackage` returns whichever came first. The error names both directories.

**Cascades like any unmarked key, which for this one is almost always a mistake** - one
declaration above two packages gives them the same address, so the uniqueness check fires and
says so. Declare it in the package's own `.rmanrc`.

**Not inside a `"[glob]"` block**, which is refused rather than ignored: the glob matches the
selector, so a block that sets it would need its own answer to find itself. Read from the
unmarked cascade for the same reason `platform` is - before the package exists.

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

Read from this directory's own config only, never cascaded: a glob is relative to the file that
wrote it, and a parent's list re-read in every child would look for `gateway/gateway`.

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
the repository has available. Which technology a given directory's package belongs to is a
fact about the *package*, and a repository may hold more than one - so this is an ordinary
cascading key, declared wherever the answer changes. **It loads nothing**: a name no
registered platform answers to is an error, and the fix is `platforms` or `extends`.

- **A declaration wins over the guess.** Without it, a directory belongs to the first
  registered platform whose manifest provider recognizes it (`app.platformFor`) - which is a
  reasonable default and is registration order deciding a question about someone's code. Naming
  it takes the answer away from load order.
- **The named platform validates it, and a mismatch is an error.** If it does not recognize the
  directory the declaration is simply untrue, and the alternative is a package reading as
  nameless at `0.0.0` - which looks like a working repository. The message names the file the
  platform looked for.
- **It cascades like any unmarked key**, so one line at the root covers a single-technology
  repository and a package's own `.rmanrc` overrides it for that subtree. `"[/]"` keeps it on
  the root package alone.
- Refused inside a `"[glob]"` block and inside a nested `"[/]"`.

**A plain string, never a `${{ }}` expression.** This is read while the packages are still
being found, so there is no `pkg` for an expression to be about - it is what decides what a
package *is*. An expression here is refused rather than passed through as a literal, which is
what silently happened until it was.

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

**A package name is not one of the forms.** A package's entry point exports an rman *config*,
and a config's way into a repository is `extends`, the key that means "merge this underneath
mine". Naming a package here is refused with a message saying so, rather than half-read.

A plugin that cannot be loaded is an error, not a skip.

**Root level only, and unlike `commands` this is forced rather than chosen**: `loadPlugins`
runs inside `Repository.create` *before* the packages are known, because a plugin's
`getWorkspace` is what finds them - so there are no package configs to read. An entry in a
package's own `.rmanrc` is never seen.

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

The same two forms as `plugins` and `commands`, and for the same reason: a target is a
contribution, so a config declares it rather than a plugin registering it by hand. rman's own
`docker` target is built in; the `node` built-in contributes `npm`.

Always appends. **Root level only, like `plugins` and for the same mechanical reason** - both
are read by `loadPlugins` inside `Repository.create`, before there is a package whose config
could be consulted. `commands` is the one of the three that is read at any level.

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

One standing statement rather than a `skip` invented per command, which is what it was: three
separate keys carried it and none of them meant quite the same thing. The finer-grained ones
remain for when only one command should stop - `run.<script>.skip` for a single script,
`publish.skip` for "never distributed, by any target" (which `changelog` reuses on purpose).

**The commands that *report* deliberately ignore it** - `list` still shows the package, because
it is still in the repository and an inventory hiding part of one is answering a different
question. `changed` follows `version`, since its whole job is to say what `version` would do.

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
