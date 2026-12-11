[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ROOT\_SELECTOR

# ROOT\_SELECTOR

```ts
const ROOT_SELECTOR: "/" = '/';
```

**`--scope /` is the repository's own root package**, the one selector that is not a glob.

The same `/` `.rmanrc`'s `"[/]"` block uses, and for the same reason stated there: *a monorepo's
root is never selected by name.* A glob matches package names, and a name can be anything - so
`--scope rman-repo` happened to work (measured) while being exactly the name-based addressing the
config selectors were redesigned to remove. `/` is structural, cannot collide with a package
(nothing can be named it), and gives "the root" one spelling across config and CLI.

**In a single-package repository a glob does reach the root**, because there it is not a container
that happens to have a name - it is the one package, and `--scope '*'` meaning "no packages" was
the same silent emptiness `"[*]"` had in a `.rmanrc`. `/` still selects it, so nothing that worked
stops working; see `Workspace._speaksFor`, which carries the identical clause.

Accepted by `--ignore` too. The asymmetry would be the thing to remember, and `--ignore /` -
every package but the root - is a real thing to want of `clean`.

**It selects nothing on a command whose candidates exclude the root**, which is most of them:
`repository.packages` holds the workspace members only, so `rman list --scope /` and
`rman run build --scope /` match nothing and say so. That is the honest answer rather than a
special case - the root has no `list` row and contributes only `pre`/`post` bookends to `run`.
`clean` and `changelog`, which put the root in their candidate list on purpose, are where it bites.
