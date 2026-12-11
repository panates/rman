import { AsyncLocalStorage } from 'node:async_hooks';
import os from 'node:os';
import path from 'node:path';
import { inspect } from 'node:util';
import colors from 'ansi-colors';
import { tokenize } from 'fast-tokenizer';
import { Task } from 'power-tasks';
import type { LogEvent, Reporter, ReportOrigin } from '../core/classes/log-sink.js';
import { LOG_LEVELS, Logger, type LogLevel, resolveRootLogLevel } from '../core/classes/logger.js';
import type { Package } from '../core/classes/package.js';
import { type ProgressItem, ProgressPanel } from '../core/classes/progress-panel.js';
import type { Repository } from '../core/classes/repository.js';
import { PanelReporter, PlainReporter } from '../core/classes/run-reporters.js';
import { Service } from '../core/classes/service.js';
import { ORIGINS } from '../core/config/merge-config.js';
import type { RunConditionFn, RunStepContext, RunStepFn, RunStepValue } from '../core/interfaces/run-step.js';
import { exec } from '../utils/exec.js';
import { filterPackages, type PackageFilterOptions } from '../utils/package-filter.js';
import { runBin } from '../utils/run-bin.js';

/**
 * Runs a script, or a function or a list of tasks, across the repository's packages under one
 * scheduler: concurrency, bail, dependency order and the progress panel. Reach it with
 * `app.getService('run')`.
 */
/* A service class - see `ListService` for the shape and `Service` for the three measured
 * consequences a namespace had.
 *
 * **Only `runScript` became a method**, because only it takes a repository. `getConfig`,
 * `parseIfExpr`, `normalizeScriptValue` and the rest take a `Package` or a raw value and stay
 * functions on the namespace below - the same rule that leaves `ChangeHashService` a namespace
 * entirely. Declared before the namespace, which TypeScript requires for the merge. */
export class RunService extends Service {
  /** The environment variable a run hands its children: every script already running above them,
   *  one `runKey` per line, so a nested rman can tell it was asked to run one of them again. */
  protected readonly runStackVar: string = 'RMAN_RUN_STACK';

  /**
   * Runs `script` in every selected package, in dependency order by default, with the live
   * progress panel when stdout is a terminal.
   *
   * A package's steps for `script` are its `.rmanrc "run.<script>"` `before`/`exec`/`after`
   * together with what its platform contributes (for a Node package, `package.json#scripts` with
   * `pre<script>`/`post<script>`). The config's `before` runs first and its `after` last; for
   * `exec` the package's own script wins unless `override: true` is set.
   *
   * - **The monorepo root never runs `script` itself.** Only its `before` and `after` steps run,
   *   once each: before every package and after every package.
   * - **Inside a package directory** only that package runs, and the root's steps do not, unless
   *   `options.fromRoot` is set.
   * - **A package is left out** when its `.rmanrc "skip"` or `run.<script>.skip` is `true`, when its
   *   `run.<script>.if` does not match, or when it has no steps for `script`.
   * - **When every package was filtered out** but some package defines `script`, it reports
   *   "Nothing to run" and returns without an error.
   * - `run.<script>.bail` in a package's config wins over `options.bail` for that package.
   *
   * @param script - The script name, e.g. `build`.
   * @param options - Package selection and scheduling. `commandName` is the word the plain log
   * lines use for this run and part of what detects a script that runs itself; default `run`.
   * @throws Error `No package defines a "<script>" script.` when no package (the monorepo root not
   * counted) has steps for it.
   * @throws Error when the same script of the same package is already running in a parent rman
   * (a script that calls rman to run itself).
   * @throws Error `"<script>" failed` when a step fails in any package.
   * @throws Error when a `run.<script>` step value is malformed, when `platform` names a platform no
   * package belongs to, when the packages form a dependency cycle under `topo`, or when
   * `changedSince` is not a commit git can diff against.
   *
   * The first three errors carry `logged: true`: the message was already printed.
   *
   * @example
   * ```ts
   * await app.getService('run').runScript('build');
   * await app.getService('run').runScript('test', { changed: true, parallel: false, bail: false });
   * ```
   */
  async runScript(script: string, options: RunService.Options & { commandName?: string } = {}): Promise<void> {
    const repository = this.repository;
    const commandName = options.commandName || 'run';
    const rootCfg = RunService.getConfig(repository.rootPackage, script);
    const logLevelDefault = resolveRootLogLevel(repository);

    /** Standing inside a single package's own directory scopes the run to just that package
     *  (and drops the root bookend below) unless `--from-root` asks for the whole repository anyway -
     *  a no-op when already at the root, or outside any known package. */
    const cwdScope = options.fromRoot ? undefined : repository.currentPackage;

    /** Global fallback for topo - individual packages can still override their own linking below,
     *  but the initial sort (topological vs alphabetical) has to be decided for the whole list at once. */
    const topo = resolveBool(options.topo, repository.rootPackage, script, 'topo', true);
    let packages = repository.getPackages({ toposort: topo, scope: cwdScope?.name });
    if (!topo) packages = [...packages].sort((a, b) => a.name.localeCompare(b.name));
    packages = filterPackages(packages, options);

    const changed = resolveBool(options.changed, repository.rootPackage, script, 'changed', false);
    const changedSince =
      options.changedSince ?? (typeof rootCfg.changedSince === 'string' ? rootCfg.changedSince : undefined);
    if (changed || changedSince) {
      const status = await repository.listStatus({ hash: changedSince });
      packages = packages.filter(p => status[p.selector] !== 'clean');
    }

    const concurrency = resolveConcurrency(
      options.parallel,
      resolveNumber(undefined, repository.rootPackage, script, 'concurrency', os.cpus().length),
    );
    const progress = resolveBool(options.progress, repository.rootPackage, script, 'progress', true);
    const panel = new ProgressPanel(
      `RUN ${script}`,
      !!process.stdout.isTTY && progress && !repository.app.logSink?.json,
    );

    /** Shared across all `if: changed[ = hash]` evaluations so the same reference is only `git`-queried once. */
    const ifStatusCache = new Map<string, Record<string, Repository.PackageStatus>>();

    /** Repo-wide bookend: root's own pre/post hooks run once each, exclusively, around every package
     *  (unless root itself opts out via `run.<script>.skip`, fails its own `run.<script>.if`, or the
     *  run is scoped to a single package by `cwdScope` - a repo-wide bookend has no place there).
     *
     *  Only in a monorepo. Without one the root *is* the single package, already in the loop below
     *  with the same hooks and the same directory - a bookend would simply run each of them a
     *  second time. */
    /** Short-circuited deliberately: a root already out of the run for a structural reason must not
     *  have its `if` evaluated, now that evaluating one can mean calling the repository's own code. */
    const rootSkipped =
      !!cwdScope ||
      !repository.monorepo ||
      rootCfg.skip === true ||
      !(await passesIf(repository, repository.rootPackage, rootCfg.if, repository.dirname, ifStatusCache, cwdScope, [
        'run',
        script,
      ]));
    const rootSteps = rootSkipped ? [] : getScriptSteps(repository.rootPackage, script);
    /** Filtered on the slot, not on `'pre' + script`: the step labels are `before`/`exec`/`after`
     *  now - the same words the config uses - rather than npm's `pre<script>` naming, which moved
     *  out with the package.json source. */
    const bookend = (slot: 'before' | 'after', name: string): RunService.PackagePlan | undefined => {
      const steps = rootSteps.filter(s => s.name === slot);
      if (!steps.length) return undefined;
      return {
        pkg: repository.rootPackage,
        name,
        label: 'root',
        steps,
        cwd: repository.dirname,
        scopedTo: cwdScope,
        at: ['run', script],
        topo: false,
        bail: resolveBail(options.bail, repository.rootPackage, script, true),
        logLevel: resolveLogLevel(options.logLevel, repository.rootPackage, script, logLevelDefault),
      };
    };
    const before = bookend('before', 'root (pre)');
    const after = bookend('after', 'root (post)');

    const plans: RunService.PackagePlan[] = [];
    for (const pkg of packages) {
      const pkgCfg = RunService.getConfig(pkg, script);
      if (pkgCfg.skip === true) continue;
      if (!(await passesIf(repository, pkg, pkgCfg.if, pkg.dirname, ifStatusCache, cwdScope, ['run', script])))
        continue;
      const steps = getScriptSteps(pkg, script);
      if (!steps.length) continue;
      plans.push({
        pkg,
        name: pkg.name,
        label: pkg.name,
        steps,
        cwd: pkg.dirname,
        scopedTo: cwdScope,
        at: ['run', script],
        topo: resolveBool(options.topo, pkg, script, 'topo', topo),
        bail: resolveBail(options.bail, pkg, script, true),
        logLevel: resolveLogLevel(options.logLevel, pkg, script, logLevelDefault),
      });
    }

    if (!plans.length && !before && !after) {
      /**
       * Two different nothings, and only one of them is fine.
       *
       * Nobody in the repository defines this script at all: the name is a mistake - a typo, or a
       * script that used to exist - and `npm run` fails on exactly this. Staying silent is how
       * `rman run qc` sat in a CI pipeline for months reporting success while running nothing, with
       * `qc` defined only on the root (whose own scripts a monorepo never runs, only its
       * `pre`/`post` bookends).
       *
       * Everything was filtered out instead - `--scope`, `--changed`, `run.<script>.skip`, an
       * `if:` that didn't match: zero is the correct answer to what was asked, and asking "build
       * only what changed" when nothing changed must not fail a pipeline.
       */
      /** `getPackages()` and nothing else - in a monorepo that excludes the root, which is the
       *  point: the root contributes only `pre`/`post` bookends, never the script itself, so a
       *  `qc` defined *only* there is exactly the mistake above rather than an excuse for it. (And
       *  had the root contributed a bookend, there would be a plan.) In a single-package
       *  repository the root *is* the one package, and is covered. */
      const definedSomewhere = repository.getPackages().some(pkg => getScriptSteps(pkg, script).length > 0);
      if (definedSomewhere) {
        this.say('info', `Nothing to run - every package was filtered out of "${script}".`);
        return;
      }
      const message = `No package defines a "${script}" script.`;
      this.say('error', message);
      const err: any = new Error(message);
      err.logged = true;
      throw err;
    }

    await this.schedule({ panel, concurrency, commandName, failureLabel: `"${script}"`, before, plans, after });
  }

