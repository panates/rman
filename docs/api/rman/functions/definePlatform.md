[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / definePlatform

# definePlatform()

```ts
function definePlatform(platform): Platform;
```

Declares a **platform** - one technology, whole. Returns the same object, marked as a platform
(the mark is non-enumerable).

A config's `platforms` key refuses an object that did not come through here, and so does a
module a `platforms` glob loads. A platform put in `plugins` is refused with a message naming
`platforms`.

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

`platform`

</td>
<td>

[`Platform`](../interfaces/Platform.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`Platform`](../interfaces/Platform.md)

## Example

```ts
import { definePlatform } from 'rman';

export default definePlatform({ name: 'cargo', manifestProvider: cargoManifest });
```
