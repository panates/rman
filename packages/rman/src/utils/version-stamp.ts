/** Keeping a package's version truthful wherever the package itself declares it - its Dockerfile's
 *  OCI label, and any source file that hard-codes it as a constant. Both are `version`'s job rather
 *  than a build step's: a version is being written, these are places it is written, and doing it
 *  here puts them in the bump commit instead of leaving the repository disagreeing with itself. */

/** The OCI label whose value is, by specification, "version of the packaged software" - so a
 *  package's own `package.json` version is the only correct value it can hold. */
/* Which is what makes stamping it automatic rather than something to configure. */
export const OCI_VERSION_LABEL = 'org.opencontainers.image.version';

/**
 * Rewrites every `org.opencontainers.image.version` value in a Dockerfile's `LABEL` instructions to
 * `version`, returning the new content - or `undefined` when there was nothing to change (no such
 * label, or it already holds this version), so a caller can skip writing the file at all.
 *
 * Only ever *rewrites*: a Dockerfile that doesn't declare the label is left exactly as it is rather
 * than having one inserted.
 *
 * Only a `LABEL` instruction is read, including one continued over several lines with trailing
 * backslashes; the same key in an `ARG`, an `ENV` or a comment is left alone.
 *
 * The existing quoting style is preserved, so the diff is the version and nothing else.
 */
/* Which labels an image carries is the author's decision; keeping one they already declared
 * truthful is not. */
export function stampVersionLabel(content: string, version: string): string | undefined {
  const lines = content.split('\n');
  let changed = false;
  // A LABEL's key=value pairs can spill over several lines via trailing backslashes, so the
  // instruction a line belongs to is tracked rather than assumed from the line itself. Anything
  // outside a LABEL is left alone - the same key in an ARG, an ENV or a comment is not a label.
  let continuing = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const inLabel = continuing || /^\s*LABEL\b/i.test(line);
    continuing = inLabel && /\\\s*$/.test(line);
    if (!inLabel) continue;

    lines[i] = line.replace(LABEL_VALUE, (whole, key: string, value: string) => {
      const quote = value[0] === '"' || value[0] === "'" ? value[0] : '';
      const next = `${key}${quote}${version}${quote}`;
      if (next !== whole) changed = true;
      return next;
    });
  }

  return changed ? lines.join('\n') : undefined;
}

/**
 * Rewrites the **quoted string assigned to `name`** (default `version`, matched as a whole
 * identifier) to `version`, keeping its quotes, and returning the
 * new content - or `undefined` when nothing matched. A file that already holds `version` returns
 * its content unchanged, so a caller that wants to skip the write compares the two. Both an assignment and an object property are matched:
 *
 * ```ts
 * export const version = '1';   ->   export const version = '6.0.10';
 * { name: 'app', version: '1' } ->   { name: 'app', version: '6.0.10' }
 * ```
 *
 * **A helper, not a policy**: which shape a language declares a version in is
 * `ManifestProvider.stampVersion`'s answer, and this is the one most of them share. It reaches a Go
 * `const version = "…"`, a Gradle/TOML `version = "…"` and a JS/TS `const version = '…'`.
 *
 * **What it does not reach**: an identifier with anything between it and the value
 * (`pub const VERSION: &str = "…"`, and equally TypeScript's own `const version: string = '…'`), an
 * unquoted value (`pom.xml`'s `<version>1.0.0</version>`), and - unless `name` says so - any other
 * spelling (`VERSION`, `Version`, `__version__`, `appVersion`).
 */
/* Exported so every provider need not re-derive the same regex. What it reaches and what it does
 * not were all measured, and what it does not reach is the reason the decision is a seam. `name`
 * was dead for exactly that reason: nothing passed it, so only the lowercase word `version` was
 * ever matched.
 *
 * Stamping the *source* rather than the build output is the point: a build-time rewrite leaves the
 * checked-in file claiming some placeholder, so anything running from source (tests, ts-node, the
 * dev loop) reports that placeholder, git never records the released version, and the rewrite has
 * to be redone on every build. */
export function stampVersionConstant(content: string, version: string, name = 'version'): string | undefined {
  let matched = false;
  const pattern = new RegExp(`(\\b${escapeRegExp(name)}\\s*[:=]\\s*)(['"\`])([^'"\`\\n]*)\\2`, 'g');
  const result = content.replace(pattern, (_whole, prefix: string, quote: string) => {
    matched = true;
    return `${prefix}${quote}${version}${quote}`;
  });
  /**
   * `undefined` means **nothing matched**, not "no change was needed" - the two used to be the same
   * answer, and that made the caller's error message a liar: a file already holding the target
   * version reported that nothing in it could be rewritten. A caller that wants to skip an identical
   * write compares the result with what it passed in.
   */
  return matched ? result : undefined;
}

const LABEL_VALUE = new RegExp(
  `(${OCI_VERSION_LABEL.replace(/\./g, '\\.')}\\s*=\\s*)("[^"\\n]*"|'[^'\\n]*'|[^\\s\\\\]+)`,
  'g',
);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
