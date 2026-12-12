import { spawn, type SpawnOptions } from 'node:child_process';
import os from 'node:os';
import type { RmanApplication } from '../core/application.js';
import { BinPath } from './bin-path.js';
import { trackChild } from './child-tracker.js';

/** What {@link exec} takes. Every field is optional. */
export interface ExecOptions {
  /**
   * The application whose technologies put a repository's locally installed binaries on PATH -
   * `node_modules/.bin` for a Node repository, whatever another technology uses.
   *
   * Omitted (a caller outside any repository) leaves the inherited PATH exactly as it was, which is
   * also what a repository naming no plugin gets.
   */
  /* Passed rather than looked up, so a command run against one repository can never pick up the
   * binaries of another in the same process. */
  app?: RmanApplication;
  /** 'inherit' streams the child directly to our stdio (used for non-TTY/CI passthrough).
   *  'stderr' does the same with the child's stdout sent to our stderr, for a command whose own
   *  stdout is a document. 'pipe' (default) captures output so the caller can drive a live view
   *  via onLine. */
  /* **'stderr' exists for `publish --json`**, whose stdout is one JSON document: `npm publish`
   * prints `+ pkg@1.0.0` and `docker login` prints `Login Succeeded` to stdout, and either would have
   * broken it. Nothing is lost on a terminal, where both streams land in the same place. */
  stdio?: 'inherit' | 'stderr' | 'pipe';
  /** The directory the command runs in, and the one binary directories are resolved from. Default
   *  `process.cwd()`. */
  cwd?: string;
  /** Variables laid **over** the child's environment - `process.env` with the repository's binary
   *  directories on PATH. A `PATH` given here replaces that PATH whole. */
  env?: Record<string, string | undefined>;
  /** Called once per line of output, with the stream it came from, as the child writes it. Only
   *  with `stdio: 'pipe'`; empty lines are passed too. */
  onLine?: (line: string, stdio: 'stderr' | 'stdout') => void;
  /** Reject on a non-zero exit (default `true`). Set false to read `code` instead - for a command
   *  whose failure is an expected answer rather than a problem (`docker buildx create --use` on a
   *  builder that already exists). */
  throwOnError?: boolean;
}

/** What {@link exec} resolves with. */
export interface ExecResult {
  /** The exit code. A child ended by a signal gets `128 +` the signal's number (143 for
   *  `SIGTERM`), as a shell reports it, and fails. A child that could not be spawned gets 1. */
  code?: number;
  /** Set when the command failed - a non-zero exit, or the shell could not be spawned. Only seen
   *  with `throwOnError: false`; otherwise the promise rejects with it. */
  error?: Error;
  /** Everything the child wrote, **stdout and stderr together** in arrival order. Empty unless
   *  `stdio` is `'pipe'`. */
  stdout?: string;
}

/**
 * Runs `command` **through a shell, as one string** - the right tool for a command line a config
 * author wrote, shell operators and all (`run.<script>`, `version` hooks, `rman exec`).
 *
 * It takes no argv and the shell is not optional. Arguments assembled in code go to `runBin`, which
 * spawns with no shell - so an interpolated value holding a space stays one argument and one
 * holding `;` stays data.
 *
 * @throws Error `Command failed (<code>)` on a non-zero exit, `Command was killed by <signal>` when
 *   a signal ended the child, or the spawn error, unless
 *   `throwOnError` is `false`.
 */
/* **It takes no argv and the shell is not optional**, deliberately: an `argv`/`shell: false` pair
 * would make this able to do `runBin`'s job badly, and for years nothing passed either. Keeping the
 * boundary in the *signature* is what stops a caller from having to know that rule. */
export async function exec(command: string, options?: ExecOptions): Promise<ExecResult> {
  const opts = {
    throwOnError: true,
    ...options,
  };
  opts.env = {
    ...BinPath.env({ cwd: opts.cwd, app: opts.app }),
    ...opts.env,
  };
  opts.cwd = opts.cwd || process.cwd();

  const spawnOptions: SpawnOptions = {
    stdio: opts.stdio === 'inherit' ? 'inherit' : opts.stdio === 'stderr' ? ['inherit', 2, 2] : 'pipe',
    env: opts.env,
    cwd: opts.cwd,
    shell: true,
    windowsHide: true,
  };

  const result: ExecResult = { code: undefined, stdout: '' };

  /** Separate buffers per stream - stdout/stderr chunks must never be spliced into the same line. */
  let stdoutBuffer = '';
  let stderrBuffer = '';
  const processLines = (data: string, stdio: 'stderr' | 'stdout', flush?: boolean) => {
    result.stdout += data;
    if (!opts.onLine) return;
    let buf = (stdio === 'stdout' ? stdoutBuffer : stderrBuffer) + data;
    /** Only synthesize a trailing newline if there's real unterminated content left - an
     *  already-empty buffer must not produce a spurious blank line on every flush. */
    if (flush && buf.length && !buf.endsWith('\n')) buf += '\n';
    let i: number;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      opts.onLine(line, stdio);
    }
    if (stdio === 'stdout') stdoutBuffer = buf;
    else stderrBuffer = buf;
  };

  const child = spawn(command, [], spawnOptions);
  trackChild(child);
  child.stdout?.on('data', data => processLines(String(data), 'stdout'));
  child.stderr?.on('data', data => processLines(String(data), 'stderr'));

  return new Promise((resolve, reject) => {
    let resolved = false;
    child.on('error', (err: any) => {
      processLines('', 'stdout', true);
      processLines('', 'stderr', true);
      if (resolved) return;
      resolved = true;
      result.code = typeof err?.errno === 'number' && err.errno > 0 ? err.errno : 1;
      result.error =
        typeof err === 'string'
          ? new Error(err)
          : err instanceof Error
            ? err
            : new Error(`Command failed (${result.code})`);
      if (opts.throwOnError) return reject(result.error);
      resolve(result);
    });
    child.on('close', (code: number | null, signal: NodeJS.Signals | null) => {
      processLines('', 'stdout', true);
      processLines('', 'stderr', true);
      if (resolved) return;
      resolved = true;
      if (code === null && signal) {
        result.code = 128 + (os.constants.signals[signal] ?? 0);
        result.error = new Error(`Command was killed by ${signal}`);
      } else {
        result.code = code ?? 0;
        if (code) result.error = new Error(`Command failed (${code})`);
      }
      if (result.error && opts.throwOnError) return reject(result.error);
      resolve(result);
    });
  });
}
