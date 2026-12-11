[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / definePlugin

# definePlugin()

```ts
function definePlugin(plugin): Plugin;
```

Declares a **plugin** - a name and whatever it wants to do at one of the two stages. Returns the
same object, marked as a plugin (the mark is non-enumerable).

A config's `plugins` key refuses an object that did not come through here - a plain
`{ name, ... }` object is how an rman 1.x plugin looks. A plugin put in `platforms` is refused
too.

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`plugin`

</td>
<td>

[`Plugin`](../interfaces/Plugin.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`Plugin`](../interfaces/Plugin.md)

## Example

```ts
import { definePlugin } from 'rman';

export default definePlugin({
  name: 'audit',
  afterInitRepository({ repository }) {
    // every package is known here
  },
});
```
