<!-- verified against commit 97c4ef1 (2.47.1) - see ../cli-rman.md for the baseline convention -->

# `rman run <script>`

```
rman run <script> [options...]
```

Runs an npm script (e.g. `build`, `lint`, `test`) in every matching package, in dependency order by
default, with concurrency, bail, and per-package/script `.rmanrc` configuration - including npm's
own `pre<script>`/`post<script>` convention. This is the general-purpose form; [`build`](build.md)
and [`test`](test.md) are just aliases for `run build`/`run test` - unless a command the repository
inherits has taken one of those names, which those two built-ins alone allow.

## Options

Accepts [package filtering](../cli-rman.md#package-filtering) and [branch guard](../cli-rman.md#branch-guard)
options, in addition to:

| Option | Alias | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `--parallel <n>` | - | boolean \| number | CPU count | Max packages built at once: omit/`true` for CPU count (or `.rmanrc run.<script>.concurrency`), a number for that many, `false` to run serially (one at a time). Packages always build in dependency order regardless. |
| `--bail` | - | boolean | `true` | Stop the whole batch on the first failure. Overridable per-package via `.rmanrc run.<script>.bail` - see the precedence note below. |
| `--topo` | - | boolean | `true` | Respect the package dependency graph: a package waits for its dependencies and is skipped if one fails. Set `false` for independent scripts (`lint`, `test`, ...) - order becomes alphabetical and one package's failure never skips another. Overridable per-package via `.rmanrc run.<script>.topo`. |
| `--progress` | - | boolean | `true` | Show the live progress panel (auto-disabled when stdout isn't a TTY, and under the global `--json`). See [The progress panel](#the-progress-panel). Overridable via `.rmanrc run.<script>.progress`. With `--no-progress` nothing is drawn live - no panel and no spinner - and each step's output is printed as plain lines: see [With no progress panel](#with-no-progress-panel). |
| `--changed` | `-c` | boolean | `false` | Only run in packages you have touched but not pushed - uncommitted, or committed and not yet on the upstream branch. Not a release question: after a push nothing counts as changed. For "what needs releasing", see [`version --json`](version.md). |
| `--changed-since <hash>` | - | string | - | Only run in packages that have changed since the given git commit/hash. Falls back to `.rmanrc run.<script>.changedSince` (root-level) when omitted. |
| `--from-root` | `-r` | boolean | `false` | Run across the whole repository even when standing inside one package's own directory (which otherwise scopes the run to just that package, dropping the root pre/post hooks). No effect elsewhere. |

`--changed` and `--changed-since` conflict (pick one).

**Packages that depend on each other are an error, not a silent fallback.** A cycle has no build
order, so the run stops before anything starts and names it:

```
Dependency cycle: @scope/a -> @scope/b -> @scope/a
```

Break it in the manifests - note that a peer marked `"optional": true` in `peerDependenciesMeta` is
not an edge - or in `.rmanrc "dependencies"`. `--no-topo` runs anyway, for a script that genuinely
needs no order.

## Examples

```bash
rman run build                       # every package, dependency order, CPU-count concurrency
rman run lint --topo=false            # independent order - lint doesn't care about dependency graph
rman run test --changed               # only packages you have touched but not pushed
rman run build --changed-since v1.2.0
rman run build --parallel 4           # at most 4 packages at once
rman run build --parallel false       # serially, one at a time
rman run build --bail=false           # keep going even if one package's build fails
rman run build --scope pkg-a --deps   # pkg-a plus everything it depends on
rman run build --from-root            # whole repo, even from inside one package's directory
rman run build --log-level verbose    # also print each step's "executing" line before it runs
rman run build --json                 # the run's log as JSON Lines on stdout, and nothing else
rman run build --log-file build.log   # also keep the log in a file (see ../cli-rman.md#the-run-log---json-and---log-file)
```

A step fails when its command exits non-zero **or is ended by a signal** (a step killed mid-run is
not a success); the step's code is then `128 +` the signal number, as a shell reports it.

A run with nothing in it ends two different ways, and the difference matters to a CI gate:

- **Nothing defines the script** (no package, and no root `pre`/`post` bookend): `No package defines
  a "<script>" script.` and a **non-zero exit**. The name is a mistake - a typo, or a script that
  used to exist - and `npm run` fails on exactly this. Note a monorepo root's own `<script>` does
  *not* count: the root contributes only its `pre`/`post` hooks, so a `qc` defined only there is
  this case, not an excuse for it.
- **Every package was filtered out** by `--scope`/`--changed`, a `run.<script>.skip`, or an `if:`
  that didn't match: `Nothing to run - every package was filtered out of "<script>".` and a
  **successful exit**. Zero is the right answer to what was asked; "build only what changed" must
  not fail a pipeline on a run where nothing changed.

## Per-package/script configuration (`.rmanrc run.<script>.*`)

Every option above has a matching `.rmanrc` key, so you rarely need to repeat flags on every
invocation. **Who a block is about follows the one config rule** (see
[the config reference](../rman.md#configuration-rmanrc--rmanrcyml)): unmarked keys configure the
package of the directory declaring them, and a `"[selector]"` block configures the packages it
names - so at the repository root, package-facing script config goes under `"[*]"`:

```yaml
"[/]": # how the batch is scheduled - one answer for the whole run, so it is read here
  run:
    build:
      concurrency: 2
    lint:
      topo: false # sort alphabetically instead of in dependency order

"[*]": # what each package does
  run:
    test: mocha # a bare string is shorthand for { exec: mocha }
    build:
      before: [node ./generate.js, node ./validate.js] # array -> run in sequence
      exec: tsc -b # used only if the package's own package.json has no "build" script at all
      # (an exec written in the package's OWN .rmanrc wins over its package.json script, with a warning)
      after: node ./copy-assets.js
      override: true # use these even if the package DOES already define build/prebuild/postbuild
    lint:
      topo: false # this package does not wait for its dependencies
      bail: false # one package's lint failure doesn't stop the others
    coverage:
      skip: true # these packages opt out of "coverage" entirely
      if: changed # only actually runs when the package has unpushed changes
```

**Which level a key is read at is not uniform**, and a key written at the wrong one is silently
ignored - there is no schema to catch it in a JSON or YAML config:

| Key | Read from | Belongs under |
| --- | --- | --- |
| `concurrency`, `progress`, `changed`, `changedSince` | the **root package only** - one scheduler, one answer for the whole batch | `"[/]"` |
| `topo` | **both**, meaning different things: the root's picks the sort (dependency order vs alphabetical), a package's own decides whether *it* waits for its dependencies - and a step may say *where* it waits, see [below](#where-a-package-starts-waiting-topo-per-step) | either, or both |
| `bail` | **both**: the root's is the default, a package's own is its own rule | either, or both |
| `logLevel`, `skip`, `if`, `override`, `exec`/`before`/`after` | the package it is about | `"[*]"` |

Measured, because this is the kind of mistake nothing reports: with two packages of 1.5s each,
`concurrency: 1` written under `"[*]"` still ran them at once (1.8s), while the same line under
`"[/]"` serialized them (3.3s). `topo: false` works from either place, for the two different
reasons above.

A JS config catches a key that does not exist at all (`parallel` is the *CLI flag*; the key it
feeds is `concurrency`), but nothing catches a real key at the wrong level.

Values may embed [`${{ ... }}` expressions](../rman.md#expressions---), evaluated per package - so one
declaration can still say something package-specific (`../../coverage/${{ pkg.basename }}`,
`app:${{ git.shortSha ?? 'local' }}`).

**Precedence** for `topo`/`progress`/`concurrency`/`logLevel`: explicit CLI flag > the resolved
`.rmanrc` at whichever level the table above says the key is read from > built-in fallback. **`bail` is the one exception:** a package's own `.rmanrc
bail` outranks even an explicit CLI `--bail`/`--no-bail` - "this package's failure must always stop
the batch" is a more specific, intentional statement than a broad flag meant for the whole run, and
shouldn't be silently overridden by it.

### Where a package starts waiting (`topo`, per step)

`run.<script>.topo` turns dependency ordering on or off for a whole script, and a package then
waits before its **first** step. That is too coarse for a build: `lint` has no reason to wait for
anything, while `tsc -b` cannot start before the packages it compiles against are built. A step
written as an object says where the waiting begins:

```yaml
"[*]":
  run:
    build:
      before:
        - { topo: false, command: eslint . }   # nothing to wait for
      exec: { topo: true, command: tsc -b }    # cannot start before the dependencies are built
```

A step object takes `command` - the step itself, a shell command **or a function** - plus `topo`.
One key for both forms, because `exec` is already one key taking both. An unknown key is refused
rather than ignored: `script` is the name of the lifecycle, not of the step, and a step that
silently ran nothing while the run reported success is the failure this refusal exists to prevent.

- **The wait is for the dependency package's whole script**, not for the same step in it. Wider than
  strictly necessary, and deliberately so: the alternative needs the two packages' step lists to
  line up, which has no answer when they differ and no way to report that they did not.
- **So the first `topo: true` is where the package actually blocks.** Everything after it has its
  dependencies behind it already, which makes a later `topo: false` a true statement about the step
  that changes nothing about when it runs - worth writing as intent, not a lever.
- **With no `true`, the wait is before the first unmarked step.** An unmarked step takes
  `run.<script>.topo`, on by default; a `false` frees its own step and nothing else. So a script
  where no step mentions `topo` waits before its first step, as it always has, and one waits
  nowhere only when **every** step says `false`.
- **An `exec` in the package's own config file beats its `package.json` script**, with a warning.
  Both statements are the package's own, and the one written for rman is the deliberate one. An
  `exec` inherited from a directory above, a `"[selector]"` block there or an `extends` base still
  loses to the package's script, as below; `override: true` makes any configured `exec` win.
- **A package's own script keeps the mark of the `exec` it replaces.** A `package.json` `build`
  cannot say `topo`, so it inherits the configured `exec: { topo: true, ... }` it takes the place
  of. `run.<script>.topo: false` and `--no-topo` still turn ordering off outright.
- **Only in `run.<script>`.** A `version` hook runs for one package around its own version write,
  with no package graph to wait on, so `topo` is refused there.

### A step that runs only sometimes (`if`, per step)

`run.<script>.if` decides whether a package runs the script at all; a step object's own `if` decides
about one step. Same two forms - a condition (`changed`, `dirty and not committed`) or, in a JS
config, a function handed the step's context - asked when the step's turn comes. A step that says no
is passed over and the steps after it still run.

```js
before: [
  { topo: false, command: 'rman check' },
  /* lint just this package when the build was started inside it - from the root, a bookend lints
   * the whole repository once instead */
  { topo: false, if: ({ repository, scopedTo }) => !repository.monorepo || !!scopedTo, command: 'rman lint' },
]
```

`scopedTo` is the package the run was narrowed to because rman was started inside it, and
`undefined` from the root or under `--from-root` - which `repository.currentPackage` cannot see.

Measured on two packages where `pkg-b` depends on `pkg-a`, with a slow first step: marked, both
packages' first step runs at once and `pkg-b`'s codegen starts after `pkg-a` finishes; unmarked, the
whole of `pkg-b` waits (227ms against 451ms for the same work).

### The progress panel

On a terminal, a run draws one block: a header - the command's badge, a bar, `done/total`, how many
are running and failed, the clock, and the repository's name at the right-hand end - and below it one row per running package naming the package, its step, the elapsed time and - last,
because it is the one field with no bound on its length - the command that step is running. For a
step written as a function the row shows what the function *spawns* (`tsc -b tsconfig-build.json`),
not only its own name. The second line of a row is the last line that command printed, and it is
cleared when the step or the command changes, so one command's output never sits under the next.

- **A failed package stays on the list**, below the running ones and only with the room they leave,
  naming the command that failed. What does not fit is counted in one trailing line (`… and 3 more running, 1 more failed`).
- **A step's output is captured, not printed**, shell and function steps alike - a child writing
  straight to the terminal would scroll the panel. A failed package's output is printed once, after
  the panel stops - each step that passed in one line, the one that failed with everything it
  printed, indented under the package - followed by the recap: `2 succeeded, 1 failed (4.1s)`.
  `--log-file` keeps every line of every step.
- **The bar fills from step progress**, so a nine-step build advances within a package instead of
  jumping when it ends. The `done/total` counter beside it counts packages.

### With no progress panel

`--no-progress` (or `.rmanrc run.<script>.progress: false`) means **no live output at all** - no
panel and no spinner. Each step's output is printed as plain lines, each **led by its package**,
and each step ends with a one-line result:

```
pkg-a ┆ src/index.ts(3,1): error TS2304: Cannot find name 'x'.
[ERROR] build pkg-a ┆ exec failed ┆ tsc -b (612 ms)
[INFO] build pkg-b ┆ exec success ┆ tsc -b (874 ms)
```

Packages run at once and a step's result line comes only after its output, so without the prefix
an error read as belonging to whichever package was printed just above it. The tag is the line's
level (`[VERB]` for the "executing" line `--log-level verbose` adds, `[INFO]`, `[ERROR]`); the
package is red on a failed step's line and on rman's own failure message - never merely because a
line came from stderr, where tools print progress too. A function step's `console.log` is captured
the same way, so it is prefixed as well and reaches [`--json` and `--log-file`](../cli-rman.md#the-run-log---json-and---log-file).

**Every step runs without a terminal**: rman pipes the child and prints its lines itself, stdout to
stdout and stderr to stderr. That is what keeps a step's own tools quiet. A build is mostly other
CLIs - `rman check`, `eslint`, `tsc` - and a CLI that finds a terminal draws its own progress; with
none, every well-behaved one prints plain lines instead. A nested `rman` behaves the same way, with
nothing having to tell it about `--no-progress`.

- **Colour is kept** where rman's own output is a terminal: the child is given `FORCE_COLOR=1`, which
  turns colour back on without turning live output back on. Not when stdout is redirected, and not
  under `NO_COLOR`.
- **A step cannot prompt.** Nothing in a run step should; one that does will wait for input it
  cannot receive.

### Conditional execution (`if`)

`run.<script>.if` accepts a small boolean expression grammar (GitHub-Actions-`if`-flavored):
atoms `changed`, `dirty`, `committed` (each optionally `= <hash>` or `= {ENV_VAR}`, resolved from
`process.env` first), combined with `and`/`or`/`not`/`(...)` - `and` binds tighter than `or`.
A monorepo root has no status of its own: for its `if` and its steps' `if`, `changed` is always
true, and `dirty` and `committed` are always false.

```yaml
run:
  build:
    if: changed # uncommitted, or committed and not pushed
  test:
    if: changed = a1b2c3d # changed since a specific commit
  deploy:
    if: changed = { CHANGE_HASH } # {NAME} substituted from process.env.NAME first
  lint:
    if: (changed or dirty) and not committed
```

An unrecognized atom name prints a one-time warning and evaluates to `true` (the package still
runs) rather than failing the whole command over a typo in the expression.

### A script that runs itself is refused

A script whose own command calls rman to run that same script again - a package's `build` that is
`rman build`, a root `before` hook calling the command it hooks - would start a new nested rman
forever. Each run hands its children the scripts it is running (`RMAN_RUN_STACK`), and a nested
run asked for one of them fails before anything starts:
`"build" of pkg-a is already running in a parent rman - its script calls rman to run itself, which
would never end.`

### Root pre/post hooks

If the repository root defines a `prebuild`/`postbuild` (matching `pre<script>`/`post<script>`)
npm script, or an **unmarked** `.rmanrc run.<script>.before`/`.after`, it runs once each -
exclusively, before/after every package's own script - unless the root opts out via
`run.<script>.skip`, fails its own `run.<script>.if`, or the run is scoped to a single package
(`--from-root` not given while standing inside one package's own directory - a repo-wide bookend
has no place there).

Unmarked is the operative word: a bookend command is run at the repository root, so a
package-relative one (`node ../../support/postbuild.cjs`) belongs under `"[*]"`, not here. There is
no bookend in a single-package repository - the root *is* the one package, already running these
hooks in the same directory, so a bookend would simply run each of them twice.

## See also

- [`build`](build.md) / [`test`](test.md) - aliases for `run build` / `run test`.
- [`exec`](exec.md) - the same scheduling machinery, but for an arbitrary shell command instead of
  an npm script (no pre/post hook convention).
- `runOptions` / `readRunOptions`, exported from `rman` - the option table and reader every
  `run`-shaped command uses, for a plugin aliasing `run <script>` under a name of its own.
- [`RunService`](../rman.md#runservice) - the underlying service, including `parseIfExpr`/
  `evaluateIf` if you want to build your own tooling on the same `if` grammar.