  /**
   * **The scheduler, shared by every driver that runs work per package.**
   *
   * `runScript` is one driver and `forEachPackage` is the other; both hand over a plan per package
   * and get the same machinery, which is the point of this being a method rather than a shape each
   * one builds for itself. Four things have had to be fixed in it this month alone - the status
   * region handover, the depth-counted console patch, the per-row command, the failed list - and a
   * second copy would have needed each fix twice, with nothing reporting the one that was missed.
   *
   * Throws when any package failed, with `logged` set: the panel has already printed the recap.
   */
  protected async schedule(options: {
    panel: ProgressPanel;
    concurrency: number;
    /** What the panel-off log lines call this run (`run`, `build`, `check`). */
    commandName: string;
    /** Named in the failure thrown when a package fails - `"build" failed`. */
    failureLabel: string;
    /** A repo-wide bookend run first, alone, which every package then waits for. */
    before?: RunService.PackagePlan;
    plans: RunService.PackagePlan[];
    /** A repo-wide bookend run last, alone, after every package. */
    after?: RunService.PackagePlan;
  }): Promise<void> {
    const { panel, concurrency, commandName } = options;
    /**
     * **A script that runs itself is refused before anything starts.** Reported from peacox-ui: a
     * local rman 2.34 that could not read `pnpm-workspace.yaml` took the monorepo for one package,
     * ran the root's `build` script - `rman build` - and that rman did the same, a new nested rman
     * every ~20s until stopped. The same loop is one line away for anyone: a package's own `build`
     * that calls `rman build`, or a root `before` hook that calls the command it hooks. Each run
     * passes the scripts it is running down to its children (`runStackVar`); a run asked for one of
     * those again fails here instead of recursing.
     */
    const parentStack = (process.env[this.runStackVar] ?? '').split('\n').filter(Boolean);
    for (const plan of [options.before, ...options.plans, options.after]) {
      if (!plan || !parentStack.includes(this.runKey(plan, commandName))) continue;
      const err: any = new Error(
        `"${plan.at?.[plan.at.length - 1] ?? commandName}" of ${plan.label} is already running in a parent rman - ` +
          `its script calls rman to run itself, which would never end. Check the script in ${plan.cwd}.`,
      );
      this.say('error', err.message);
      err.logged = true;
      throw err;
    }
    const stackFor = (plan: RunService.PackagePlan) => [...parentStack, this.runKey(plan, commandName)].join('\n');
    /** Every event of the run is produced once, here, and rendered by each reporter - the screen
     *  (panel or plain lines, or neither under `--json`) and the log. See `Reporter`. */
    const reporters = this.reportersFor(commandName, panel);
    const emit = (event: LogEvent, origin?: ReportOrigin) => {
      for (const reporter of reporters) reporter.report(event, origin);
    };
    /** What a child is started with so the reporters can render it - colour where one prints it. */
    const childEnv = Object.assign({}, ...reporters.map(r => r.childEnv ?? {})) as Record<string, string>;
    const runStarted = Date.now();

    /** Set once the aggregate Task exists, so a package's own failure can trigger a manual
     *  abort using *its own* resolved bail setting (see `runSteps` below) - power-tasks' own
     *  `bail` is a single blanket policy for the whole batch, it can't vary per package. */
    let rootTask: Task | undefined;
    /** One `git` query per reference for every step's `if: changed`, as the scripts' share one. */
    const stepIfCache = new Map<string, Record<string, Repository.PackageStatus>>();

    const runSteps = async (
      ctx: ProgressItem,
      plan: RunService.PackagePlan,
      steps: RunService.ScriptStep[],
      /**
       * Which slice of the package's steps this call runs, when a `topo` step split it in two.
       * `from` keeps `stepIndex` counting across the pair, so one panel row spans both tasks and
       * still reports `(4/9)` rather than restarting; `more` says another call is coming, so this
       * one must not mark the package finished.
       */
      part?: { from: number; more?: boolean },
    ) => {
      const { pkg, cwd, bail: pkgBail, logLevel: pkgLogLevel, label: pkgLabel, scopedTo, at } = plan;
      const from = part?.from ?? 0;
      /** Only the first part starts the clock: the row's elapsed time is the package's, and a
       *  package waiting at a `topo` barrier is waiting as part of its own run. */
      if (!from) {
        ctx.status = 'running';
        ctx.startedAt = Date.now();
      }
      try {
        for (let i = from; i < steps.length; i++) {
          const step = steps[i];
          /** Asked when the step's turn comes, not when the plan is made - a condition may read
           *  what the steps before it left behind. A step that says no is passed over in silence:
           *  it is not a failure, and announcing it on every package would bury the steps that ran. */
          if (
            step.if !== undefined &&
            !(await passesIf(pkg.repository, pkg, step.if, cwd, stepIfCache, scopedTo, at))
          ) {
            continue;
          }
          ctx.currentStep = step.name;
          /** The command for a shell step, the function's own name for a JS one - and a bare
           *  marker for an anonymous function, which is still worth saying: the slot label alone
           *  does not distinguish a JS step from a shell one. `step.label` is not used directly
           *  because for a function it already folds the slot in (`before (js)`), which the row
           *  prints two characters to its left. */
          const stepLabel = step.command ?? (step.run?.name ? `${step.run.name}()` : '(js function)');
          ctx.currentCommand = stepLabel;
          /** A function step names itself until it spawns something, and takes its name back when
           *  that returns - so the row says `tsc -b tsconfig.json` for as long as tsc is up. */
          const onCommand = (command: string | undefined) => {
            ctx.currentCommand = command ?? stepLabel;
          };
          ctx.stepIndex = i;
          const stepStart = Date.now();
          const origin: ReportOrigin = { item: ctx, logLevel: pkgLogLevel, label: step.label };
          /** Every step is bracketed - `start` before, `end` after whatever happened - and every line
           *  it produces is an `output` event, whichever reporters render them. */
          emit({ event: 'start', package: pkgLabel, step: step.name, command: stepLabel }, origin);
          const onLine = (line: string, stream: 'stdout' | 'stderr' = 'stdout', level?: 'error') =>
            emit({ event: 'output', package: pkgLabel, stream, line, ...(level && { level }) }, origin);
          let stepError: Error | undefined;
          try {
            /**
             * **Piped, never inherited - the child never sees a terminal**, whether or not a panel is
             * drawing. Every line comes back as an event and the reporters print or store it. A child
             * that finds a TTY draws its own live output, and a build is mostly other CLIs: the
             * shared preset's `run.build` is `rman check`, `rman lint`, `rman clean` and `tsc`.
             * Reported as `rman build --no-progress` printing progress and losing its logs: a nested
             * `rman check` drew its own panel inside a run asked not to draw one.
             *
             * **No TTY is the convention every well-behaved CLI already honours**, which is why it
             * beats telling children about `--no-progress`: an environment variable would reach
             * nested rman and nothing else. The cost, stated: a child cannot prompt. Nothing in a
             * run step should.
             */
            if (step.run) await runFunctionStep(step.run, pkg, cwd, onLine, onCommand, scopedTo, at);
            else {
              await exec(step.command, {
                cwd,
                stdio: 'pipe',
                onLine,
                env: { ...childEnv, [this.runStackVar]: stackFor(plan) },
                app: pkg.repository.app,
              });
            }
          } catch (e) {
            /**
             * **Normalized to an `Error`, because a *falsy* throw was indistinguishable from no
             * failure at all.** This was `let stepError: any` with
             * `if (stepError) throw stepError` below, so a step doing `throw undefined` - legal
             * JavaScript, and what a rejected promise carrying nothing gives you - left `stepError`
             * falsy: the step line printed **success**, nothing was rethrown, and the run exited 0.
             * A step that fails while reporting success is the one outcome this slot exists to rule
             * out.
             */
            stepError = e instanceof Error ? e : new Error(messageOf(e));
          }
          emit(
            {
              event: 'end',
              package: pkgLabel,
              step: step.name,
              status: stepError ? 'failed' : 'success',
              ms: Date.now() - stepStart,
              error: stepError?.message,
            },
            origin,
          );
          if (stepError) throw stepError;
        }
        /** Another part is coming, so the package is not done - and it is about to sit at the
         *  barrier, which the row says out loud rather than leaving the last step's command on
         *  screen as though it were still running. (The setter clears the row's last output line,
         *  which would otherwise read as that step's.) */
        if (part?.more) {
          ctx.currentStep = 'waiting';
          ctx.currentCommand = 'waiting for dependencies';
          return;
        }
        ctx.status = 'success';
      } catch (e) {
        ctx.status = 'failed';
        if (pkgBail) rootTask?.abort();
        throw e;
      } finally {
        if (!part?.more || ctx.status === 'failed') ctx.finishedAt = Date.now();
      }
    };

    const children: Task[] = [];

    /** Row and task names are the plan's, and a package's is its package name - which is what lets
     *  the dependency edges below be handed to power-tasks as names. Mapped rather than assumed, so
     *  a driver labelling its rows differently does not silently lose its ordering. */
    const taskOf = new Map(options.plans.map(plan => [plan.pkg.name, plan.name]));

    if (options.before) {
      const plan = options.before;
      const ctx = panel.addItem(plan.name, plan.steps.length);
      children.push(new Task(() => runSteps(ctx, plan, plan.steps), { name: plan.name, exclusive: true }));
    }

    for (const plan of options.plans) {
      const ctx = panel.addItem(plan.name, plan.steps.length);
      const steps = plan.steps;
      /** power-tasks identifies a task by its name string, so the graph is handed over as names -
       *  the references are what rman reasons with, the names are what the scheduler wants. */
      const waitsFor = plan.topo
        ? plan.pkg.dependencies.map(d => taskOf.get(d.name)).filter((name): name is string => !!name)
        : [];

      /**
       * **Where this package starts waiting for its dependencies**, or `-1` for not at all.
       *
       * The first step marked `true`. With none, the first step that says nothing - an unmarked
       * step takes `run.<script>.topo`, which got here only by being on. Only a script whose every
       * step says `false` does not wait.
       *
       * A step marked `false` frees itself and nothing else. It used to free the whole script: any
       * mention of `topo` was read as the complete statement, so one `after: { topo: false }` from
       * a shared preset left every unmarked step beside it - a repository's own `before`, a
       * package's own `build` script - running with no wait at all. Measured on opra, where
       * `@opra/angular`'s `ng build` started while `@opra/client` was still cleaning.
       */
      const barrier = !plan.topo ? -1 : this.barrierOf(steps);

      /**
       * **Split only when the wait is in the middle of the package and there is something to wait
       * for.** A barrier at step 0 is one task, as it always was; a package with no in-run
       * dependencies has nothing to wait for wherever its barrier sits, and a second task would buy
       * an empty wait and a second panel transition for it.
       */
      if (barrier > 0 && waitsFor.length) {
        /** A name of its own, because power-tasks addresses tasks by name and the plan's name has to
         *  stay the *whole* package: a dependency waiting on it, and the root's post bookend
         *  waiting on all of them, both mean "everything this package does". */
        const freeName = `${plan.name} (pre-topo)`;
        children.push(
          new Task(() => runSteps(ctx, plan, steps.slice(0, barrier), { from: 0, more: true }), {
            name: freeName,
            dependencies: options.before ? [options.before.name] : [],
          }),
        );
        children.push(
          new Task(() => runSteps(ctx, plan, steps, { from: barrier }), {
            name: plan.name,
            dependencies: [freeName, ...waitsFor],
          }),
        );
        continue;
      }

      const dependencies = barrier < 0 ? [] : [...waitsFor];
      if (options.before) dependencies.push(options.before.name);
      children.push(new Task(() => runSteps(ctx, plan, steps), { name: plan.name, dependencies }));
    }

    if (options.after) {
      const plan = options.after;
      const ctx = panel.addItem(plan.name, plan.steps.length);
      children.push(
        new Task(() => runSteps(ctx, plan, plan.steps), {
          name: plan.name,
          exclusive: true,
          /** Must wait for every package task to finish, not just be "exclusive" once it starts. */
          dependencies: [...taskOf.values()],
        }),
      );
    }

    panel.detail = this.repository.name;
    panel.start(this.repository.app.statusRegion);
    /**
     * **With no panel, the status line is silenced for the run as well** - not handed over, silenced:
     * the children's lines are printed straight to the terminal (see the panel-off path in
     * `runSteps`), and a spinner redrawing in place moves the cursor up over whatever was printed
     * since. This is the case `--no-progress` does not cover, since the CLI never draws the line under
     * that flag: a panel turned off by `.rmanrc run.<script>.progress: false`, or by stdout being
     * redirected while stderr is still a terminal.
     *
     * It used to be left drawing on the grounds that it was "the one thing such a run still shows".
     * That held while the children inherited the terminal and nothing was printed past it; once the
     * run prints their lines itself, the two cannot share the screen.
     */
    const statusRegion = this.repository.app.statusRegion;
    const muted = !panel.enabled && !!statusRegion?.live;
    if (muted) statusRegion!.suspend({ passThrough: text => process.stderr.write(text) });

    try {
      /** bail:false here - each package's own resolved bail setting decides whether to call
       *  `rootTask.abort()` itself (see `runSteps`), since power-tasks' own `bail` can't vary per package. */
      rootTask = new Task(children, { concurrency, bail: false });
      await rootTask.toPromise();
    } catch {
      // Swallowed on purpose: whether the root promise rejected says nothing reliable about the
      // run - see below. The per-package tallies are what decide.
    } finally {
      /** A package's own `bail` aborts the root task, which settles its promise *immediately* while
       *  the packages already in flight keep running. Waiting for every child here is what makes
       *  the summary below describe a finished run rather than a snapshot of one still going -
       *  measured: it printed "0 succeeded, 1 failed, 3 skipped" and then three of those "skipped"
       *  packages went on to succeed. */
      await Promise.allSettled(children.map(child => child.toPromise()));
      panel.stop();
      if (muted) statusRegion!.resume();
    }

    /** Counted once, then reported - a screen reporter prints the recap from the same tally, so the
     *  prose and the `summary` event cannot disagree. */
    const summary = panel.tally();
    emit({
      event: 'summary',
      succeeded: summary.successCount,
      failed: summary.failedCount,
      skipped: summary.skippedCount,
      ms: Date.now() - runStarted,
    });

    /** The tallies, never `rootTask.toPromise()`'s own outcome: with a sibling still in flight at
     *  the moment one package failed, that promise *resolves*, and this command used to exit 0 on a
     *  run it had just reported as failed - non-deterministically, since it came down to which
     *  packages happened to still be running (measured: `1 0 1 1 0` across five identical runs).
     *  A single failed package must fail the command, every time. */
    if (summary.failedCount > 0) {
      const err: any = new Error(`${options.failureLabel} failed`);
      err.logged = true;
      throw err;
    }
  }

