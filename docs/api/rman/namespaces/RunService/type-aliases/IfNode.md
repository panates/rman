[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RunService](../README.md) / IfNode

# IfNode

```ts
type IfNode = 
  | {
  kind: "atom";
  name: string;
  value?: string;
}
  | {
  kind: "not";
  node: IfNode;
}
  | {
  kind: "and";
  left: IfNode;
  right: IfNode;
}
  | {
  kind: "or";
  left: IfNode;
  right: IfNode;
};
```

`.rmanrc` conditional execution, GitHub Actions-`if`-flavored but a small closed grammar
instead of a full expression language (less to get wrong, still covers what's asked for) -
atoms combined with `and`/`or` (`and` binds tighter, same as most languages) and `(...)`:

```yaml
run:
  build:
    if: changed                                    # touched but not pushed
  test:
    if: changed = a1b2c3d                           # changed since a specific commit
  deploy:
    if: changed = {CHANGE_HASH}                     # {NAME} -> process.env.NAME first
  lint:
    if: (changed or dirty) and not committed
```
