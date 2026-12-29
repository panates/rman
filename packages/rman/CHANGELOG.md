# Changelog

<!-- rman:documented-up-to de45b15c4d9ab163d56c9c59a2565efc34a1b5e5 -->

## v2.52.3 (2026-12-29)

### 🐛 Bug Fixes

- **github-release:** do not repeat a package's commit in the root section (422866f)

---

## v2.52.2 (2026-12-29)

### 🐛 Bug Fixes

- **github-release:** write the root package's section in a monorepo (5cc450e)

---

## v2.52.1 (2026-12-29)

### 🐛 Bug Fixes

- **version:** keep the base version on a permanent prerelease line (f88fbf3)

### 🧹 Chores

- **deps:** dpdm 5.0.0, typescript-eslint 8.79.0, js-yaml 5.6.2 and patch updates (3165b09)

---

## v2.52.0 (2026-12-17)

### ✨ Features

- **version:** move sibling ranges in syncbridge-manifest.json with package.json's (dca1539)

---

## v2.51.0 (2026-12-13)

### ✨ Features

- **docker:** create a missing Docker Hub repository private before the push (87eec73)

### 🧹 Chores

- **deps:** rimraf 6.1.5, @panates/tsconfig 3.1.0, fast-tokenizer 1.10.4 (17e43fa)

---

## v2.50.0 (2026-12-12)

### ✨ Features

- **config:** resolve defer(...) in version hooks, refuse it anywhere else (1c2f520)

### 🐛 Bug Fixes

- **cli:** set app.logger's level from --log-level or the root's logLevel (e4836e2)
- **exec:** a child ended by a signal fails, and code is always a number (515edf0)
- **copy-assets:** hand tsc the tsconfig path it resolved (9aa2faa)
- **version:** applyPlan refuses a plan with an error entry (779a26c)
- **docker:** a failed description update after the push only warns (9e18186)
- **config:** a function in a publish hook's step object is a step, not a value (a5aa3d6)

### 📚 Documentation

- root if conditions, deprecate CommandConfig and VarsMap, stale names (7cd239c)
- generate the config keys commands declare into docs/config-keys.md (146f739)
- rman.md becomes a guide; the reference is docs/api (030caba)
- **copy-assets:** the example step awaits copyAssets instead of returning it (2a53e36)
- **changelog:** the repository root always keeps the v* tag pattern (107ed66)

---

## v2.49.3 (2026-12-11)

### 🐛 Bug Fixes

- **run:** read an if condition's package status by selector (0e0813a)

### 📚 Documentation

- complete the caller facts in TSDoc (5d1dccb)

---

## v2.49.2 (2026-12-11)

### 🐛 Bug Fixes

- **run:** match --changed packages by selector, not by name (aa64826)

### 📚 Documentation

- correct stale TSDoc and rman.md statements (b83b754)
- generate the API reference with TypeDoc into docs/api (0ccbf0b)
- keep maintainer reasoning out of the public TSDoc (77780fa)
- clear TypeDoc's validation warnings and make them errors (a74d524)

### 🧹 Chores

- **deps:** update @panates configs to their new majors, @types/node, yargs and js-yaml (bd80858)

---

## v2.49.1 (2026-12-07)

### 🐛 Bug Fixes

- **commands:** apply a command's "platform" key as "platforms", with a warning (1507daa)

---

## v2.49.0 (2026-12-07)

### ✨ Features

- **changelog:** send a commit to a group or package by its scope (changelog.scopes) (c8fe449)

---

## v2.48.0 (2026-12-07)

### ✨ Features

- **version:** one GitHub Release per version group, and --yes --json reports what was tagged (045e036)

### 🧹 Chores

- **deps:** lift @swc/core to 1.16.30 and js-yaml to 5.5.1 (3cb33ec)

---

## v2.47.5 (2026-12-04)

### 🐛 Bug Fixes

- **deps:** move within a deprecated line when the declared version is deprecated too (4f3555b)

### 🧹 Chores

- **deps:** lift @panates/eslint-config-ts to 2.5.2 and make the comments valid TSDoc (d8a996b)

---

## v2.47.4 (2026-12-02)

### 🐛 Bug Fixes

- **github-release:** bound a first repository release by each package's own tags, and cut an oversized body (61792c4)

---

## v2.47.3 (2026-12-01)

### 🐛 Bug Fixes

