import envinfo from 'envinfo';
import type { Repository } from '../core/classes/repository.js';

/**
 * What `rman info` reports: the machine rman runs on (`getSystemInfo`) and the repository it runs in
 * (`getRepositoryInfo`).
 */
export namespace SystemInfo {
  /** The repository half of `rman info`, as returned by `getRepositoryInfo`. */
  export interface RepositoryInfo {
    /** `'monorepo'` when the root declares workspace packages, `'package'` for a single-package
     *  repository. */
    type: 'monorepo' | 'package';
    /** The root package's name. */
    name: string;
    /** The root package's version. */
    version: string;
    /** The repository root, absolute. */
    root: string;
    /** How many packages the repository has. The monorepo root is not counted; a single-package
     *  repository counts as 1. */
    packageCount: number;
    /** The technologies this run loaded, by `Platform.name`, in the order a directory is offered to
     *  them - so `["cargo", "node"]` means a directory both recognize is a Cargo package. */
    platforms: string[];
  }

  /** Whatever `envinfo` reports, grouped by category - shape is `envinfo`'s own, not ours. */
  export type SystemInfo = Record<string, Record<string, unknown>>;

  /**
   * Options of `getSystemInfo`. Holds nothing language-specific: a plugin adds what its own
   * ecosystem needs by augmenting this interface - see the `node` built-in, which adds
   * `packageManager` and turns it into `envinfo` categories.
   */
  /* **Deliberately empty of anything language-specific.** A plugin adds what its own ecosystem
   * needs by augmenting this interface - see the `node` built-in, which adds `packageManager` and turns it
   * into `envinfo` categories. There is no `packageManager` here, and that is the point: the core
   * has no opinion about npm, so a repository in another language cannot end up reporting
   * "npm: Not Found", which is a wrong answer rather than a missing feature. */
  export interface Options {
    /**
     * The repository the report is about. The core uses it for nothing - `getRepositoryInfo` is a
     * separate call - and it is here **for augmentations**, which need somewhere to read a setting
     * from: the `node` built-in takes `.rmanrc "packageManager"` off it.
     */
    repository?: Repository;
    /** Extra `envinfo` categories, merged **over** the defaults - so an augmentation can replace
     *  `Binaries` rather than only append to it. */
    envinfo?: envinfo.RunConfig;
  }

  /** The shape of `getSystemInfo` - named so a plugin can wrap it without restating the signature
   *  (see the `node` built-in's `augmentSystemInfo`). */
  export type GetSystemInfo = (options?: Options) => Promise<SystemInfo.SystemInfo>;

  /**
   * What this machine is, in terms true of any repository: OS, CPU, memory, shell, Node, git.
   * `options.envinfo` categories are merged over these. A binary that was asked for but is not
   * installed is reported as `"Not Found"` rather than left out.
   */
  export async function getSystemInfo(options?: Options): Promise<SystemInfo.SystemInfo> {
    return JSON.parse(
      await envinfo.run(
        {
          System: ['OS', 'CPU', 'Memory', 'Shell'],
          Binaries: ['Node'],
          Utilities: ['Git'],
          ...options?.envinfo,
        },
        // showNotFound: without it, envinfo *omits* a configured-but-uninstalled binary from
        // Binaries entirely (indistinguishable from never having asked) instead of reporting
        // "Not Found" - worth surfacing, since it means something a config points at isn't
        // actually on this machine.
        { json: true, showNotFound: true },
      ),
    );
  }

  /**
   * Describes `repository`: its kind, root package, location, package count and loaded platforms.
   */
  export function getRepositoryInfo(repository: Repository): SystemInfo.RepositoryInfo {
    return {
      type: repository.monorepo ? 'monorepo' : 'package',
      name: repository.rootPackage.name,
      version: repository.rootPackage.version,
      root: repository.dirname,
      packageCount: repository.getPackages().length,
      platforms: [...repository.app.platforms].map(p => p.name),
    };
  }
}