  /**
   * Runs `fn` once per package, under the same scheduler `run` uses - concurrency, `--bail`,
   * dependency order, the progress panel, and `console` routed to the right row.
   *
   * **This is what a command reaches for instead of a `for` loop.**
   *
   * `fn` is handed exactly what a **function step** gets - `pkg`, `cwd`, a `runBin` already bound to
   * that package's directory and this run's log level, and a `logger`.
   *
   * Ordering is **off** unless `topo` asks for it. An empty `packages` list returns at once.
   * `packages` is used as given: no filter and no `.rmanrc "skip"` is applied.
   *
   * @throws Error `"<label>" failed` when `fn` fails for any package, with `logged: true`.
   * @throws Error when one of the packages is already running the same sweep in a parent rman.
   *
   * @example
   * ```ts
   * await app.getService('run').forEachPackage(packages, async function check({ runBin }) {
   *   await runBin('dpdm', ['-T', 'src/index.ts']);
   * }, { label: 'check' });
   * ```
   */
  /* `check` was that loop: `await runBin(...)` per package, which ignores `--parallel` outright,
   * draws no panel, and had re-implemented `--bail`, the package filters, the two-endings rule and a
   * summary line - about sixty lines of this service, already drifted (its own tally counted
   * packages a bail had skipped as successes, a bug fixed here separately). Measured on
   * `panates/opra`: nineteen packages at 0.4-0.9s each, so eleven seconds of wall clock where the
   * work is entirely independent.
   *
   * Handing `fn` a bound `runBin` and `logger` is the answer to the complaint this exists for: an
   * imported `runBin` knows neither, and a command reaching for one had to thread `cwd`, `app` and
   * `logLevel` through by hand at every call.
   *
   * Ordering is off by default: a command sweeping packages with an independent tool is the common
   * case, and a wait nobody asked for is the more expensive mistake here. */
  async forEachPackage(
    packages: readonly Package[],
    fn: RunStepFn,
    options: RunService.ForEachOptions = {},
  ): Promise<void> {
    const repository = this.repository;
    const label = options.label ?? 'each';
    const logLevel = options.logLevel ?? resolveRootLogLevel(repository);
    const concurrency = resolveConcurrency(options.parallel, os.cpus().length);
    const panel = new ProgressPanel(
      label.toUpperCase(),
      !!process.stdout.isTTY && options.progress !== false && !repository.app.logSink?.json,
    );

    /** Nothing to do is not a failure, and the caller is the one that can tell the two endings
     *  apart - it knows why its list is empty. `check` says so itself and returns. */
    if (!packages.length) return;

    /**
     * **The step's label is the function's own name, and empty for an anonymous one** - never the
     * run's label repeated. A sweep has one step whose slot name is already the label, so falling
     * back to it printed the same word three times on the panel-off line:
     * `info check @opra/testing ┆ check success ┆ check`. The panel path never had it - a row shows
     * whatever `runBin` spawned (`dpdm -T ...`) as soon as there is one.
     */
    const steps: RunService.ScriptStep[] = [{ name: label, label: fn.name, run: fn }];
    const plans = packages.map(pkg => ({
      pkg,
      name: pkg.name,
      label: pkg.name,
      /** One step object per package, not one shared: `ScriptStep` is read for `topo` and the row's
       *  own labels, and a shared object would be fine today and a race the day a driver writes to
       *  it. */
      steps: [...steps],
      cwd: pkg.dirname,
      topo: options.topo === true,
      bail: options.bail !== false,
      logLevel,
    }));

    await this.schedule({
      panel,
      concurrency,
      commandName: label,
      failureLabel: `"${label}"`,
      plans,
    });
  }

  /**
   * Runs `tasks` with at most `parallel` of them in flight - `Promise.all` under the repository's
   * own concurrency rule.
   *
   * **The low-level half of `forEachPackage`, for work that is not per package** - sharding a file
   * list across cores, say. It buys the concurrency limit and nothing else: there is no panel row,
   * nothing named in a failure, and no dependency order. Prefer `forEachPackage` for per-package
   * work.
   *
   * **Settles the tasks already in flight before rejecting**, and starts no new task after the
   * first failure.
   */
  /* A bare list of functions carries no name, so there is no panel row to label, nothing to name in
   * a failure, and no dependency to order by. That is why it is the second thing to reach for, not
   * the first.
   *
   * Settling first because a plain `Promise.all` rejects on the first failure while its siblings
   * keep running - with child processes behind them, that leaves output arriving after the command
   * has reported and exited. */
  async parallel<T>(tasks: readonly (() => Promise<T>)[], options: { parallel?: boolean | number } = {}): Promise<T[]> {
    const limit = Math.max(1, resolveConcurrency(options.parallel, os.cpus().length));
    const results: T[] = new Array(tasks.length);
    const running = new Set<Promise<void>>();
    let failure: unknown;
    let failed = false;

    for (let i = 0; i < tasks.length; i++) {
      if (failed) break;
      const index = i;
      const started = (async () => {
        results[index] = await tasks[index]!();
      })().catch(error => {
        if (!failed) {
          failed = true;
          failure = error;
        }
      });
      running.add(started);
      void started.finally(() => running.delete(started));
      if (running.size >= limit) await Promise.race(running);
    }

    await Promise.allSettled(running);
    if (failed) throw failure;
    return results;
  }