- **git:** a release sorts above its own prereleases in tag lists (0597755)

---

## v2.47.2 (2026-11-30)

### 🐛 Bug Fixes

- **github-release:** quote @names in the release body so GitHub notifies nobody (f5bef6c)

---

## v2.47.1 (2026-11-29)

### 🐛 Bug Fixes

- **github-release:** name each package once in the release body (e62bf37)

---

## v2.47.0 (2026-11-28)

### ✨ Features

- **cargo:** a Cargo workspace on the repository's version line, and rman deps against crates.io (db76542)

---

## v2.46.2 (2026-11-26)

### 🤖 Continuous Integration

- send coverage to Coveralls from the release, under the release commit (bf9cf8e)

---

## v2.46.1 (2026-11-24)

### 🐛 Bug Fixes

- **version:** under dependentRanges keep, judge a bare workspace:^ as the range it was published with (361abef)

---

## v2.46.0 (2026-11-24)

### ✨ Features

- **deps:** hold what syncbridge-manifest.json names, and list rejected names as skipped (97367e4)

---

## v2.45.0 (2026-11-24)

### ✨ Features

- **version:** a Release-As footer on a commit that changes no package releases every package (eca6094)

---

## v2.44.1 (2026-11-24)

### 🐛 Bug Fixes

- **changelog:** a first release documents the whole history (ee6784f)

---

## v2.44.0 (2026-11-24)

### ✨ Features

- **version:** a new prerelease line starts at .1 (87d8ca8)

---

## v2.43.1 (2026-11-15)

### 🧹 Chores

- require Node.js >= 22, the company floor (a3dfe4b)
- **deps:** fast-tokenizer 1.10.2, eslint 10.15.0, prettier 3.10.1, @panates/eslint-config-ts 2.4.0 (2dbd9ba)

---

## v2.43.0 (2026-11-10)

### ✨ Features

- **deps:** list and install in-range upgrades the lockfile lags behind (8ef9156)

---

## v2.42.1 (2026-11-04)

### 🐛 Bug Fixes

- **version:** create the repository release tag github-release looks for (f7b9fa1)

---

## v2.42.0 (2026-11-04)

### ✨ Features

- **version:** a computed version is planned past the highest one the registry already has (a7b6364)
- **run:** a script that runs itself through rman is refused instead of recursing (8eac4b2)

### 🐛 Bug Fixes

- **publish:** a registry that cannot be read is an error, not "never published"; publishConfig.linkDirectory no longer ships (668c55d)

### 🧹 Chores

- **deps:** @swc/core 1.16.21, @swc/helpers 0.5.24, rimraf 6.1.4, globals 17.14.0, semver 7.8.6 (221cd6c)

---

## v2.41.3 (2026-10-30)

### 📚 Documentation

- move the design decisions out of CLAUDE.md into docs/decisions (e855817)

---

## v2.41.2 (2026-10-30)

### 🐛 Bug Fixes

- **run:** an exec in the package's own config beats its package.json script, with a warning (842fc26)

---

## v2.41.1 (2026-10-30)

### 🐛 Bug Fixes

- **publish:** pnpm publishes from any allowed branch; spm blocks behind a failed dependency (c1b9b3b)

---

## v2.41.0 (2026-10-30)

### ✨ Features

- **version:** name the released packages in a multi-line repository's commits (cb82378)

---

## v2.40.3 (2026-10-30)

### 🐛 Bug Fixes

- **publish:** retry a transient npm failure instead of leaving the release half done (2081ce3)

---

## v2.40.2 (2026-10-29)

### 📦 Build System

- install with pnpm (8e67cf3)

---

## v2.40.1 (2026-10-28)

### 🐛 Bug Fixes

- **node:** keep the user's PATH order when it already finds rman's node (547a42f)

---

## v2.40.0 (2026-10-28)

### ✨ Features

- **deps:** follow pnpm's minimumReleaseAge, verify with the installing tool (fd2d7f4)

---

## v2.39.0 (2026-10-26)

### ✨ Features

- **node:** find workspace members from pnpm-workspace.yaml (f3b83c6)

### 🧪 Tests

- **cli:** pass from a terminal as well - six specs assumed a pipe (779d100)

---

## v2.38.0 (2026-10-26)

### ✨ Features

- **deps:** default --target is major (86d12b6)

---

## v2.37.0 (2026-10-26)

### ✨ Features

