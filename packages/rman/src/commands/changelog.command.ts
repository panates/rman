import path from 'node:path';
import colors from 'ansi-colors';
import { Logger, resolveRootLogLevel } from '../core/classes/logger.js';
import { ProgressPanel } from '../core/classes/progress-panel.js';
import type { Repository } from '../core/classes/repository.js';
import type { ConfigValue, RmanConfig } from '../interfaces/rman-config.interface.js';
import { registerCommand } from '../interfaces/rman-config.interface.js';
import { ChangeHashService } from '../services/change-hash.service.js';
import type { ChangelogService } from '../services/changelog.service.js';
import { fromRootOption, packageFilterOptions, readPackageFilterOptions } from '../utils/package-filter.js';

const COMMAND = 'changelog' as const;

const config = {
  ...packageFilterOptions,
  ...fromRootOption('Generate'),
  from: {
    target: 'cli',
    describe:
      'Generate the changelog since this commit/hash, applied the same way to every package. ' +
      'Default (also "auto" explicitly): auto-detect per package from its own most recent release ' +
      'tag - same as "version" - falling back to the version its own ecosystem\'s ' +
      "registry reports (no tag yet), then to its whole history for a package that's never been " +
      'released at all',
    type: 'string',
  },
  write: {
    target: 'cli',
    describe: "Prepend the entry into each package's own changelog file instead of printing it",
    type: 'boolean',
  },
  /** With `--write`, the file to prepend into, relative to each package's own directory - default
   *  `CHANGELOG.md`. */
  /* The one option here that is also a config key - hence `'both'`, and hence this command
   * contributing `changelog.filePath` to `RmanConfig`. */
  filePath: {
    target: 'both',
    cliName: 'file-path',
    describe:
      "With --write, the file to prepend into, relative to each package's own directory " +
      '(default: "CHANGELOG.md", or .rmanrc "changelog.filePath")',
    type: 'string',
  },
  includeSkipped: {
    target: 'cli',
    cliName: 'include-skipped',
    describe: 'Also generate for a package with .rmanrc "publish.skip" - excluded by default',
    type: 'boolean',
  },
  releaseVersion: {
    target: 'cli',
    cliName: 'release-version',
    describe:
      'The version these notes are for - what the entry heading shows. Default: read back from ' +
      "each package's own latest release tag, which is only right once that release is tagged. " +
      'Pass it when generating notes ahead of the bump (e.g. from "version --json" in CI), ' +
      'otherwise the heading shows the previous release.',
    type: 'string',
  },
  /** Conventional-commit types to leave out of the notes entirely (e.g. `["chore", "ci"]`). */
  /* Config-only, from here down - `.rmanrc "changelog.*"` keys with no reason to be a flag. All
   * three are plain strings or a string list, so this command needs no `Extra` at all: its whole
   * config block is derived from what is declared here. */
  ignoreTypes: {
    target: 'config',
    describe: 'Conventional-commit types to leave out of the notes entirely (e.g. ["chore", "ci"])',
    type: 'string',
    array: true,
  },
  template: {
    target: 'config',
    describe:
      "Path to a template file for one package's entry, relative to the repository root. Its own " +
      "{{package}}/{{version}} placeholders are that file's content, not config expressions. " +
      'Default: a built-in template; a path that does not exist is an error.',
    type: 'string',
  },
  /**
   * Whether each line ends with its commit's short sha, as a plain `(a1b2c3d)`. **Default `true`,
   * so the flag that does something is `--no-commit-hash`** - for notes read outside the
   * repository, where GitHub does not autolink the sha.
   */
  /* GitHub autolinks a bare abbreviated sha wherever it renders Markdown inside a repository, so
   * the plain `(a1b2c3d)` this writes is a link on the page and stays readable in a terminal -
   * which a hand-built `[a1b2c3d](https://.../commit/a1b2c3d)` would not be, and which rman could
   * not build anyway without knowing the forge.
   *
   * `'both'` rather than config-only: it is a lasting preference, and it is also the one thing a
   * caller may want to turn off for a single run - `github-release` bodies are rendered in the same
   * repository, but notes pasted somewhere else lose the autolinking and keep the noise.
   *
   * **No `default: true` here, and that is the trap `unreleased` already avoids** - the default
   * lives in `withCommitHash`. Declared as a yargs default, an omitted flag arrives as `true`
   * rather than `undefined`, so the flag would win over `.rmanrc changelog.commitHash` on every run
   * and the config key could never turn it off. The precedence rule everywhere is *the flag wins
   * when it was given*, which needs an unset flag to stay unset. */
  commitHash: {
    target: 'both',
    cliName: 'commit-hash',
    describe:
      "Append each commit's short sha to its line (default true) - pass --no-commit-hash for " +
      'notes that are read outside the repository, where GitHub does not autolink it',
    type: 'boolean',
  },
  tagPattern: {
    target: 'config',
    describe:
      "The release tag naming scheme each package's changelog boundary is detected from - " +
      '"{name}" is replaced with the package name (e.g. "{name}@*" for independent versioning). ' +
      'Default: "v*" (one repo-wide tag, resolved through git describe) while the repository has one ' +
      'version line, "{name}@*" once it has several. The repository root always keeps "v*".',
    type: 'string',
  },
  /**
   * Whether the commits not released yet get an entry. **Default `true`, so the flag that does
   * something is `--no-unreleased`** - for a changelog of released history, with the work in
   * progress left out. (`auto-changelog` defaults it off.)
   */
  /* Default `true` is the one place this deliberately differs from `auto-changelog`, which
   * defaults it off.
   *
   * There, a changelog is generated from a finished history and the unreleased section is the
   * unusual thing to want. Here it is the *ordinary* one: `rman changelog` exists to answer what is
   * not released yet, down to the message it prints when there is nothing ("No unreleased
   * changes."), and `version --changelog` writes the entry for the release it is about to cut -
   * which is that segment. Defaulting it off would make the common case need a flag, and make
   * `version --changelog` silently write nothing.
   *
   * What it *is* for is the other direction, which only became possible once `--write` started
   * backfilling: a changelog of released history, with the work in progress left out. */
  unreleased: {
    target: 'both',
    describe:
      'Include the entry for commits that are not released yet (default true) - pass ' +
      '--no-unreleased for a changelog of released history only. A release being cut ' +
      '(--release-version, version --changelog) is written either way',
    type: 'boolean',
  },
  /**
   * **Implies `--write`, because there is nothing else it could mean.** "Rebuild the changelog"
   * with no file to rebuild would either print (which `rman changelog --from <first-tag>` already
   * does) or silently do nothing; neither is what was asked for.
   */
  rebuild: {
    target: 'cli',
    describe:
      'Regenerate each changelog file from the whole history instead of appending to it - ' +
      'implies --write, and replaces what is in the file rather than prepending to it',
    type: 'boolean',
  },
  /**
   * Show a live progress panel - default true; auto-disabled when stderr is not a TTY. **The panel
   * is drawn on stderr, not stdout**, so `rman changelog > NOTES.md` captures only the notes.
   */
  /* Stderr is the whole reason this needed a change rather than a call: `changelog` is
   * `printsDocument`, so `rman changelog > NOTES.md` would otherwise capture the panel's
   * cursor-movement codes into the notes. Same reasoning the status region already carries. */
  progress: {
    target: 'both',
    describe:
      'Show a live progress panel (default: true; auto-disabled when stderr is not a TTY; ' +
      '.rmanrc: root-level only)',
    type: 'boolean',
  },
  /**
   * **What one changelog file is about.** `'package'` gives every package its own; `'group'` gives
   * one to each set of packages that versions and releases together (`.rmanrc group`), written at
   * the repository root - `CHANGELOG.md` for the default group, `CHANGELOG-<name>.md` for a named
   * one. A `group: false` package is a group of itself either way, so its file stays its own.
   *
   * Default `'package'`. Read off the repository root and nowhere else - see `changelogGroupBy`.
   */
  /* **`'package'` is the default because changing a repository's layout silently is not something a
   * minor release may do**, not because it is the better answer. For a repository releasing along
   * one line it is measurably the worse one: every package is bumped together, so most of them have
   * no commit of their own and get a file that only ever says "Updated dependencies" - measured on
   * `panates/sqb`, fifteen of seventeen. The whole release is then readable nowhere. */
  groupBy: {
    target: 'both',
    cliName: 'group-by',
    describe:
      'What one changelog file covers: "package" (default, one per package) or "group" (one per ' +
      'set of packages released together, at the repository root). .rmanrc: root-level only',
    type: 'string',
    choices: ['package', 'group'] as const,
  },
  /**
   * **Where a package's history starts being worth documenting**, as one key taking whichever form
   * the answer naturally has - a version or release tag (inclusive), a `YYYY-MM-DD` date, or a
   * commit. Releases older than it are left out. Cascaded per package, unlike `--from`, which is
   * one run's boundary applied to every package.
   */
  /* `'both'`, because it is a lasting fact about the package ("we do not publish what happened
   * before 2.0"), not a decision per run. That is also what separates it from `--from`, which those
   * three forms would otherwise duplicate: `--from` is this run's boundary and applies identically
   * to every package, while this lives in `.rmanrc`, is cascaded per package, and still holds on
   * the run after next. */
  startingAt: {
    target: 'both',
    cliName: 'starting-at',
    describe:
      "Where this package's changelog begins: a version or release tag (inclusive), a YYYY-MM-DD " +
      'date, or a commit. Releases older than it are left out - for a package whose early ' +
      'development does not belong in its changelog. A value that is none of the three is an error',
    type: 'string',
  },
} satisfies Record<string, RmanConfig.CommandOption>;

