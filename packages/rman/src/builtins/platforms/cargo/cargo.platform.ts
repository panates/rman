import type { Platform } from '../../../core/interfaces/plugin.js';
import { CargoDependencyUpdater } from './cargo-dependency-updater.js';
import { CargoManifestProvider } from './cargo-manifest.provider.js';

/**
 * **The Rust ecosystem**, as far as rman's version line needs it: a `Cargo.toml` read and its
 * version written, with the workspace's path dependencies and `Cargo.lock` moving along - and
 * `rman deps` against crates.io.
 *
 * Lint, format, build and clean are the package's own `.rmanrc run.<script>` - `cargo fmt --check`,
 * `cargo clippy`, `cargo build --release` - since a platform invents no scripts.
 */
/* **No `getWorkspace`, on purpose**: a Cargo workspace is one rman package (see
 * `CargoManifestProvider`), so its member crates are not listed as packages below it. A
 * `getRunSteps` and a registry lookup come later. */
export class CargoPlatform implements Platform {
  /** What every package it reads reports as `pkg.platform.name === 'cargo'`. */
  name = 'cargo';
  manifestProvider = new CargoManifestProvider();
  dependencyUpdater = new CargoDependencyUpdater();
}