- **version:** `.rmanrc "carries"` - the packages a package's artifact carries without depending on them (9695b38)

---

## v2.36.0 (2026-10-24)

### ✨ Features

- **deps:** verify with pnpm, and judge Node by the running one and any overlap with engines (09134be)
- **install:** `rman install` / `rman i` - install with the repository's own package manager (7e64e2f)

---

## v2.35.0 (2026-10-24)

### ✨ Features

- **ci:** pick the Node package manager from the lockfile when nothing names one (6c1e5b3)

---

## v2.34.0 (2026-10-21)

### ✨ Features

- **deps:** move npm aliases under the package they name; hold only the move npm's verdict names (0db8b21)

---

## v2.33.0 (2026-10-21)

### ✨ Features

- **publish:** before/after hooks, for the package and per target (94e1bfe)

### 🐛 Bug Fixes

- **changelog:** a documented-up-to marker naming a commit not in this history counts as none (7bd428b)

---

## v2.32.0 (2026-10-21)

### ✨ Features

- **publish:** spm target - publish to the SyncBridge registry through the repository's spm (7ffe885)

### 🧹 Chores

- dependencies - @panates/eslint-config-ts 2.3.3, @panates/tsconfig 2.1.8, @swc/core 1.16.18, @types/node 26.6.5, prettier 3.9.10 (45e2b85)

---

## v2.31.0 (2026-10-20)

### ✨ Features

- **publish:** report the digest a docker push returned, in a JSON document printed after the run (268e4ca)

---

## v2.30.0 (2026-10-20)

### ✨ Features

- **version:** an unpublished package's commits count for the published packages carrying it (5d99e13)

---

## v2.29.0 (2026-10-19)

### ✨ Features

- **deps:** hold back the upgrade npm refuses, keep the rest (6e898fa)

---

## v2.28.0 (2026-10-19)

### ✨ Features

- **run:** a function step and a condition get the vars their slot sees (3367436)

---

## v2.27.2 (2026-10-19)

### 🐛 Bug Fixes

- **cli:** a failing command's reason goes to stderr (b9451a7)

---

## v2.27.1 (2026-10-19)

### 🐛 Bug Fixes

- **version:** a kept range that refuses the new version is moved, not refused (e3884f7)

---

## v2.27.0 (2026-10-12)

### ✨ Features

- **deps:** colour Latest by whether the row reaches it, Installed when outside its range (62989d5)

---

## v2.26.0 (2026-10-12)

### ✨ Features

- **deps:** an Installed column, and a row when node_modules is behind its manifest (3c91d40)

### 🤖 Continuous Integration

- write the release commit with [skip ci] (254c9e0)

---

## v2.25.2 (2026-10-12)

### 🐛 Bug Fixes

- **deps:** list a range rman does not move when a newer release falls outside it (f160e9d)

### 🧪 Tests

- tolerate an existing main branch in fixtures (269af05)

---

## v2.25.1 (2026-10-12)

### 🐛 Bug Fixes

- **deps:** read npm's plain version list as releases (3b1dc69)

---

## v2.25.0 (2026-10-11)

### ✨ Features

- **version:** version.dependentRanges keeps hand-written ranges on in-repo packages (4f9afba)

---

## v2.24.1 (2026-10-10)

### 🐛 Bug Fixes

- **clean:** keep a .js a hand-written .d.ts declares, and honour clean.exclude (620c2c2)

---

## v2.24.0 (2026-10-09)

### ✨ Features

- **publish:** publish.<target>.files copies files in for one target, and puts them back (7a64a85)
- **docker:** secrets, extra tags, target stage, cache and labels (12f0b7a)
- **cloudflare:** a Worker's wrangler environment and run-time variables (643a67b)

### 🐛 Bug Fixes

- **docker:** a prerelease image is not pushed as latest (4974dd0)
- a dirty-tree refusal names the files that make it dirty (5cb0462)

---

## v2.23.0 (2026-10-09)

### ✨ Features

- **publish:** a cloudflare target, deploying to Pages or Workers once per version (396abcd)

---

## v2.22.0 (2026-10-09)

### ✨ Features

- **version:** a package kept out of publishing takes no version (d461177)

### 🐛 Bug Fixes

- **cli:** fit the version and list tables to the terminal (b541c1e)

---

## v2.21.1 (2026-10-09)

### 🐛 Bug Fixes