/**
 * **What a `CommandOption` cannot say**, which is the only thing `Extra` is for: `titles` is a map
 * from commit type to section heading, and an option says `type: 'string'`.
 */
export interface ChangelogExtraKeys {
  /**
   * Where each **named** group's changelog is written under `groupBy: 'group'`, relative to the
   * repository root - `{ core: 'packages/core/CHANGELOG.md', dialects: 'docs/dialects.md' }`.
   * Read off the repository root only.
   *
   * A group not listed keeps the default rule, `CHANGELOG-<group>.md` beside the default file; the
   * default group's own file is `changelog.filePath`. A key naming no group, a path outside the
   * repository, and two groups resolving to one file are all refused before anything is written.
   * An explicit `--file-path` overrides the whole map for that run.
   *
   * **Move an existing file with `git mv`, not by changing the path here.** A file's
   * `documented-up-to` marker is what the next `--write` starts from; at a new path there is none,
   * and the write reads the group's entire history.
   */
  groupFiles?: ConfigValue<Record<string, string>>;
  /**
   * Gives a commit to a package or group by its Conventional Commits scope, whatever files it
   * touches - `{ gateway: 'gateway' }`. Each value is a named group (`.rmanrc group`) or a package
   * name. Read off the repository root only.
   *
   * A commit whose scope is listed goes to that group's or package's changelog and nowhere else.
   * Its files are not looked at. A commit with no scope, or with a scope not listed, keeps the
   * default rule: it goes to every package its files fall under, and files outside every package
   * count for the root. The scope is matched exactly, case included. A value naming no group and no
   * package is refused.
   *
   * Only the notes follow it. Which packages get a new version is still decided by the files.
   */
  scopes?: ConfigValue<Record<string, string>>;
  /**
   * The heading each Conventional Commits type is listed under -
   * `{ feat: 'New Features', dev: 'Development Changes' }`. Per-package cascaded.
   *
   * **Merged over the defaults per key, not replacing them**, the way `vars` merges: naming `dev`
   * adds a section without silently costing you `feat` and `fix`, and renaming `feat` leaves it
   * where it was in the order. The cost, stated rather than hidden - you cannot *remove* a default
   * section by leaving it out; `changelog.ignoreTypes` is the key that drops a type entirely.
   *
   * Two types sharing a heading share one section. `'*'` is the heading for every type that is not
   * named here, and is always rendered last; a subject that is not Conventional Commits at all has
   * no type to key off and lands there too.
   *
   * Sections come out in the order the types were declared, defaults first - so a repository
   * chooses both the wording and the running order.
   */
  titles?: ConfigValue<Record<string, string>>;
  /**
   * The order the sections come out in, as a list of commit **types** - `['fix', 'feat', 'docs']`.
   * Per-package cascaded.
   *
   * A type left out keeps its place after the listed ones; `'*'` is always last whatever this says.
   */
  /* Separate from `titles` because they are separate decisions, and letting one key do both was
   * the wrong shape: `titles` patches a heading's *wording*, so a repository renaming `feat` would
   * otherwise also be silently re-deciding where it sits. `'*'` is always last since a catch-all in
   * the middle swallows the sections after it. */
  sortTitles?: ConfigValue<string[]>;
}