  /**
   * The index of the step a package waits for its dependencies before, or `-1` when every step is
   * marked `topo: false`: the first step marked `true`, else the first unmarked one.
   */
  protected barrierOf(steps: readonly { topo?: boolean }[]): number {
    /* No steps still waits, as it always did: dependents wait on this package's task, so one that
     * skipped the wait would let them past its own dependencies. */
    if (!steps.length) return 0;
    const marked = steps.findIndex(s => s.topo === true);
    if (marked >= 0) return marked;
    return steps.findIndex(s => s.topo === undefined);
  }

  /** What identifies one script of one package in `runStackVar`: where it sits in the config (or
   *  the command, for a `forEachPackage` sweep), the plan's name and its directory. */
  protected runKey(plan: RunService.PackagePlan, commandName: string): string {
    return `${plan.at?.join('.') ?? commandName}:${plan.name}@${plan.cwd}`;
  }

  /**
   * A line of rman's own about the run - "nothing to run", "no package defines it" - on the console
   * as prose, or as a `message` event under `--json`, where stdout belongs to the events. Also in the
   * log file when there is one.
   */
  protected say(level: 'info' | 'error', message: string): void {
    for (const reporter of this.reportersFor('run')) reporter.report({ event: 'message', level, message });
  }

  /**
   * Who renders a run: the panel when it draws, plain lines when it does not, neither under `--json`
   * (stdout belongs to the events) - plus the run's log, when the CLI asked for one.
   */
  protected reportersFor(commandName: string, panel?: ProgressPanel): Reporter[] {
    const sink = this.repository.app.logSink;
    const reporters: Reporter[] = [];
    if (!sink?.json) {
      reporters.push(panel?.enabled ? new PanelReporter(commandName, panel) : new PlainReporter(commandName, panel));
    }
    if (sink?.active) reporters.push(sink);
    return reporters;
  }
}

/** Types and helpers used by {@link RunService}. */
export namespace RunService {
  /** Options of `RunService.runScript`. The inherited fields select packages by name, platform and
   *  dependency edge. An option left out falls back to the `.rmanrc "run.<script>"` block, as each
   *  field says. */
  export interface Options extends PackageFilterOptions {
    /** Max packages built at once: a number = that many, `false` = serial (1), `true` = CPU count.
     *  Omitted: the root's `.rmanrc run.<script>.concurrency`, else the CPU count. */
    parallel?: boolean | number;
    /** Respect the package dependency graph: a package waits for its dependencies and is skipped
     *  if one fails. Default true (right for `build`). Set false for scripts like `lint`/`test`
     *  where packages are independent - order becomes alphabetical and one package's failure
     *  (or its dependency's) never skips another. Omitted: the root's `run.<script>.topo` picks
     *  the order and each package's own decides whether it waits, else true. */
    topo?: boolean;
    /** Abort the rest of the run once a package fails. Default true. A package's own
     *  `run.<script>.bail` wins over this for that package. */
    bail?: boolean;
    /** Only run in packages with uncommitted changes, or with commits not yet on the upstream
     *  branch. Default: `run.<script>.changed` of the root, else false. */
    changed?: boolean;
    /** Only run in packages with a file that differs from this commit (any ref git accepts),
     *  committed or not. Default: `run.<script>.changedSince` of the root. */
    changedSince?: string;
    /** Show the live progress panel. Default: the root's `run.<script>.progress`, else true;
     *  auto-disabled when stdout isn't a TTY. */
    progress?: boolean;
    /** Verbosity of the classic per-step log (only applies when the live panel is off). Falls back to
     *  the package's `run.<script>.logLevel`, then the root's `.rmanrc logLevel`, then 'info' - see
     *  `resolveRootLogLevel`. */
    logLevel?: LogLevel;
    /** Run across the whole repository even when the current directory is inside a single package
     *  (which otherwise scopes the run to just that package, and skips the root's own pre/post
     *  bookend - see `Repository.currentPackage`). Has no effect when already at the repository
     *  root, or outside any known package. */
    fromRoot?: boolean;
  }

  /** What `forEachPackage` takes - the scheduling half of `Options`, with no script to read it from
   *  the config and no package filtering, which the caller has already done. */
  export interface ForEachOptions {
    /** Max packages at once: `true`/omitted = CPU count, a number = that many, `false` = serial. */
    parallel?: boolean | number;
    /** Stop the batch at the first failure. Default `true`, as `run`'s is. */
    bail?: boolean;
    /** Wait for a package's dependencies before running it. **Default `false`**, unlike `run`'s. */
    /* A command sweeping packages with an independent tool is the common case here, and a wait
     * nobody asked for costs the whole point of the call. */
    topo?: boolean;
    /** Show the live progress panel. Default true; auto-disabled when stdout isn't a TTY. */
    progress?: boolean;
    /** Verbosity of the classic per-package log (only applies when the live panel is off). Default:
     *  the root's `.rmanrc logLevel`, then `'info'`. */
    logLevel?: LogLevel;
    /** The panel's title, the row's step name and the word in the failure - the command's own name
     *  (`check`) reads best. Default `'each'`. */
    label?: string;
  }

  /**
   * One package's share of a scheduled run: what to do, where, and under which rules - the unit the
   * scheduler takes.
   */
  /* **The unit the scheduler takes, and why it is a package rather than a bare function.** A row has
   * to be named for the panel to label it, for the summary to say which package failed, and for the
   * failed list to have something to list; a dependency edge has to name a package for ordering to
   * mean anything. A `(() => Promise<void>)[]` carries neither, which is what makes it the wrong
   * shape for this even though it is the obvious one. */
  export interface PackagePlan {
    /** The package the steps belong to - the root package for a bookend. */
    pkg: Package;
    /** The panel row's name and the task's - unique within the run, and a package's own name, which
     *  is what lets dependency edges be handed to power-tasks as names. */
    name: string;
    /** What the panel-off log line calls it: the package's name, or `root` for a bookend. */
    label: string;
    /** The steps to run, in order. */
    steps: ScriptStep[];
    /** The directory the steps run in - the package's own, or the repository root for a bookend. */
    cwd: string;
    /** The package the run was narrowed to by the directory it started in - `RunStepContext.scopedTo`. */
    scopedTo?: Package;
    /** Where this script sits in the config (`['run', 'build']`) - what `RunStepContext.vars` is
     *  scoped to. Unset for a run with no script of its own, whose steps see the top-level `vars`. */
    at?: readonly string[];
    /** Wait for the package's dependencies in the same run before its first waiting step. */
    topo: boolean;
    /** Abort the whole run when this package fails. */
    bail: boolean;
    /** Verbosity of this package's plain log lines. */
    logLevel: LogLevel;
  }

  /*
   * A package's `.rmanrc` (cascaded) can configure `run.<script>.*` - e.g.
   *   run:
   *     build:
   *       concurrency: 2
   *     lint:
   *       topo: false
   *       bail: false
   * and a package can opt itself out of a script entirely:
   *   run:
   *     build:
   *       skip: true
   * or supply the command(s) to run when its own package.json doesn't define this script (or its
   * pre/post hooks) at all - a single string, or an array to run several in sequence - see
   * `getScriptSteps`:
   *   run:
   *     build:
   *       before: [node ./generate.js, node ./validate.js]
   *       exec: tsc -b
   *       after: node ./copy-assets.js
   *       override: true   # use these even if the package *does* define its own
   *
   * A bare string is shorthand for `exec`, which is by far the common case - a script that is just
   * a command, with nothing to configure about how it runs:
   * ```yaml
   * run:
   *   test: mocha          # same as   test: { exec: mocha }
   * ```
   */
  /**
   * One step of a script - a shell command, or a function ({@link RunStepFn}).
   */
  /* A union rather than one shape with two optional fields, so every consumer is made to say which
   * it is handling: the executor that forgets is the one that silently runs nothing, which is
   * exactly the bug this type replaces (a function in `after` used to be dropped by
   * `normalizeScriptValue` and reported as a step that succeeded). */
  export type ScriptStep = CommandStep | FunctionStep;

  interface StepBase {
    /** The slot it came from - `before`/`exec`/`after`, which is what the log line shows. */
    name: string;
    /** What the progress panel and the per-step log print: the command itself, or the function's
     *  own name. */
    label: string;
    /** What a step written as an object said about waiting, `undefined` for one that said nothing -
     *  and the three are three different answers. See `RunStepObject.topo`. */
    /* The three answers are why this is not a plain boolean. */
    topo?: boolean;
    /** The step's own condition, from its object form - see `RunStepObject.if`. */
    if?: string | RunConditionFn;
  }

  /** A step that runs a shell command. */
  export interface CommandStep extends StepBase {
    /** The shell command, run in the package directory. */
    command: string;
    /** Never set on a command step. */
    run?: undefined;
  }

  /** A step that calls a function. */
  export interface FunctionStep extends StepBase {
    /** The function to call, with the package's step context. */
    run: RunStepFn;
    /** Never set on a function step. */
    command?: undefined;
  }

  /** The three slots a script is made of, each one step or several run in sequence. The same three
   *  names a `.rmanrc "run.<script>"` block uses, because they are the same three things. */
  export interface ScriptSlots {
    /** Steps that run before the script. */
    before?: RunStepValue[];
    /** The script itself. */
    exec?: RunStepValue[];
    /** Steps that run after the script. */
    after?: RunStepValue[];
  }

  /**
   * Where a package's steps can come from besides its `.rmanrc`.
   *
   * The core knows one source: the config. The `node` built-in contributes `package.json#scripts`
   * (with npm's `pre<script>`/`post<script>` convention and its `&&` splitting), and a plugin for
   * another ecosystem would contribute its own.
   *
   * Returns `undefined` for "this package declares nothing", not empty slots - the difference
   * decides whether the config's value applies.
   */
  /* **`package.json#scripts` is not a source the core has**, because "a script lives in
   * package.json" is true of a Node repository and of nothing else. */
  export type StepSource = (pkg: Package, script: string) => ScriptSlots | undefined;

