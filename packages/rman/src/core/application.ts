import { CloudflarePublishService, cloudflarePublishTarget } from '../builtins/publish-targets/cloudflare/index.js';
import { DockerPublishService, dockerPublishTarget } from '../builtins/publish-targets/docker/index.js';
import { SpmPublishService, spmPublishTarget } from '../builtins/publish-targets/spm/index.js';
import { ChangelogService } from '../services/changelog.service.js';
import { ConfigService } from '../services/config-service.js';
import { ExecService } from '../services/exec.service.js';
import { GithubReleaseService } from '../services/github-release.service.js';
import { ImportService } from '../services/import.service.js';
import { ListService } from '../services/list.service.js';
import { RunService } from '../services/run.service.js';
import { VersionService } from '../services/version.service.js';
import type { VersionPlanService } from '../services/version-plan.service.js';
import type { StatusRegion } from '../utils/status-region.js';
import type { LogSink } from './classes/log-sink.js';
import { Logger, type LogLevel } from './classes/logger.js';
import { Registry } from './classes/registry.js';
import type { Repository } from './classes/repository.js';
import type { ServiceFactory, ServiceMap } from './classes/service.js';
import { basePlatform, type Platform, type Plugin } from './interfaces/plugin.js';
import type { PublishTarget } from './interfaces/publish-target.js';

/**
 * **One rman invocation, and everything it holds.** Created before anything else, handed to every
 * plugin's stage hooks, and the owner of every registry and service. Two repositories in one
 * process each get their own and share nothing.
 */
/* The point is that nothing is process-global any more. `Manifest`, `Workspace`, `BinPath`,
 * `RunService` and `VersionPlanService` each kept their contributions in a module-scope array, so
 * two repositories in one process shared them - which the test suite could only survive with a
 * root hook emptying five of them before every test, and the failure that hook prevented was:
 * whichever spec ran first decided the answer for the rest, and the core appeared to work in tests
 * that had registered nothing. An application starts empty and is thrown away whole, so the hook
 * is gone. */
export class RmanApplication {
  /**
   * The **technologies** this invocation knows about - the `platforms` the configs declared, in
   * the order they were registered.
   */
  /* One registry rather than the four it replaces (`manifest`, `workspace`, `binPaths`,
   * `runSteps`): a technology is a whole, and declaring part of one was never meaningful - see
   * `Platform`. This is what every seam iterates - a manifest is read by a platform, a workspace
   * is laid out by a platform, a PATH is contributed by a platform. */
  readonly platforms = new Registry<Platform>();

  /**
   * The live status line, while a command is running under one - `cli.ts` sets it and clears it.
   *
   * Read by whatever spawns a child process: while this is set, `runBin` pipes the child and routes
   * its output through `passThrough`.
   */
  /* A region draws a block at the bottom of the terminal and redraws it in place, so a child
   * writing straight to the terminal scrolls the screen and the next redraw erases the wrong rows.
   * `runBin` therefore pipes the child while this is set and routes its output through
   * `passThrough`.
   *
   * **On the application rather than a module-level singleton**, which is the same seam `BinPath`
   * already uses: `runBin` and `exec` are handed an `app`, so nothing has to reach for ambient
   * state, and a spec that builds its own application cannot be affected by one that built
   * another. The root-hook era this repository removed is what that rule is about. */
  statusRegion?: StatusRegion;

  /**
   * Where the run's log goes besides the screen - the global `--json` and `--log-file`. Set and
   * closed by `cli.ts` around each command, like `statusRegion`; absent for a caller that did not
   * come through the CLI, which writes no log.
   */
  logSink?: LogSink;

  /**
   * The **plugins** the configs declared in `plugins`, in declaration order. Their
   * `afterInitApplication` / `afterInitRepository` hooks run in this order.
   */
  readonly plugins = new Registry<Plugin>();

  /**
   * Where a package's artifact can ship, in registration order. A package may ship to several at
   * once, and `publish` runs every target a package declares. The core contributes `docker`,
   * `cloudflare` and `spm`, the `node` built-in contributes `npm`, and a plugin for any other technology adds its own - see
   * `PublishTarget`.
   */
  /* A registry rather than a field because the answer is a *sum*: a package may ship to npm and
   * Docker Hub at once. The core contributes `docker` (nobody's ecosystem), and a plugin for any
   * other technology adds its own without either of them changing. */
  readonly publishTargets = new Registry<PublishTarget>();

  /**
   * **The planner that orchestrates a run**, not the one that answers for each package.
   *
   * A single field; the last registration wins. It decides the shape of the whole plan: groups, the
   * commit→size reading, the cross-group ripple and the root's release identity.
   *
   * `detectBoundary` and `cascade` are asked of each package's own `Platform.versionPlanner`
   * instead.
   */
  /* One answer, not a sum - so a field rather than a registry. None of what it decides belongs to
   * any one technology.
   *
   * The two decisions that *are* a technology's are asked per package
   * (`VersionPlanService.plannerFor`), so a polyglot repository no longer resolves both through
   * whichever plugin registered last. */
  versionPlanner?: VersionPlanService;

