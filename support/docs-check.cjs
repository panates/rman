/**
 * **Is the committed API reference what the source generates today.**
 *
 * Regenerates `docs/api` (TypeDoc) and `docs/config-keys.md` (`config-keys.mjs`), and fails when
 * the working tree then differs from what is committed there
 * - a changed page, a new one or a deleted one. `git status --porcelain`, not `git diff`: a page
 * TypeDoc adds for a newly exported symbol is untracked, and `git diff` does not see it.
 *
 * Run by CI after the build. Locally it also fails on a `docs/api` you regenerated and have not
 * committed yet, which is the same mistake seen earlier.
 */
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
execFileSync('pnpm', ['run', 'docs'], { cwd: root, stdio: 'inherit' });

const changed = execFileSync(
  'git',
  ['status', '--porcelain', '--', 'docs/api', 'docs/config-keys.md'],
  { cwd: root, encoding: 'utf-8' },
);
if (changed.trim()) {
  console.error(
    '\ndocs/api or docs/config-keys.md is not what the source generates. Run `pnpm run docs` and commit the result:\n',
  );
  console.error(changed);
  process.exit(1);
}
process.stdout.write('docs/api and docs/config-keys.md are current.\n');