  /**
   * What the *package itself* declares for the lifecycle `script`, from the contributed sources
   * alone - no `.rmanrc` involved. `undefined` when it declares nothing.
   *
   * Works for any lifecycle name, not only a `run` script: `VersionService` asks here for
   * `'version'`, which npm spells `preversion`/`version`/`postversion` in `package.json`.
   */
  /* Exported because `run` is not the only lifecycle rman wraps: `version` runs hooks around the
   * version write, and npm spells those `preversion`/`version`/`postversion` in `package.json` -
   * which is the same `pre<script>`/`<script>`/`post<script>` shape a step source already answers.
   * So `VersionService` asks here for `'version'` instead of reading `manifest.raw.scripts` itself,
   * and npm's version lifecycle keeps working with no second seam and no extra line in any plugin.
   * A plugin for another ecosystem gets its own lifecycle hooks the moment it contributes steps. */
  export function contributedSlots(pkg: Package, script: string): ScriptSlots | undefined {
    return contributedSlotsFor(pkg, script);
  }

  /**
   * Runs one slot of a lifecycle belonging to some operation other than `run` itself - `version`'s
   * hooks around the version write are the only one so far.
   *
   * The package's own declaration for `script` and the caller's `fallback` combine slot by slot, by
   * the same rule `run` applies: npm's `preversion` does **not** replace a repository's
   * `.rmanrc version.before`; both run, the config's first. Only `version.exec` is a single answer,
   * and there the package's own still wins.
   *
   * `fallback` is the caller's own configured step(s), **already evaluated** - this function does
   * not interpolate them. Each value runs as its own step, in order.
   *
   * `options.stdio: 'stderr'` sends a shell step's output to stderr, for a caller whose stdout is a
   * document (`version --yes --json`).
   */
  /* **Here rather than in `VersionService`, because the rule it applies is this service's**: how a
   * package's own declaration for `script` and the caller's `fallback` combine, slot by slot -
   * `slotValues`, the same function `getScriptSteps` decides it with. Kept in two places that rule
   * would drift, and one of the copies would sit in the file that writes versions, which now runs
   * no command of its own at all.
   *
   * npm's `preversion` used to replace a repository's `.rmanrc version.before`; it no longer does.
   *
   * `fallback` arrives already evaluated: `version`'s three paths are in `DEFERRED_PATHS` precisely
   * because only the caller can bind `${{ pkg.targetVersion }}`, so interpolating here would either
   * be too early or need a scope this service has no business holding.
   *
   * **A list, not one joined string.** `VersionService` used to `join(' && ')` an array into a
   * single shell line, which a function step cannot be part of - and which quietly changed the
   * semantics of the shell case too, since `cd x && y` in one process is not the same as two. */
  export async function runLifecycleSlot(
    pkg: Package,
    script: string,
    slot: keyof ScriptSlots,
    fallback?: RunStepValue[],
    options: { stdio?: 'inherit' | 'stderr' } = {},
  ): Promise<void> {
    const values = slotValues(slot, contributedSlots(pkg, script)?.[slot] ?? [], fallback ?? [], false);
    for (const value of values) {
      /** Through `toStep` rather than reading the value's own shape, so the object form
       *  (`{ command }` / `{ run }`) reaches here too and only one place knows the three spellings.
       *  `topo` cannot be set on this path - `normalizeScriptValue` refuses it for a version hook. */
      const step = toStep(slot, value);
      if (
        step.if !== undefined &&
        !(await passesIf(pkg.repository, pkg, step.if, pkg.dirname, new Map(), undefined, [script]))
      ) {
        continue;
      }
      if (step.run) {
        await step.run(createStepContext(pkg, pkg.dirname, undefined, undefined, undefined, [script]));
        continue;
      }
      await exec(step.command, { cwd: pkg.dirname, stdio: options.stdio ?? 'inherit', app: pkg.repository.app });
    }
  }

  /**
   * Runs hook steps from the config alone - a `publish.before`, say - in the package's directory, in
   * order, stopping at the first that fails. Output goes to stderr as it comes, so a command whose
   * stdout is a document keeps it one. Throws with the failed step's last lines.
   *
   * `at` is where the values sit in the config (`['publish', 'spm']`), so a function step is handed
   * the `vars` its own block sees; `env` is added to a shell step's environment.
   */
  /* **No contributed slots, unlike `runLifecycleSlot`.** A step source maps npm's
   * `pre<script>`/`post<script>`, and for `publish` those are `prepublish`/`postpublish` - which
   * `npm publish` runs itself. Read here too, they would run twice. */
  export async function runHook(
    pkg: Package,
    values: RunStepValue[],
    at: readonly string[],
    env?: Record<string, string>,
  ): Promise<void> {
    for (const value of values) {
      const step = toStep(at[at.length - 1] ?? 'hook', value);
      if (
        step.if !== undefined &&
        !(await passesIf(pkg.repository, pkg, step.if, pkg.dirname, new Map(), undefined, at))
      ) {
        continue;
      }
      const lines: string[] = [];
      const onLine = (line: string) => {
        lines.push(line);
        process.stderr.write(line + '\n');
      };
      try {
        if (step.run) {
          await step.run(createStepContext(pkg, pkg.dirname, undefined, onLine, undefined, at));
        } else {
          await exec(step.command!, { cwd: pkg.dirname, app: pkg.repository.app, env, onLine });
        }
      } catch (e: any) {
        const tail = lines
          .map(l => l.trim())
          .filter(Boolean)
          .slice(-4);
        throw new Error(
          `"${step.label}" failed${e?.message ? ` (${e.message})` : ''}` +
            (tail.length ? ':\n' + tail.map(l => `    ${l}`).join('\n') : ''),
          { cause: e },
        );
      }
    }
  }

  /**
   * The package's resolved `.rmanrc "run.<script>"` block. A bare value (a string, a function or a
   * list) is returned as `{ exec: value }`. Returns `{}` when the package configures nothing for
   * `script`.
   */
  export function getConfig(pkg: Package, script: string): Record<string, unknown> {
    const runCfg = pkg.config?.run;
    const cfg = runCfg && typeof runCfg === 'object' ? (runCfg as Record<string, unknown>)[script] : undefined;
    /** The bare-value shorthand. A function is `typeof 'function'`, not `'object'`, so without
     *  naming it here `run: { build: myFn }` fell through to the `{}` below - the long form would
     *  have worked and the short one silently done nothing, an arbitrary difference. */
    if (typeof cfg === 'string' || typeof cfg === 'function' || Array.isArray(cfg)) return { exec: cfg };
    return cfg && typeof cfg === 'object' ? (cfg as Record<string, unknown>) : {};
  }

  /**
   * A `run.<script>.before`/`.exec`/`.after` (or `version.<slot>`) value: one step, or several to
   * run in sequence. A shell command or a function, and a list may mix them.
   *
   * **Anything else throws, naming the path.**
   */
  /* It used to `return []`, which meant a value rman did not recognize was dropped with no trace:
   * writing a function here - the obvious guess, and now the supported form - produced
   * `1 succeeded, 0 failed` with the step never run (measured). A configuration mistake has to be
   * loud; silence here reads as success.
   *
   * Exported, and the only implementation: `VersionService` used to carry a second one that behaved
   * differently, which is how `version.<slot>` came to join its array with `' && '`. */
  export function normalizeScriptValue(value: unknown, at: string, options?: { topo?: boolean }): RunStepValue[] {
    const items = Array.isArray(value) ? value : [value];
    const steps: RunStepValue[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      /** An empty string and an absent value are both "nothing here", which is how a `"[*]"` block
       *  declaring a slot some packages don't use has always behaved. */
      if (item === undefined || item === null || item === '') continue;
      const where = Array.isArray(value) ? `${at}[${i}]` : at;
      if (typeof item === 'string' || typeof item === 'function') {
        steps.push(item as RunStepValue);
        continue;
      }
      if (item && typeof item === 'object' && !Array.isArray(item)) {
        steps.push(assertStepObject(item as Record<string, unknown>, where, options?.topo !== false));
        continue;
      }
      throw new Error(
        `"${where}" must be a shell command, a function, or { command | run, topo }, ` +
          `but it is ${describeValue(item)}.\n` +
          `  A list of any of them runs them in sequence.`,
      );
    }
    return steps;
  }

