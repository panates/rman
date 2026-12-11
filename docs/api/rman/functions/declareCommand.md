[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / declareCommand

# declareCommand()

```ts
function declareCommand<M>(def): (app) => M;
```

The same declaration, **without** the registration - for a command that must exist only when
something asks for it. A package puts the returned function in its config's `commands`, and
rman calls it once the repository exists.

Type checking is the same as `registerCommand`'s: the metadata is checked for excess properties,
and the `command` string needs `as const` for the config key to be derivable from it. Hoist the
command string and the options out of the literal so the handler can be annotated with
[RmanConfig.ArgsOf](../namespaces/RmanConfig/type-aliases/ArgsOf.md).

## Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-m"></a> `M` *extends* [`CommandMetadata`](../namespaces/RmanConfig/type-aliases/CommandMetadata.md)

</td>
</tr>
</tbody>
</table>

## Parameters

<table>
<thead>
<tr>
<th align="left">Parameter</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`def`

</td>
<td>

(`app`) => `M` & `Exact`\<`M`, [`CommandMetadata`](../namespaces/RmanConfig/type-aliases/CommandMetadata.md)\> & `object`

</td>
<td>

A function of the application that returns the command's metadata.

</td>
</tr>
</tbody>
</table>

## Returns

`def` itself, typed so that `ReturnType<typeof cmd>` is the metadata.

(`app`) => `M`

## Example

```ts
import { declareCommand, packageFilterOptions, type ArgsOf, type CommandOption } from 'rman';

const COMMAND = 'deploy [stage]' as const;
const config = {
  ...packageFilterOptions,
  wait: { target: 'cli', describe: 'block until healthy', type: 'boolean' },
} satisfies Record<string, CommandOption>;

export const deployCommand = declareCommand(app => ({
  command: COMMAND,
  describe: 'Ships the current versions',
  config,
  positionals: { stage: { describe: 'which cluster', type: 'string' } },
  handler: async (args: ArgsOf<typeof config, typeof COMMAND>) => {
    console.log(app.repository.name, args.stage, args.wait);
  },
}));
```
