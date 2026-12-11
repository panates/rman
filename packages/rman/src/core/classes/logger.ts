import type { Repository } from './repository.js';

/**
 * How much a {@link Logger} prints. `silent` prints nothing; `error` prints failures only; `info`
 * adds routine progress; `verbose` adds extra detail. Each level includes the ones before it.
 */
export type LogLevel = 'silent' | 'error' | 'info' | 'verbose';
/** Every {@link LogLevel}, from least to most output. A level's index is its rank. */
export const LOG_LEVELS: LogLevel[] = ['silent', 'error', 'info', 'verbose'];

/**
 * Gates console output by verbosity (`--log-level`/`.rmanrc logLevel`) so a command's routine
 * narration can be turned down without losing failure output. Every method writes with
 * `console.log` (stdout), `error` included.
 *
 * @example
 * ```ts
 * const logger = new Logger(resolveRootLogLevel(repository));
 * logger.info('Starting...'); // suppressed if logLevel is 'silent' or 'error'
 * logger.error('Something failed'); // shown unless logLevel is 'silent'
 * ```
 */
/* The same semantics `run`'s own classic per-step log already used (see `resolveLogLevel` in
 * `services/run.service.ts`), centralized here so every command can respect `--log-level` instead
 * of reimplementing the checks, or ignoring it altogether via plain `console.log`. */
export class Logger {
  constructor(
    /** The current level. Assign to it to change what the following calls print. */
    public level: LogLevel,
  ) {}

  /** Routine narration - hidden at 'silent'/'error', shown at 'info'/'verbose'. */
  info(...args: unknown[]): void {
    if (LOG_LEVELS.indexOf(this.level) < LOG_LEVELS.indexOf('info')) return;
    console.log(...args);
  }

  /** Extra detail, shown only at 'verbose'. */
  verbose(...args: unknown[]): void {
    if (LOG_LEVELS.indexOf(this.level) < LOG_LEVELS.indexOf('verbose')) return;
    console.log(...args);
  }

  /** A real failure - hidden only at 'silent', shown at every other level regardless of 'info'/'verbose'. */
  error(...args: unknown[]): void {
    if (this.level === 'silent') return;
    console.log(...args);
  }
}

/** The root's own `.rmanrc logLevel` (a plain top-level key) - the base default a command falls
 *  back to once no explicit `--log-level`/option override applies. An invalid value is ignored,
 *  falling back to 'info' rather than failing the whole command. */
export function resolveRootLogLevel(repository: Repository): LogLevel {
  const v = repository.config?.logLevel;
  return typeof v === 'string' && (LOG_LEVELS as string[]).includes(v) ? (v as LogLevel) : 'info';
}