type Args = RmanConfig.ArgsOf<typeof config, typeof COMMAND>;

const changelogCommand = registerCommand(app => {
  const repository = app.repository;
  return {
    command: COMMAND,
    /** Prints the notes themselves, which a caller redirects into a file. */
    printsDocument: true,
    describe: 'Generates a changelog per package from unreleased commits',
    /** Read, not owned: `publish.skip` is `publish`'s key, reused here on purpose - a package that is
     *  never distributed gets no release notes either. */
    configKeys: ['publish.skip'],
    config,
    examples: [
      { command: '$0 changelog', description: "# Auto-detects each package's own last release tag (or npm version)" },
      { command: '$0 changelog --from <hash> --write', description: '# Since a specific commit, written to file' },
    ],
    handler: async (args: Args) => {
      const from = args.from;
      const rebuild = !!args.rebuild;
      const write = args.write || rebuild;
      const logger = new Logger(args.logLevel ?? resolveRootLogLevel(repository));

      /**
       * **The panel replaces the static line, and only where it can actually draw.** That line
       * ("Detecting each package's last release...") answered "did it start" and then said nothing
       * for the rest of the run - which is the longer half: measured on a `panates/sqb` backfill,
       * boundary detection is 1.2s and reading the commits is 6.6s, one target at a time.
       *
       * Off it falls back to the line, because the two cases it is off in are exactly the two the
       * line is for: a pipe, and `--no-progress`.
       */
      const panel = new ProgressPanel(
        'CHANGELOG',
        (args.progress ?? resolveProgressConfig(repository)) !== false && !!process.stderr.isTTY,
        process.stderr,
      );
      if (!panel.enabled && (!from || from === ChangeHashService.AUTO)) {
        logger.info(colors.gray("Detecting each package's last release..."));
      }

      const options = {
        ...readPackageFilterOptions(args),
        from,
        filePath: args.filePath,
        fromRoot: args.fromRoot,
        includeSkipped: args.includeSkipped,
        version: args.releaseVersion,
        startingAt: args.startingAt,
        unreleased: args.unreleased,
        commitHash: args.commitHash,
        groupBy: args.groupBy,
        rebuild,
        progress: panelReporter(panel),
      };
      const changelog = app.getService('changelog');
      panel.detail = repository.name;
      panel.start(app.statusRegion);
      let entries: ChangelogService.Entry[];
      try {
        entries = write ? await changelog.generateToFile(options) : await changelog.getEntries(options);
      } finally {
        /** In a `finally`, or a throw leaves the redraw interval running and the cursor parked
         *  inside a half-drawn block - the process then prints its error over the panel. */
        panel.stop();
      }

      if (!entries.length) {
        logger.info(colors.gray('No unreleased changes.'));
        return;
      }
      if (!write) {
        for (const entry of entries) console.log(entry.content);
        return;
      }
      /**
       * **One line per file, not one per entry.** An entry is a *release*, so a backfill produces
       * several for the same file and printed per entry the run repeats `updated ... CHANGELOG.md`
       * once per release it found - twelve identical lines on a real repository, saying nothing
       * the first did not.
       *
       * The path is repository-relative and the label is gone with the repetition:
       * `packages/core/ CHANGELOG.md` already says which package it belongs to, and under
       * `changelog.groupBy: 'group'` the label names a group while the path names the file that
       * was actually written - which is what the reader is being told about.
       */
      for (const file of new Set(entries.map(e => e.file))) {
        logger.info(colors.green('updated'), path.relative(repository.dirname, file));
      }
    },
  };
});

