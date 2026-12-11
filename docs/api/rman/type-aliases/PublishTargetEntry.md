[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / PublishTargetEntry

# PublishTargetEntry

```ts
type PublishTargetEntry = string | PublishTarget;
```

One entry of `.rmanrc "publishTargets"` - a target, or a **glob** naming `.js` modules that
 `export default` one.
