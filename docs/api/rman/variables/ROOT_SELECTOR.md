[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ROOT\_SELECTOR

# ROOT\_SELECTOR

```ts
const ROOT_SELECTOR: "/" = '/';
```

**`--scope /` is the repository's own root package**, the one selector that is not a glob - the
same `/` `.rmanrc`'s `"[/]"` block uses. In a monorepo a glob never matches the root; in a
single-package repository a glob does reach the root, and `/` selects it as well.

Accepted by `--ignore` too: `--ignore /` is every package but the root.

**It selects nothing on a command whose candidates exclude the root**, which is most of them:
`repository.packages` holds the workspace members only, so `rman list --scope /` and
`rman run build --scope /` match nothing. `clean` and `changelog` put the root in their candidate
list.
