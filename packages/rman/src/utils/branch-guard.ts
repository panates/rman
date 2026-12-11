import colors from 'ansi-colors';
import micromatch from 'micromatch';
import type { Argv } from 'yargs';
import type { Repository } from '../core/classes/repository.js';
import type { RmanConfig } from '../interfaces/rman-config.interface.js';
import { GitHelper } from './git.js';

/** Same idea as GitHub Actions' own `branches`/`branches-ignore` workflow filters - restricts a
 *  command to running only from certain branches (or refuses certain ones), instead of any. */
export interface BranchGuardOptions {
  /** Globs the current branch must match one of (`--allow-branch`). Unset falls back to the root
   *  config's `allowBranch`. */
  allowBranch?: string | string[];
  /** Globs the current branch must match none of (`--ignore-branch`). Unset falls back to the root
   *  config's `ignoreBranch`. */
  ignoreBranch?: string | string[];
}

/**
 * `--allow-branch`/`--ignore-branch` as a declaration, to spread into a command's `config` block.
 * Read them back with `readBranchGuardOptions` and check them with `assertAllowedBranch`.
 *
 * **`target: 'cli'`, even though `allowBranch` *is* a config key**: the config key is a repo-wide
 * core key read off the root, so a command that reads it names it in `configKeys`.
 */
/* See `packageFilterOptions` for why this is `satisfies` rather than an annotation.
 *
 * **The key is the camelCase one and `cliName` carries the flag's spelling.** `allowBranch` is what
 * a `.rmanrc` writes and what `assertAllowedBranch` reads off the config; `--allow-branch` is what
 * the shell sees. The `Argv` version relied on yargs converting one into the other silently, which
 * is why `applyBranchGuardOptions` declares `'allow-branch'` and `readBranchGuardOptions` reads
 * `args.allowBranch`.
 *
 * `allowBranch` is a repo-wide core key read off the root, not any command's - so it belongs on
 * `RmanConfig` directly. Declaring it `'both'` here would contribute `version.allowBranch`, which
 * nothing reads. */
export const branchGuardOptions = {
  allowBranch: {
    target: 'cli',
    cliName: 'allow-branch',
    describe:
      'Refuse to run unless the current branch matches this glob (repeatable) - default: .rmanrc ' +
      '"allowBranch", or no restriction at all',
    type: 'string',
  },
  ignoreBranch: {
    target: 'cli',
    cliName: 'ignore-branch',
    describe:
      'Refuse to run if the current branch matches this glob (repeatable) - default: .rmanrc ' +
      '"ignoreBranch", or no restriction at all',
    type: 'string',
  },
} satisfies Record<string, RmanConfig.CommandOption>;

/** Adds `--allow-branch`/`--ignore-branch` to a yargs command, with the same shape and describe
 *  text in every command that supports them. */
/* Mirrors `package-filter.ts`'s own `applyPackageFilterOptions`. */
export function applyBranchGuardOptions<T>(cmd: Argv<T>): Argv<T> {
  return cmd
    .option('allow-branch', {
      describe:
        'Refuse to run unless the current branch matches this glob (repeatable) - default: .rmanrc ' +
        '"allowBranch", or no restriction at all',
      type: 'string',
    })
    .option('ignore-branch', {
      describe:
        'Refuse to run if the current branch matches this glob (repeatable) - default: .rmanrc ' +
        '"ignoreBranch", or no restriction at all',
      type: 'string',
    });
}

/**
 * Reads `--allow-branch` / `--ignore-branch` back off a command's parsed argv. A flag not given is
 * `undefined`, so `assertAllowedBranch` falls back to the config for it.
 *
 * @param args - the parsed argv, camel-cased (`args.allowBranch`)
 */
export function readBranchGuardOptions(args: any): BranchGuardOptions {
  return {
    allowBranch: args.allowBranch as string | string[] | undefined,
    ignoreBranch: args.ignoreBranch as string | string[] | undefined,
  };
}

/**
 * Refuses to let the command continue when the current branch doesn't satisfy `options` - an
 * explicit CLI `allowBranch`/`ignoreBranch` replaces the root's own (cascade-free) `.rmanrc`
 * equivalent entirely; with neither set anywhere, every branch is allowed. A detached HEAD (or a
 * directory that isn't a git repository at all) is never blocked - there's no branch name to check
 * against.
 *
 * Already prints its own message and marks the error `logged` before throwing - callers just need
 * to `await` it before doing anything else.
 *
 * Each of the two is resolved on its own: `--allow-branch` replaces `allowBranch` and leaves
 * `ignoreBranch` from the config in force. Globs are matched with micromatch.
 *
 * @throws Error (marked `logged`) when the branch matches no `allowBranch` glob, or matches an
 *   `ignoreBranch` glob.
 */
/* CLI-over-config is the same precedence as `packageManager`'s own. Purely opt-in, same as GitHub
 * Actions' workflows running on every branch until a `branches:` filter is added. Printing and
 * marking `logged` matches every other guard check's convention in this codebase, e.g. `version`'s
 * own dirty-check. */
export async function assertAllowedBranch(repository: Repository, options: BranchGuardOptions = {}): Promise<void> {
  const allow = options.allowBranch ?? repository.config?.allowBranch;
  const ignore = options.ignoreBranch ?? repository.config?.ignoreBranch;
  if (!allow && !ignore) return;

  const git = new GitHelper({ cwd: repository.dirname });
  const branch = await git.currentBranch();
  if (!branch) return;

  if (allow && !micromatch.isMatch(branch, toArray(allow))) {
    fail(`Branch "${branch}" is not allowed to run this command (must match: ${toArray(allow).join(', ')})`);
  }
  if (ignore && micromatch.isMatch(branch, toArray(ignore))) {
    fail(`Branch "${branch}" is not allowed to run this command (blocked by: ${toArray(ignore).join(', ')})`);
  }
}

function toArray(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value];
}

function fail(message: string): never {
  console.log(colors.red(message));
  const err: any = new Error(message);
  err.logged = true;
  throw err;
}
