import type { LogLevel } from '../core/classes/logger.js';
import type { RmanConfig } from '../interfaces/rman-config.interface.js';
import type { RunService } from '../services/run.service.js';
import { branchGuardOptions } from './branch-guard.js';
import { fromRootOption, packageFilterOptions, readPackageFilterOptions } from './package-filter.js';

/**
 * The three scheduling flags any command that sweeps packages can take - `--parallel`, `--bail`,
 * `--progress`. Spread it into a command's options to get the flags spelled and behaving exactly as
 * `run`'s; read them back with {@link readParallelOptions}.
 *
 * **`--topo` is not in it.** A command that wants it declares it, and `forEachPackage` takes `topo`
 * as an option.
 *
 * The `describe` texts here name no `.rmanrc run.<script>` key.
 */
/* **Exported as a group for the reason `packageFilterOptions` is**: a command spreading it gets the
 * flags spelled and behaving exactly as `run`'s, where restating them means `--parallel` quietly
 * accepting a number on one command and not on another. `--parallel`'s `coerce` is the part nobody
 * would copy correctly - it takes a boolean *or* a number, and the type of the parsed value is read
 * off that function.
 *
 * **`--topo` is deliberately not in it.** `run`'s default is ordering on; a command reaching for
 * this is sweeping packages with an independent tool, where a wait nobody asked for costs the whole
 * point.
 *
 * The `describe` texts here name no `.rmanrc run.<script>` key, because a command using them owns
 * its own (`check.concurrency`) - which is also why `runOptions` keeps its own wording rather than
 * spreading this. */
export const parallelOptions = {
  parallel: {
    target: 'cli',
    describe: 'Max packages at once: omit/true for CPU count, a number for that many, false to run serially',
    /** Parses the flag as a boolean or a number: `'true'`/`'false'` as booleans, a number as that
     *  number, anything else as `true`. */
    /* No `type`: the flag takes a boolean *or* a number, and `coerce` is what says so - which is
     * also where `OptionValue` reads this option's type from. */
    coerce: (v: unknown): boolean | number | undefined => {
      if (v === undefined) return undefined;
      if (v === 'false' || v === false) return false;
      if (v === 'true' || v === true) return true;
      const n = Number(v);
      return Number.isFinite(n) ? n : true;
    },
  },
  bail: {
    target: 'cli',
    describe: 'Stop at the first failure. Default true.',
    type: 'boolean',
  },
  progress: {
    target: 'cli',
    describe: 'Show a live progress panel (default: true; auto-disabled when not a TTY)',
    type: 'boolean',
  },
} satisfies Record<string, RmanConfig.CommandOption>;

/** The scheduling half of `forEachPackage`'s options, read off argv - the mirror of
 *  `readRunOptions` for a command that declared `parallelOptions`. */
export function readParallelOptions(args: any): { parallel?: boolean | number; bail?: boolean; progress?: boolean } {
  return {
    parallel: args.parallel as boolean | number | undefined,
    bail: args.bail as boolean | undefined,
    progress: args.progress as boolean | undefined,
  };
}

/**
 * Everything `run`, `build` and `test` accept - the package filter, the branch guard, `--from-root`, and
 * the scheduling flags on top.
 *
 * Every option is `target: 'cli'`. The `.rmanrc` half of these lives at `run.<script>.concurrency`,
 * `.bail`, `.topo`, `.progress`.
 */
/* **In `utils/` rather than in `run.command.ts`, which is where the `Argv` version lived.** `build`
 * and `test` had to import it from a sibling command, which reads as a dependency between commands
 * and is not one: they share a declaration, the way they already share `packageFilterOptions`.
 *
 * The `.rmanrc` half is keyed by script name, so it is the one config shape that cannot be derived
 * from a flat option map and stays hand-written in `RmanConfig`. */
export const runOptions = {
  ...packageFilterOptions,
  ...branchGuardOptions,
  ...fromRootOption('Run'),
  parallel: {
    target: 'cli',
    describe:
      'Max packages to build at once: omit/true for CPU count (or .rmanrc run.<script>.concurrency), ' +
      'a number for that many, false to run serially. Packages always build in dependency order.',
    /** Parses the flag as a boolean or a number: `'true'`/`'false'` as booleans, a number as that
     *  number, anything else as `true`. */
    /* No `type`: the flag takes a boolean *or* a number, and `coerce` is what says so - which is
     * also where `OptionValue` reads this option's type from. */
    coerce: (v: unknown): boolean | number | undefined => {
      if (v === undefined) return undefined;
      if (v === 'false' || v === false) return false;
      if (v === 'true' || v === true) return true;
      const n = Number(v);
      return Number.isFinite(n) ? n : true;
    },
  },
  bail: {
    target: 'cli',
    describe: 'Stop on first failure (default: true, overridable per-package via .rmanrc run.<script>.bail)',
    type: 'boolean',
  },
  topo: {
    target: 'cli',
    describe:
      'Respect package dependency order: a package waits for its dependencies and is skipped if one ' +
      'fails. Set false for independent scripts (e.g. lint/test) - order becomes alphabetical and ' +
      'failures never skip other packages. Default: true, overridable per-package via .rmanrc run.<script>.topo.',
    type: 'boolean',
  },
  progress: {
    target: 'cli',
    describe: 'Show a live progress panel (default: true; auto-disabled when not a TTY; .rmanrc run.<script>.progress)',
    type: 'boolean',
  },
  changed: {
    target: 'cli',
    alias: 'c',
    describe:
      'Only run in packages you have touched but not pushed - uncommitted, or committed and not yet on the upstream branch. Not a release question; see "version --json" for that',
    type: 'boolean',
  },
  changedSince: {
    target: 'cli',
    cliName: 'changed-since',
    describe: 'Only run in packages that have changed since the given git commit/hash',
    type: 'string',
    /** `--changed-since` cannot be combined with `--changed`. */
    /* Declared on the option rather than as a separate `.conflicts()` call - one place says what
     * this flag is and what it cannot be combined with. */
    conflicts: 'changed',
  },
} satisfies Record<string, RmanConfig.CommandOption>;

/**
 * Reads the run options (`runOptions`, plus the package filters) back off a command's parsed argv
 * as `RunService.Options`. A flag not given is `undefined` there, which leaves the decision to
 * `.rmanrc run.<script>` or the service's default.
 *
 * @param args - the parsed argv, camel-cased (`args.changedSince`)
 */
export function readRunOptions(args: any): RunService.Options {
  return {
    ...readPackageFilterOptions(args),
    parallel: args.parallel as boolean | number | undefined,
    topo: args.topo as boolean,
    bail: args.bail as boolean,
    progress: args.progress as boolean,
    changed: args.changed as boolean,
    changedSince: args.changedSince as string | undefined,
    logLevel: args.logLevel as LogLevel | undefined,
    fromRoot: args.fromRoot as boolean,
  };
}