  /**
   * Runs `fn` with `console` captured into `onLine`, and leaves the real `console` behind when the
   * last concurrent step is done.
   */
  /* **One patch for the whole run, routed per step - and the obvious alternative is broken under
   * concurrency.** Patching per step and restoring "the original" works for one step and corrupts the
   * console for every run with two:
   *
   *     A patches   -> A's "original" is the real console
   *     B patches   -> B's "original" is *A's patch*
   *     A restores  -> console is real again
   *     B restores  -> console is A's patch, for the rest of the process
   *
   * Measured on a twenty-package build with sixteen running at once: afterwards `printSummary`'s own
   * `console.log` calls went into a finished package's log array, so the run printed **no recap and
   * no failure logs at all** - every error silently swallowed, which is the opposite of what the
   * capture is for. The depth counter is what restores the pristine console rather than whatever was
   * installed when this step started.
   *
   * `AsyncLocalStorage` is what makes one shared patch route to the right step: the steps interleave
   * on the event loop, so the call stack cannot say which package a `console.log` belongs to, and
   * `await` inside an author's function is exactly what it propagates through. A log from outside any
   * step - a timer a step left running - finds no store and goes to the real console, which is right.
   */
  export function withCapturedConsole<T>(
    onLine: (line: string, stream?: 'stdout' | 'stderr') => void,
    fn: () => T | Promise<T>,
  ): Promise<T> {
    const console_ = globalThis.console as unknown as Record<string, (...args: any[]) => void>;
    if (consoleDepth++ === 0) {
      const pristine: Record<string, (...args: any[]) => void> = {};
      for (const method of CAPTURED_CONSOLE) {
        pristine[method] = console_[method];
        console_[method] = (...args: any[]) => {
          const sink = consoleSink.getStore();
          if (!sink) return pristine[method]!(...args);
          /** Split, because one `console.log` may carry several lines and the panel's log is a list
           *  of them - a multi-line entry would render as one unreadable row. */
          const stream = method === 'error' || method === 'warn' ? 'stderr' : 'stdout';
          for (const line of format(args).split('\n')) sink(line, stream);
        };
      }
      pristineConsole = pristine;
    }
    /** `Promise.resolve`, because a step may be a plain function - `RunStepFn` returns
     *  `void | Promise<void>` and only the promise form can be awaited.
     *
     *  **A synchronous throw is caught into a rejection**, or it leaves before `finally` is attached
     *  and the depth never comes back down - every later step then finds the console "already
     *  patched" and captures nothing. Hidden while only the panel path captured; it surfaced the
     *  day a plain run did, as two specs in another describe block failing only after this one. */
    let result: T | Promise<T>;
    try {
      result = consoleSink.run(onLine, fn);
    } catch (e) {
      result = Promise.reject(e);
    }
    return Promise.resolve(result).finally(() => {
      if (--consoleDepth > 0 || !pristineConsole) return;
      for (const method of CAPTURED_CONSOLE) console_[method] = pristineConsole[method]!;
      pristineConsole = undefined;
    });
  }

  /**
   * The context a function step or `if` is handed - see {@link RunStepContext}. `runBin` and
   * `logger` are bound to *this run*: `cwd` and the resolved log level.
   *
   * `onCommand` is told what the step is spawning, for as long as it runs - the argv while a child
   * is up, `undefined` when it returns.
   */
  /* `runBin` and `logger` are bound to this run rather than left to be imported, which is the whole
   * reason they are handed over: an imported `runBin` knows neither the cwd nor the resolved log
   * level.
   *
   * **Without `onCommand` a function step can only name itself.** The row showed `buildWithTsc()`
   * for the whole of a build, because that is all the slot knows; what a reader wants is the
   * `tsc -b <tsconfig>` it is sitting in. A function step is the shape every shared config uses, so this is
   * the common case rather than an edge one. */
  export function createStepContext(
    pkg: Package,
    cwd: string,
    onCommand?: (command: string | undefined) => void,
    onLine?: (line: string, stream?: 'stdout' | 'stderr') => void,
    scopedTo?: Package,
    at: readonly string[] = [],
  ): RunStepContext {
    const logLevel = resolveRootLogLevel(pkg.repository);
    return {
      pkg,
      repository: pkg.repository,
      cwd,
      scopedTo,
      vars: scopedVars(pkg, at),
      runBin: async (bin, argv, opts) => {
        onCommand?.([bin, ...argv].join(' '));
        const result = await runBin(bin, argv, { cwd, logLevel, app: pkg.repository.app, onLine, ...opts });
        /**
         * **Handed back on success only, so a failure leaves the command that failed on the row.**
         */
        /* A rejection skips this line, which is the whole point: the step is over, its row becomes
         * a failed one, and `buildWithTsc()` is a worse thing to read there than the
         * `tsc -b <tsconfig>` that actually exited non-zero. On the way out of a *successful* call
         * the name does have to come back, or a step that spawns once would wear that command for
         * the rest of its run. */
        onCommand?.(undefined);
        return result;
      },
      logger: new Logger(logLevel),
    };
  }

  /**
   * `.rmanrc` conditional execution, GitHub Actions-`if`-flavored but a small closed grammar
   * instead of a full expression language - atoms combined with `and`/`or` (`and` binds tighter,
   * same as most languages), `not` and `(...)`:
   *
   * ```yaml
   * run:
   *   build:
   *     if: changed                                    # touched but not pushed
   *   test:
   *     if: changed = a1b2c3d                           # changed since a specific commit
   *   deploy:
   *     if: changed = {CHANGE_HASH}                     # {NAME} -> process.env.NAME first
   *   lint:
   *     if: (changed or dirty) and not committed
   * ```
   */
  /* A closed grammar rather than a full expression language: less to get wrong, and it still covers
   * what's asked for. */
  export type IfNode =
    | { kind: 'atom'; name: string; value?: string }
    | { kind: 'not'; node: IfNode }
    | { kind: 'and'; left: IfNode; right: IfNode }
    | { kind: 'or'; left: IfNode; right: IfNode };

  function resolveEnvPlaceholders(value: string): string {
    return value.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, name: string) => process.env[name] ?? '');
  }

  /**
   * Parses an `if` expression into a tree. Returns `undefined` for a value that is not a string or
   * is blank.
   *
   * `and`, `or` and `not` are matched case-insensitively. A `{NAME}` in a value is replaced by the
   * environment variable `NAME`, or by an empty string when it is not set. Tokens after a complete
   * expression are ignored: `changed dirty` parses as `changed`.
   *
   * @throws Error when a `( )` group is empty.
   */
  /* Recursive-descent parser over `tokenizeIf`'s output: expr := or ; or := and ('or' and)* ;
   *  and := unary ('and' unary)* ; unary := 'not' unary | GROUP | NAME ['=' VALUE] */
  export function parseIfExpr(raw: unknown): IfNode | undefined {
    if (typeof raw !== 'string' || !raw.trim()) return undefined;
    const tokens = tokenizeIf(raw);
    if (!tokens.length) return undefined;
    let i = 0;
    const peek = () => tokens[i];
    const next = () => tokens[i++];

    function parseUnary(): IfNode {
      if (peek()?.toLowerCase() === 'not') {
        next();
        return { kind: 'not', node: parseUnary() };
      }
      const tok = next() ?? '';
      /** A token containing whitespace can only be a collapsed `(...)` group - plain
       *  atom/operator tokens never do, since they're themselves split on whitespace. */
      if (/\s/.test(tok)) {
        const inner = parseIfExpr(tok);
        if (!inner) throw new Error(`Empty group in "if" expression: "${raw}"`);
        return inner;
      }
      let value: string | undefined;
      if (peek() === '=') {
        next();
        value = resolveEnvPlaceholders(next() ?? '');
      }
      return { kind: 'atom', name: tok, value };
    }

    function parseAnd(): IfNode {
      let node = parseUnary();
      while (peek()?.toLowerCase() === 'and') {
        next();
        node = { kind: 'and', left: node, right: parseUnary() };
      }
      return node;
    }

    function parseOr(): IfNode {
      let node = parseAnd();
      while (peek()?.toLowerCase() === 'or') {
        next();
        node = { kind: 'or', left: node, right: parseAnd() };
      }
      return node;
    }

    return parseOr();
  }

  /**
   * Evaluates a parsed `if` expression for one package. `statusCache` avoids repeat `git` calls
   * for the same reference hash across packages/scripts in a single run.
   *
   * The known atoms are `changed`, `dirty` and `committed`, each optionally `= <commit>`; they test
   * the package's change status (see `Repository.listStatus`). `and` and `or` stop at the first
   * operand that decides the answer.
   *
   * - An atom whose `= <value>` is empty (an unset `{NAME}`) is false, with a warning.
   * - An unknown atom is true, with a warning printed once per name: the package still runs.
   * - With `= <commit>`, `committed` never matches: that status exists only against the upstream
   *   branch.
   */
  export async function evaluateIf(
    repository: Repository,
    pkg: Package,
    node: IfNode,
    statusCache: Map<string, Record<string, Repository.PackageStatus>>,
  ): Promise<boolean> {
    if (node.kind === 'and') {
      if (!(await evaluateIf(repository, pkg, node.left, statusCache))) return false;
      return evaluateIf(repository, pkg, node.right, statusCache);
    }
    if (node.kind === 'or') {
      if (await evaluateIf(repository, pkg, node.left, statusCache)) return true;
      return evaluateIf(repository, pkg, node.right, statusCache);
    }
    if (node.kind === 'not') {
      return !(await evaluateIf(repository, pkg, node.node, statusCache));
    }
    return evaluateIfAtom(repository, pkg, node.name, node.value, statusCache);
  }
}

function describeValue(value: unknown): string {
  if (Array.isArray(value)) return 'a nested array';
  if (value && typeof value === 'object') return 'an object';
  return `a ${typeof value} (${JSON.stringify(value)})`;
}

/** One step, with the label the panel and the per-step log show. A function's own name - so
 *  `function copyDocs()` and `const copyDocs = () => {}` both read as `copyDocs` - falling back to
 *  the slot's own word for one passed inline, which has no name at all. */
function toStep(slot: string, value: RunStepValue): RunService.ScriptStep {
  const topo = typeof value === 'object' ? value.topo : undefined;
  const condition = typeof value === 'object' ? value.if : undefined;
  const step = typeof value === 'object' ? value.command! : value;
  if (typeof step === 'function') {
    return { name: slot, label: step.name || `${slot} (js)`, run: step, topo, if: condition };
  }
  return { name: slot, label: step, command: step, topo, if: condition };
}

/**
 * Checks a step written as an object and hands it back - a `command` that is a shell command or a
 * function, and a boolean `topo` where ordering means anything.
 *
 * **An unknown key is refused, which is most of what this is for.** The object form exists to carry
 * one marker beside the step, so anything else in it is a mistake with no effect - and the mistake
 * is a plausible one: `{ topo: true, script: 'tsc -b' }` reads perfectly well and names the key rman
 * uses for the *lifecycle* (`run.<script>`) rather than the step. Ignored, that step would silently
 * run nothing while the run reported success, which is the failure `normalizeScriptValue` was
 * already rewritten once to stop.
 *
 * **`command` takes a function as well as a string**, because `run.<script>.exec` already does: a
 * second key for the function case would be two spellings of one thing plus a rule about which to
 * use. The first draft of this did have one (`run`), and the config that drove the feature -
 * `@panates/rman-preset`'s build hook - reached for `command` without being asked.
 *
 * `allowTopo` is false for `version`'s hooks: they belong to one package's version write, with no
 * package graph to wait on, so the key means nothing there and says so rather than being dropped.
 */