/** `.rmanrc changelog.progress`, off the **root** - one panel for the run, so one answer for the
 *  repository, the rule `run`'s `concurrency` already follows. */
function resolveProgressConfig(repository: Repository): boolean | undefined {
  const v = repository.rootPackage.config?.changelog?.progress;
  return typeof v === 'boolean' ? v : undefined;
}

/**
 * The panel, driven by what `ChangelogService` reports.
 *
 * A label sits at `pending` between its two phases on purpose: `detect` finishing does not finish
 * the label, and the header's bar counts anything not pending as done - so marking it otherwise
 * would show the run complete while the slow half had not started.
 */
const PHASE_LABELS = {
  detect: 'detecting last release',
  commits: 'reading commits',
  render: 'writing changelog',
} as const;

function panelReporter(panel: ProgressPanel): ChangelogService.Progress {
  const items = new Map<string, ReturnType<ProgressPanel['addItem']>>();
  return {
    start(labels) {
      for (const label of labels) items.set(label, panel.addItem(label));
    },
    step(label, phase) {
      const item = items.get(label);
      if (!item) return;
      item.currentStep = PHASE_LABELS[phase];
      item.startedAt ??= Date.now();
      /**
       * **`detect` leaves the row pending on purpose.** Every label enters it at once and it is
       * over in milliseconds; showing all of them "running" would fill the panel with rows that
       * are about to go quiet again, and the header counts anything not pending as done.
       */
      item.status = phase === 'detect' ? 'pending' : 'running';
      /** The counter belongs to `commits` alone - there it counts real work, and a `(1/3)` over
       *  the other two would be counting phases, which the label already names. */
      item.stepIndex = undefined;
      item.stepsTotal = undefined;
    },
    commits(label, done, total) {
      const item = items.get(label);
      if (!item) return;
      /** **This is what the panel is for.** The row sat at one line for the whole of the slow
       *  phase - measured on `panates/sqb`, minutes for a full rebuild's 1825 commits - because
       *  the unit shown was files to write, and there is exactly one of those under
       *  `changelog.groupBy: 'group'`. The commits are the work. */
      item.stepsTotal = total;
      /** 0-based: the panel renders `stepIndex + 1`, the way `RunService` sets it. */
      item.stepIndex = Math.max(0, done - 1);
    },
    done(label, wrote) {
      const item = items.get(label);
      if (!item) return;
      /** Nothing to document is not a failure and not a success - it is the third thing the panel
       *  already has a word for. */
      item.status = wrote ? 'success' : 'skipped';
      item.finishedAt = Date.now();
    },
  };
}

export default changelogCommand;

declare module '../interfaces/rman-config.interface.js' {
  namespace RmanConfig {
    interface CommandConfigs extends RmanConfig.CommandContribution<
      ReturnType<typeof changelogCommand>,
      ChangelogExtraKeys
    > {}
  }
}
