import { definePlatform, type Platform } from '../../core/interfaces/plugin.js';
import type { RmanConfig } from '../../interfaces/rman-config.interface.js';
import { defineConfig } from '../../interfaces/rman-config.interface.js';
import { CargoPlatform } from '../platforms/cargo/index.js';

/**
 * **The `cargo` preset** - the Rust ecosystem, as a config.
 *
 * ```yaml
 * # .rmanrc.yml - a pnpm workspace with a Rust workspace in gateway/
 * extends: [rman:node, rman:cargo]
 * packages: [gateway]
 * ```
 *
 * It contributes the technology alone: how a `Cargo.toml` is read and its version written. No
 * commands and no publish target yet.
 */
/* A function, like the `node` preset, so nothing happens until a repository names it. The platform
 * is one instance across calls for the reason `node.ts` records: the contribution keys dedup by
 * identity. */
export function cargoPreset(): RmanConfig {
  return defineConfig({
    platforms: [(cargoPlatform ??= definePlatform(new CargoPlatform()))],
  });
}

export default cargoPreset;

let cargoPlatform: Platform | undefined;