function assertStepObject(item: Record<string, unknown>, where: string, allowTopo: boolean): RunStepValue {
  for (const key of Object.keys(item)) {
    if (!STEP_OBJECT_KEYS.includes(key)) {
      throw new Error(
        `"${where}" has an unknown key "${key}". A step object takes ${STEP_OBJECT_KEYS.join(', ')}.\n` +
          `  The step itself goes in "command" - "script" is the name of the lifecycle, not the step.`,
      );
    }
  }
  if (typeof item.command !== 'function' && (typeof item.command !== 'string' || item.command === '')) {
    throw new Error(
      `"${where}" must set "command" to a shell command or a function, but it is ` + `${describeValue(item.command)}.`,
    );
  }
  if (item.topo !== undefined) {
    if (!allowTopo) {
      throw new Error(
        `"${where}" cannot set "topo": it is a version hook, which runs for one package and has no\n` +
          `  dependency order to wait for. The key belongs to run.<script> steps.`,
      );
    }
    if (typeof item.topo !== 'boolean') {
      throw new Error(`"${where}" must set "topo" to true or false, but it is ${describeValue(item.topo)}.`);
    }
  }
  /** The same two forms `run.<script>.if` takes. An empty string is refused rather than read as
   *  "no condition": a key written and left blank is more likely a mistake than a decision. */
  if (item.if !== undefined && typeof item.if !== 'function' && (typeof item.if !== 'string' || !item.if.trim())) {
    throw new Error(
      `"${where}" must set "if" to a condition (\`changed\`, \`dirty and not committed\`) or a function, ` +
        `but it is ${describeValue(item.if)}.`,
    );
  }
  return {
    command: item.command as string | RunStepFn,
    topo: item.topo as boolean | undefined,
    ...(item.if !== undefined && { if: item.if as string | RunConditionFn }),
  };
}

/** What a step object may hold - the step itself, and the markers beside it. */
const STEP_OBJECT_KEYS = ['command', 'topo', 'if'];

/**
 * Runs a function step, with its `console` captured into `onLine` - the step's own lines, routed to
 * whichever reporters the run has, beside those of the children it spawns.
 *
 * **Always captured, panel or not.** With no panel a function's `console.log` used to go straight to
 * the terminal, so it was the one kind of step output a plain run could not lead with its package -
 * and it reached `--json` stdout and the log file not at all.
 *
 * **Its failure message is reported here, because nothing else does it.** A shell step's reason
 * reaches the user on its own - its output streams and `exec` names the command and its exit code.
 * A function step fails by throwing, and the throw goes to the catch that marks the package failed
 * and rethrows an error the CLI treats as already-logged. Measured on a real config whose build step
 * threw a carefully worded message about a missing `tsconfig.json`: the run printed
 * `error build pkg-forgot ┆ exec failed ┆ buildWithTsc` and exited 1, and the message appeared
 * nowhere at all. Written to `onLine` on stderr, ahead of the step's `end` - the order a shell step
 * already produces.
 */
async function runFunctionStep(
  run: RunStepFn,
  pkg: Package,
  cwd: string,
  onLine: (line: string, stream?: 'stdout' | 'stderr', level?: 'error') => void,
  onCommand?: (command: string | undefined) => void,
  scopedTo?: Package,
  at: readonly string[] = [],
): Promise<void> {
  const context = RunService.createStepContext(pkg, cwd, onCommand, onLine, scopedTo, at);
  try {
    await RunService.withCapturedConsole(onLine, () => run(context));
  } catch (e: any) {
    for (const line of messageOf(e).split('\n')) onLine(colors.red(line), 'stderr', 'error');
    throw e;
  }
}

/** Which step a captured `console` call belongs to - see `withCapturedConsole`. */
const consoleSink = new AsyncLocalStorage<(line: string, stream?: 'stdout' | 'stderr') => void>();
let consoleDepth = 0;
let pristineConsole: Record<string, (...args: any[]) => void> | undefined;

/** What a thrown value has to say for itself. A step may throw anything, and `String(undefined)`
 *  reading as `undefined` in a run log is worse than saying nothing was said. */
function messageOf(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return message.trim() || `the step threw ${inspect(error)}`;
}

const CAPTURED_CONSOLE = ['log', 'info', 'warn', 'error', 'debug'] as const;

function format(args: any[]): string {
  return args.map(arg => (typeof arg === 'string' ? arg : inspect(arg))).join(' ');
}

/**
 * Whether a script runs for `pkg` at all - `run.<script>.if` - or a single step does (a step
 * object's own `if`), in either of their two forms.
 *
 * The function form is checked **first**: `parseIfExpr` answers `undefined` for anything that is
 * not a string, which the caller reads as "no condition given", so a function reaching it would be
 * a condition that silently always passed.
 */
async function passesIf(
  repository: Repository,
  pkg: Package,
  raw: unknown,
  cwd: string,
  statusCache: Map<string, Record<string, Repository.PackageStatus>>,
  scopedTo?: Package,
  at: readonly string[] = [],
): Promise<boolean> {
  if (typeof raw === 'function') {
    return !!(await (raw as RunConditionFn)(
      RunService.createStepContext(pkg, cwd, undefined, undefined, scopedTo, at),
    ));
  }
  const node = RunService.parseIfExpr(raw);
  return node ? RunService.evaluateIf(repository, pkg, node, statusCache) : true;
}

/**
 * Resolves a package's steps for `script`, from its `.rmanrc` and from whatever sources plugins
 * contributed (`RunService.addStepSource`).
 *
 * **Resolved slot by slot, not script by script**, and that is load-bearing: a package whose
 * `package.json` defines only `build` still gets `before`/`after` from a `"[*]"` config block. A
 * whole-script precedence would silently drop them.
 *
 * Precedence per slot, first match winning:
 *
 * 1. `run.<script>.override: true` → the config, always. The escape hatch for "ignore what the
 *    package says it does".
 * 2. for `exec`, a **contributed** source - `package.json#scripts` via `rman-node` - wins over a
 *    config the package inherited, because the two are one answer to one question and the more
 *    specific statement wins. An `exec` written in **the package's own config file** wins over the
 *    contributed one instead, with a warning - see `ownsConfiguredExec`.
 * 3. for `before`/`after`, the two **compose**: they are hooks at a point rather than answers, so
 *    the config's bracket the package's own (
 *    `config.before -> prebuild -> build -> postbuild -> config.after`). See `slotValues` for the
 *    measurement behind that.
 * 4. the config's own `before`/`exec`/`after` alone, letting a package run a script it never
 *    declared.
 * 5. nothing - and an empty result is what tells `runScript` this package defines no such script.
 */
function getScriptSteps(pkg: Package, script: string): RunService.ScriptStep[] {
  const cfg = RunService.getConfig(pkg, script);
  const override = cfg.override === true;
  const contributed = contributedSlotsFor(pkg, script);

  const fromConfig: RunService.ScriptSlots = {
    before: RunService.normalizeScriptValue(cfg.before, `run.${script}.before`),
    exec: RunService.normalizeScriptValue(cfg.exec, `run.${script}.exec`),
    after: RunService.normalizeScriptValue(cfg.after, `run.${script}.after`),
  };

  /** The package said this in its own config file, beside its own `package.json`: both are the
   *  package's, and the rman one is the deliberate statement about how rman runs it. */
  const ownExec =
    !override && !!fromConfig.exec?.length && !!contributed?.exec?.length && ownsConfiguredExec(pkg, script);
  if (ownExec) warnReplacedScript(pkg, script);

  const steps: RunService.ScriptStep[] = [];
  for (const slot of SCRIPT_SLOTS) {
    const slotOverride = override || (ownExec && slot === 'exec');
    for (const value of slotValues(slot, contributed?.[slot] ?? [], fromConfig[slot] ?? [], slotOverride)) {
      steps.push(toStep(slot, value));
    }
  }
  return steps;
}

/**
 * The steps for one slot, from the package's own declaration and the config's, in the order they
 * run.
 *
 * **`exec` replaces; `before` and `after` compose.** They are not the same kind of key, and
 * treating them alike is what this function exists to stop:
 *
 * - `exec` is *one answer to one question* - what this script does. A package declaring
 *   `"build": "tsc -b"` and a config declaring `exec: 'tsc -b'` are the same build stated twice,
 *   so the more specific statement wins and the other is dropped.
 * - `before`/`after` are *hooks at a point*, and two of them at one point both belong. npm's
 *   `prebuild` means "immediately before my own build"; `run.build.before` means "before this
 *   script, for every package". Neither answers the other.
 *
 * **Measured, on a two-line repository**: a root declaring
 * `"[*]": { run: { build: { before: 'echo CONFIG-BEFORE', after: 'echo CONFIG-AFTER' } } }` and a
 * package declaring `prebuild`/`build`/`postbuild` ran the package's three and **neither of the
 * root's** - while the identical repository with `prebuild` deleted ran both. So adding an
 * unrelated codegen hook to one package silently cancelled a repo-wide `rman clean`, with a stale
 * build directory as the only symptom.
 *
 * **The config brackets the package's own**, which is what the wider statement means and the shape
 * a bookend already has here: `config.before -> prebuild -> build -> postbuild -> config.after`.
 *
 * `override: true` is unchanged - it is the escape hatch for "ignore what the package says it
 * does", so the config replaces rather than composes, per slot, falling back to the package's own
 * where the config says nothing about that slot.
 */
function slotValues(
  slot: keyof RunService.ScriptSlots,
  own: RunStepValue[],
  configured: RunStepValue[],
  override: boolean,
): RunStepValue[] {
  if (override) return configured.length ? configured : own;
  if (slot === 'exec') return own.length ? withTopoOf(configured, own) : configured;
  return slot === 'before' ? [...configured, ...own] : [...own, ...configured];
}

/**
 * The package's own `exec` steps, carrying the `topo` mark of the configured `exec` they replace.
 */