- **clean:** remove a symbolic link as a link, never follow it into another package (773fc4a)

---

## v2.21.0 (2026-10-09)

### ✨ Features

- **run:** a failed package's recap shows the failing step's output, the passing steps a line each (5fbe1f3)

### 🐛 Bug Fixes

- **cli:** a failing command says its reason once (f16df7e)

---

## v2.20.0 (2026-10-09)

### ✨ Features

- **run:** a step object takes its own if, and a step knows what the run was scoped to (b9723e3)

### 🐛 Bug Fixes

- **run:** indent a failed package's replayed log under its recap line (e839645)

---

## v2.19.1 (2026-10-08)

### 🐛 Bug Fixes

- **publish:** a target's plan holds only the packages that ship to it (8261b69)

---

## v2.19.0 (2026-10-08)

### ✨ Features

- **deps:** one table per package, with column headers (8e36ef9)
- **cli:** a preset that cannot be found is a warning and a question, not an error (fa2df86)

### 🐛 Bug Fixes

- **publish:** wait for the registry to serve what was published before building images (398024c)
- **deps:** hold back only the side of a rule the other side cannot meet (aa6b477)
- **deps:** a long note continues under its own column (bca902b)

---

## v2.18.2 (2026-10-08)

### 🐛 Bug Fixes

- **config:** an empty key keeps what it inherited instead of erasing it (dcbc73c)

---

## v2.18.1 (2026-10-08)

### 🐛 Bug Fixes

- **version:** a prerelease moving to another identifier keeps its version (a2ce750)

---

## v2.18.0 (2026-10-08)

### ✨ Features

- **node:** packageManager is keyed by technology - packageManager: { node: pnpm } (3be302d)

### 🐛 Bug Fixes

- **publish:** build the docker image after the registries, and say why it failed (0441151)
- **publish:** end with a recap of what failed and why, and write it to the job summary (f96bebb)
- **git:** give every git call the 64 MiB buffer, not only the ones that asked (f0480bf)

### 🧹 Chores

- drop dependencies nothing uses (5f8f183)
- **deps:** update dependencies within their majors (70bc980)

---

## v2.17.0 (2026-10-08)

### ✨ Features

- **node:** copyAssets - the files tsc does not emit, copied into its outDir (27496e4)

---

## v2.16.0 (2026-10-07)

### ✨ Features

- **version,publish:** a permanent prerelease line - version.preid and publish.npm.latestPrereleases (3967663)

---

## v2.15.2 (2026-10-07)

### 🐛 Bug Fixes

- **cli:** keep a command's own output when the status line is live (c5f6b69)
- **deps:** say "All dependencies are up to date" when nothing moves (b547cda)

---

## v2.15.1 (2026-10-06)

### 🐛 Bug Fixes

- **version:** --push sends this release's tags, branch and tags in one atomic push (c097120)

---

## v2.15.0 (2026-10-06)

### ✨ Features

- **info,version:** report the loaded platforms, and put groupKey in version --json (e82c19a)

### 🐛 Bug Fixes

- stop pointing at the removed `changed` command and the `plugins` key (616a5f8)

### 📚 Documentation

- verify the reference against 2.14.0 (5b167cc)

---

## v2.14.0 (2026-10-06)

### ✨ Features

- **deps:** list and upgrade dependencies, replacing npm-check-updates (bcb336a)

---

## v2.13.0 (2026-10-06)

### ✨ Features

- **list:** registry host, "-" for a skipped target, and a Group column (6132b5d)

### 🐛 Bug Fixes

- **changelog:** a package that moved keeps its history (4c8e243)

---

## v2.12.0 (2026-10-06)

### ✨ Features

- **list:** a Publish column, grey where publish would skip the package (f3bbd43)

### 🔧 Refactoring

- move LiveRegion and ProgressPanel to core/classes [no-release] (9664c09)

---

## v2.11.3 (2026-10-05)

### 🐛 Bug Fixes

- **publish:** a failed publish blocks only what a consumer's install needs (a1427a6)

---

## v2.11.2 (2026-10-05)

### 🐛 Bug Fixes

- **publish:** decide from the manifest publish writes, and keep --json stdout one document (c9603c1)

---

## v2.11.1 (2026-10-05)

### 🐛 Bug Fixes

- **publish:** decide private from the manifest that will be published (d026cc8)

---

## v2.11.0 (2026-10-05)

### ✨ Features