  /**
   * The application's logger, which services reach as `this.logger`. Its level is the
   * constructor's `logLevel` (default `info`). rman does not change it afterwards: `--log-level` and
   * the root's `logLevel` are read by each command, which builds its own `Logger`. Assign
   * `logger.level` to change it.
   */
  readonly logger: Logger;

  /** Creates an application with the core services and publish targets registered. The logger
   *  starts at `options.logLevel`, default `info`. */
  /* `info` because resolving the level cannot happen here, since reading the config is itself work
   * the application does. */
  constructor(options?: { logLevel?: LogLevel }) {
    this.logger = new Logger(options?.logLevel ?? 'info');
    // Register core services.
    this.setService('config', a => new ConfigService(a));
    this.setService('changelog', a => new ChangelogService(a));
    this.setService('cloudflarePublish', a => new CloudflarePublishService(a));
    this.setService('dockerPublish', a => new DockerPublishService(a));
    this.setService('githubRelease', a => new GithubReleaseService(a));
    this.setService('exec', a => new ExecService(a));
    this.setService('import', a => new ImportService(a));
    this.setService('list', a => new ListService(a));
    this.setService('run', a => new RunService(a));
    this.setService('spmPublish', a => new SpmPublishService(a));
    this.setService('version', a => new VersionService(a));
    // Register core targets.
    this.publishTargets.add(dockerPublishTarget);
    this.publishTargets.add(cloudflarePublishTarget);
    this.publishTargets.add(spmPublishTarget);
  }

  /** Which platform claims a directory - the first whose manifest provider recognizes it.
   *  `basePlatform` when none does. */
  /* The first that recognizes it because before a package is read there is nothing else to go on.
   * `basePlatform` so the caller needs no guard. */
  platformFor(dir: string): Platform {
    return this.platforms.first(p => (p.manifestProvider.read(dir) ? p : undefined)) ?? basePlatform;
  }

  /**
   * The repository this application serves.
   *
   * @throws Error until a repository is attached - for example inside a plugin's
   * `afterInitApplication`, which runs before any package is known.
   */
  /* **Not a constructor field, and that is forced by the order things happen in.** Configs and the
   * plugins they name are read while the packages are being found, so the application has to exist
   * while there is still no repository to put in it.
   *
   * A throwing getter rather than `undefined`: a plugin reaching for packages too early has made a
   * real mistake, and `undefined` would let it write a check that silently does nothing. */
  get repository(): Repository {
    if (!this._repository) {
      throw new Error(
        'The repository is not available yet - plugins are loaded while the packages are being ' +
          "found. Ask for it from a command, a service or a plugin's afterInitRepository.",
      );
    }
    return this._repository;
  }

  /**
   * The single instance of a service, built on first use.
   *
   * @throws Error when no service is registered under `name`.
   */
  /* **Lazy, and for two reasons.** `rman info` has no business constructing the changelog, version
   * and release services, which is the same laziness the config scope's `git` getter was measured
   * to need (0 git reads with property descriptors, 1 with a spread). And services call each other -
   * `VersionService` reaches for `RunService` and `ChangelogService`, which reaches for
   * `ChangeHashService` - so resolving at call time is what keeps that from being a construction
   * cycle. */
  getService<K extends keyof ServiceMap>(name: K): ServiceMap[K] {
    const existing = this.services.get(name as string);
    if (existing) return existing as ServiceMap[K];

    const factory = this.factories.get(name as string);
    if (!factory) throw new Error(`No service registered under "${String(name)}"`);
    const service = factory(this);
    this.services.set(name as string, service);
    return service as ServiceMap[K];
  }

  /**
   * Registers how a service is built. A plugin replacing one of the core's does it here.
   *
   * @throws Error once the service has been built.
   */
  /* A plugin replacing one of the core's - a version planner that knows its own ecosystem's
   * dependency ranges - does it here, which is why that no longer needs a seam of its own on the
   * plugin interface.
   *
   * Refused once the service has been built: something is already holding the old instance, and
   * swapping the factory then would leave two answers to one question in play. */
  setService<K extends keyof ServiceMap>(name: K, factory: ServiceFactory<ServiceMap[K]>): void {
    if (this.services.has(name as string)) {
      throw new Error(`Service "${String(name)}" has already been built and cannot be replaced`);
    }
    this.factories.set(name as string, factory as ServiceFactory<unknown>);
  }

  /**
   * Called by `Repository.create`, after the plugins that find the packages have run.
   *
   * @throws Error when this application already has a repository.
   */
  /* **One application, one repository**, and a second is refused. It was briefly "last one wins",
   * because a single shared application made two repositories in one test collide; each
   * `Repository.create` makes its own now, so the rule holds again and nothing in a process is
   * shared by accident. */
  attachRepository(repository: Repository): void {
    if (this._repository) throw new Error('This application already has a repository');
    this._repository = repository;
  }

  private _repository?: Repository;
  private readonly services = new Map<string, unknown>();
  private readonly factories = new Map<string, ServiceFactory<unknown>>();
}