/* **The command is the package's; the ordering is the config's.** A `package.json` script cannot
 * say `topo` at all, so replacing the configured `exec: { topo: true, command }` with it dropped the
 * mark - and a shared preset marks `exec` precisely so the build waits for its dependencies.
 * Measured on opra: `@opra/angular`'s own `"build": "ng build"` started while `@opra/client`, a
 * peer it builds against, was still cleaning. Every package with its own build script had the same
 * hole; angular is where a missing dependency output fails loudly. A `true` anywhere in the
 * replaced slot wins, since a missed wait is the failure that does not look like one. */
function withTopoOf(configured: RunStepValue[], own: RunStepValue[]): RunStepValue[] {
  const marks = configured.map(v => (typeof v === 'object' ? v.topo : undefined)).filter(t => t !== undefined);
  if (!marks.length) return own;
  const topo = marks.includes(true);
  return own.map(v => {
    if (typeof v === 'object') return v.topo === undefined ? { ...v, topo } : v;
    return { command: v, topo };
  });
}

/**
 * What this package's own technology says it declares for `script`.
 *
 * **Its own, not every registered one.** This walked all the contributed sources and took the first
 * that answered, which in a polyglot repository meant npm's `package.json#scripts` reader was handed
 * a Cargo package and asked whether it declared `build` - its first line is
 * `pkg.manifest.raw?.scripts`, so it was reading a manifest another technology produced. The package
 * already knows which technology claimed it; asking anyone else was only ever a way of finding that
 * out again.
 */
function contributedSlotsFor(pkg: Package, script: string): RunService.ScriptSlots | undefined {
  const slots = pkg.platform.getRunSteps?.(pkg, script);
  return slots && (slots.before?.length || slots.exec?.length || slots.after?.length) ? slots : undefined;
}

/** In execution order - `before`, the script itself, then `after`. */
const SCRIPT_SLOTS = ['before', 'exec', 'after'] as const;

/**
 * Splits on whitespace, but a `(...)` group collapses to a single token holding its inner text
 * (parens stripped, inner whitespace kept) - `evaluate` below re-tokenizes any token that still
 * contains whitespace, which is what makes nested groups "just work" without a separate grammar
 * for parens: `((a or b) and c)` peels off one bracket layer per recursive `tokenizeIf` call.
 */
function tokenizeIf(raw: string): string[] {
  return tokenize(raw, { delimiters: /\s+/, brackets: true, keepBrackets: false }).all();
}

/**
 * Whether `run.<script>.exec` was written in the package's own config file - a `.rmanrc*` in its
 * directory, or its manifest's `rman` key - rather than inherited from a directory above, a
 * `"[selector]"` block there, or an `extends` base.
 */
/* **Reported from `syncbridge-io/syncbridge`**: web-ui's own `.rmanrc.yml` said
 * `exec: npm run type-check && npm run build` and its `package.json` said `"build": "vite build"`.
 * The package script won, silently: the type check never ran and a TypeScript error went unnoticed
 * for two days, while `rman build --config` showed the configured exec as though it would. Both
 * statements were the package's own, and the one written for rman is the deliberate one - the user's
 * call, with a warning so the replaced script is not a surprise either way.
 *
 * Read off `rawConfig`'s `ORIGINS`, which records the file each key came from (absolute). An inherited
 * exec keeps losing to the package's script, which is what a shared preset's `"[*]" run.build.exec`
 * relies on (opra's angular package and its own `ng build`). */
function ownsConfiguredExec(pkg: Package, script: string): boolean {
  const run = (pkg.rawConfig as Record<string, unknown>)?.run as Record<string | symbol, unknown> | undefined;
  if (!run || typeof run !== 'object') return false;
  const block = run[script];
  const origin =
    block && typeof block === 'object' && !Array.isArray(block)
      ? ((block as Record<symbol, unknown>)[ORIGINS] as Record<string, string> | undefined)?.exec
      : (run[ORIGINS] as Record<string, string> | undefined)?.[script];
  return !!origin && path.resolve(path.dirname(origin)) === path.resolve(pkg.dirname);
}

const warnedReplacedScript = new Set<string>();

/** Says once per package and script that its own `exec` replaced its `package.json` script. */
function warnReplacedScript(pkg: Package, script: string): void {
  const key = `${pkg.dirname}:${script}`;
  if (warnedReplacedScript.has(key)) return;
  warnedReplacedScript.add(key);
  console.warn(
    colors.yellow(
      `[${pkg.name}] run.${script}.exec in its own config is used instead of the "${script}" ` +
        `script in its package.json.`,
    ),
  );
}

const warnedUnknownIf = new Set<string>();
const warnedEmptyIfValue = new Set<string>();

async function evaluateIfAtom(
  repository: Repository,
  pkg: Package,
  name: string,
  value: string | undefined,
  statusCache: Map<string, Record<string, Repository.PackageStatus>>,
): Promise<boolean> {
  switch (name) {
    case 'changed':
    case 'dirty':
    case 'committed': {
      if (value !== undefined && !value) {
        const warnKey = `${pkg.name}:${name}`;
        if (!warnedEmptyIfValue.has(warnKey)) {
          warnedEmptyIfValue.add(warnKey);
          console.log(
            colors.yellow(`[${pkg.name}] "if: ${name} = ..." resolved to an empty value - treating as not matched.`),
          );
        }
        return false;
      }
      const cacheKey = value || '';
      let statusMap = statusCache.get(cacheKey);
      if (!statusMap) {
        statusMap = await repository.listStatus(value ? { hash: value } : undefined);
        statusCache.set(cacheKey, statusMap);
      }
      const status = statusMap[pkg.selector];
      /* Keyed by selector, not name: a package renamed in its own `.rmanrc` is otherwise missing
       * from the map. With a hash, `listStatus` still reports uncommitted edits as 'dirty' first,
       * then 'changed'/'clean' - so `dirty = <hash>` can match, `committed = <hash>` never does. */
      if (name === 'changed') return status !== 'clean';
      return status === name;
    }
    default:
      if (!warnedUnknownIf.has(name)) {
        warnedUnknownIf.add(name);
        console.log(colors.yellow(`Unknown "if" condition "${name}" - ignoring, package will still run.`));
      }
      return true;
  }
}

/** Resolution order: the explicit CLI flag, then the package's resolved `.rmanrc`, then `fallback`. */
export function resolveBool(
  cliValue: boolean | undefined,
  pkg: Package,
  script: string,
  key: string,
  fallback: boolean,
): boolean {
  if (cliValue !== undefined) return cliValue;
  const v = RunService.getConfig(pkg, script)[key];
  return typeof v === 'boolean' ? v : fallback;
}

/**
 * Bail is the one setting where a package's own `.rmanrc` outranks even an explicit CLI flag:
 * "this package's failure must always stop the batch" is a more specific, intentional statement
 * than a broad `--no-bail` meant for the run as a whole, and shouldn't be silently overridable by it.
 */
export function resolveBail(cliValue: boolean | undefined, pkg: Package, script: string, fallback: boolean): boolean {
  const v = RunService.getConfig(pkg, script).bail;
  if (typeof v === 'boolean') return v;
  return cliValue !== undefined ? cliValue : fallback;
}

export function resolveNumber(
  cliValue: number | undefined,
  pkg: Package,
  script: string,
  key: string,
  fallback: number,
): number {
  if (cliValue !== undefined) return cliValue;
  const v = RunService.getConfig(pkg, script)[key];
  return typeof v === 'number' ? v : fallback;
}

/**
 * How many packages run at once: what the flag said, or `whenUnset` where it said nothing.
 *
 * **`--parallel` and `concurrency` are deliberately different names**, so this is where the two
 * meet: the flag is `boolean | number` (omit/`true` = CPU count, `false` = serially), the key is the
 * number it resolves to. It was written out at `runScript`'s top and two more callers need the same
 * answer - three copies of a four-branch ternary is how a flag comes to mean something slightly
 * different depending on which command you typed.
 *
 * **Where the unset case comes from is the caller's**, and deliberately not read here: `run`'s is
 * `run.<script>.concurrency`, while a command calling `forEachPackage` owns a key of its own
 * (`check.concurrency`) that this function has no business guessing the name of.
 */
export function resolveConcurrency(parallel: boolean | number | undefined, whenUnset: number): number {
  if (parallel === false) return 1;
  if (typeof parallel === 'number') return parallel;
  if (parallel === true) return os.cpus().length;
  return whenUnset;
}

export function resolveLogLevel(
  cliValue: LogLevel | undefined,
  pkg: Package,
  script: string,
  fallback: LogLevel,
): LogLevel {
  if (cliValue !== undefined) return cliValue;
  const v = RunService.getConfig(pkg, script).logLevel;
  return typeof v === 'string' && (LOG_LEVELS as string[]).includes(v) ? (v as LogLevel) : fallback;
}

declare module '../core/classes/service.js' {
  interface ServiceMap {
    /** The {@link RunService}. */
    run: RunService;
  }
}

/**
 * The `vars` a step at config path `at` (`['run', 'build']`) sees: the top-level block, then each
 * one on the way down, merged per key with the closest last - the scope `${{ vars }}` has there.
 */
/* **A function step could not see a scoped `vars` at all**, while a shell step in the same slot
 * could: `@panates/rman-preset` moved `copyFiles` into `run.build.vars`, its `${{ vars.copyFiles }}`
 * would have resolved, and its `after` function - reading `pkg.config.vars` - found nothing, so
 * README and LICENSE stopped reaching the build directory. `pkg.config` keeps every `vars` block it
 * resolved, so this reads them back rather than repeating the interpolator's walk. */
function scopedVars(pkg: Package, at: readonly string[]): Record<string, unknown> {
  const blockOf = (node: unknown) => {
    const vars = node && typeof node === 'object' ? (node as Record<string, unknown>).vars : undefined;
    return vars && typeof vars === 'object' ? (vars as Record<string, unknown>) : {};
  };
  let node: unknown = pkg.config;
  let vars = { ...blockOf(node) };
  for (const key of at) {
    node = node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined;
    vars = { ...vars, ...blockOf(node) };
  }
  return vars;
}