- **cli:** global --json and --log-file for a run's log (37f1782)
- **run:** render a run through reporters; lead plain lines with their package (96fd26a)

### 🐛 Bug Fixes

- **version:** print a named group as a value, and (default)/(root) as notes (f9cfa7e)
- **run:** with no progress panel, run every step without a terminal and print its lines (43a58a7)
- **run:** an unmarked step waits, and a package's own exec keeps the configured topo (1b2781c)

---

## v2.10.1 (2026-10-02)

### 🐛 Bug Fixes

- **version:** a named group with one member still names itself in the plan (b93aaa1)

---

## v2.10.0 (2026-10-02)

### ✨ Features

- **changelog:** changelog.groupFiles - put a named group's file where it belongs (e51cfb8)

---

## v2.9.0 (2026-10-02)

### ✨ Features

- **run:** a step can say where the package starts waiting for its dependencies (273f82f)
- **run:** export runOptions/readRunOptions, so a plugin can alias "run <script>" (ba78cac)
- **run:** a command can hand its per-package work to rman's own scheduler (97715ee)

### 🐛 Bug Fixes

- **graph:** order packages topologically, and refuse a cycle instead of ignoring it (d1c4ebd)
- **run:** a step object is one `command` taking both forms, and topo is a boolean (f08c70e)
- **run:** a swept package's log line no longer repeats the command's name (2c7c590)
- **clean:** sweep compiled output anywhere in a package, not only under src/test (516971a)

### 🧪 Tests

- **run:** pin the topo barrier with a rendezvous, not a sleep (30e8b87)

---

## v2.8.0 (2026-10-01)

### ✨ Features

- **progress:** keep failed packages on the list, naming what failed (35f9992)

### 🐛 Bug Fixes

- **progress:** capture a function step's child output instead of printing it (c973f7c)
- **run:** one console patch per run, not per step - the recap was being swallowed (50297c1)
- **progress:** a row forgets its last line when the work changes (70e7bc4)

---

## v2.7.0 (2026-10-01)

### ✨ Features

- **progress:** show the command each row is running, at the end of the line (b3682f2)

### 🐛 Bug Fixes

- **progress:** put the running command's repository back on screen (b72b0a4)

---

## v2.6.1 (2026-10-01)

### 🐛 Bug Fixes

- **progress:** one region draws at a time, so the bottom lines stop swapping (0774edf)

---

## v2.6.0 (2026-09-30)

### ✨ Features

- **changelog:** one changelog per release group, and the root's own (a0b2bdc)
- **changelog:** a progress panel, --rebuild, and one report line per file (b60cf89)

### 🐛 Bug Fixes

- **changelog:** count the commits, which is the only thing that moves (bc1183e)
- **progress:** fill the bar from step progress, not from finished items (298353d)

---

## v2.5.0 (2026-09-30)

### ✨ Features

- export mergeConfig, for a config assembled in JavaScript (3fe2d95)

### 🧹 Chores

- write a changelog, from v2.0.0 onward (ff77d48)

---

## v2.4.0 (2026-09-30)

### ✨ Features

- **version:** reach in-group dependents on a patch, not only the changed packages (28cec7c)
- **version:** version.cascade, a floor under a group's release width (cb98422)

---

## v2.3.1 (2026-09-30)

### 🐛 Bug Fixes

- **cli:** keep the inherited environment when a status region forces a pipe (d9ffe68)

---

## v2.3.0 (2026-09-30)

### ✨ Features

- **cli:** a live status line around every command that does work (d25bdbc)
- **cli:** let a contributed command take the build and test aliases (086ee0d)

---

## v2.2.0 (2026-09-29)

### ✨ Features

- **version:** a "version.stamp" entry may be optional (9a6045c)

---

## v2.1.0 (2026-09-29)

### ✨ Features

- **config:** a "[glob]" selector reaches the root of a single-package repository (49b6fa9)
- **changelog:** a section per standard commit type, no repeated message, a sha on every line (016f3bc)

---

## v2.0.1 (2026-09-29)

### 🐛 Bug Fixes

- **run:** print a failed package's captured log as captured, not in red (c6619d4)

---

## v2.0.0 (2026-09-29)

### 🐛 Bug Fixes

- **publish:** ask the registry a package actually publishes to (c5daa3a)

### 🧪 Tests

- **changelog:** stop selecting release headings by the letter "v" (a76cafd)
