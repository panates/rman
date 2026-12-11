[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / defineCommand

# defineCommand()

```ts
function defineCommand(command): CustomCommand;
```

Identity helper for authoring a `.rman/<name>.mjs` command with full type-checking and
autocomplete - the same `defineConfig` pattern, for the same reason. Returns `command`
unchanged.

```js
// .rman/deploy.mjs
import { defineCommand, VersionService } from 'rman';

export default defineCommand({
  describe: 'Ships what was just published to the staging cluster',
  builder: y => y.option('stage', { choices: ['dev', 'prod'], demandOption: true }),
  async handler({ repository, runBin, logger }, args) {
    const plan = await VersionService.getPlan(repository);
    for (const entry of plan.filter(e => e.status === 'bump')) {
      logger.info(`${entry.package.name} -> ${args.stage}`);
    }
    await runBin('helm', ['upgrade', '--install', args.stage, './chart']);
  },
});
```

Take `runBin` from the context rather than importing it: the one on the context already carries
this run's `cwd` (the repository root) and log level.

This is for **one repository-level operation with logic of its own** - branching, its own CLI
options, rman's services. Running a shell step across every package is what
`.rmanrc "run.<script>"` already does, with the scheduling, topological order, `bail` and
progress panel that come with it; reimplementing that loop here would only lose them.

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

`command`

</td>
<td>

[`CustomCommand`](../interfaces/CustomCommand.md)

</td>
</tr>
</tbody>
</table>

## Returns

[`CustomCommand`](../interfaces/CustomCommand.md)
