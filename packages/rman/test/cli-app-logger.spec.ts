import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect } from 'expect';
import { runCli } from '../src/cli.js';
import { createApp, useTestEcosystem } from './_fixture.js';

/** `app.logger` - what a plugin service reaches as `this.logger` - follows the run's log level. */
describe('cli: app.logger level', () => {
  useTestEcosystem();

  const dirs: string[] = [];
  after(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  function fixture(rmanrc?: object): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rman-app-logger-'));
    dirs.push(dir);
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'root', version: '1.0.0' }));
    if (rmanrc) fs.writeFileSync(path.join(dir, '.rmanrc'), JSON.stringify(rmanrc));
    return dir;
  }

  /** `list --json` prints a document and nothing else; stdout is silenced around it. */
  async function levelAfter(dir: string, argv: string[], app = createApp()): Promise<string> {
    const write = process.stdout.write.bind(process.stdout);
    (process.stdout as NodeJS.WriteStream).write = (() => true) as typeof process.stdout.write;
    try {
      await runCli({ argv: ['list', '--json', ...argv], cwd: dir, presets: [], app });
    } finally {
      (process.stdout as NodeJS.WriteStream).write = write;
    }
    return app.logger.level;
  }

  it('takes --log-level', async () => {
    expect(await levelAfter(fixture(), ['--log-level', 'silent'])).toBe('silent');
    expect(await levelAfter(fixture(), ['--log-level=verbose'])).toBe('verbose');
  });

  it("takes the root's logLevel when no flag is given, and the flag over it", async () => {
    expect(await levelAfter(fixture({ logLevel: 'error' }), [])).toBe('error');
    expect(await levelAfter(fixture({ logLevel: 'error' }), ['--log-level', 'verbose'])).toBe('verbose');
  });

  it("keeps the application's own level when neither is set", async () => {
    const app = createApp();
    app.logger.level = 'verbose';
    expect(await levelAfter(fixture(), [], app)).toBe('verbose');
  });
});
