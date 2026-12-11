[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / defineConfig

# defineConfig()

```ts
function defineConfig(config): RmanConfig;
```

Identity helper for authoring a `.rmanrc.cjs`/`.mjs`/`.js` config with full type-checking and
autocomplete - the same `defineConfig` pattern Vite/Vitest use. Returns `config` completely
unchanged; this exists purely so TypeScript can infer/check against `RmanConfig`, not for any
runtime behavior:

```js
// .rmanrc.mjs
import { defineConfig } from 'rman';
export default defineConfig({ packageManager: { node: 'pnpm' } });

// .rmanrc.cjs
const { defineConfig } = require('rman');
module.exports = defineConfig({ packageManager: { node: 'pnpm' } });
```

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

`config`

</td>
<td>

[`RmanConfig`](../interfaces/RmanConfig.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`RmanConfig`](../interfaces/RmanConfig.md)
