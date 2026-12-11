[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandOption

# CommandOption

```ts
type CommandOption = yargs.Options & object;
```

One declared option: everything yargs takes, plus where it may be set from.

## Type Declaration

<table>
<thead>
<tr>
<th align="left">Name</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`array?`

</td>
<td>

`boolean`

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`cliName?`

</td>
<td>

`string`

</td>
<td>

The flag's spelling on the command line when it differs from the config key - `ignoreDirty`
 is `--ignore-dirty`. The key stays the camelCase one, since that is what a `.rmanrc` writes.

</td>
</tr>
<tr>
<td>

`conflicts?`

</td>
<td>

`string` \| `string`[]

</td>
<td>

&hyphen;

</td>
</tr>
<tr>
<td>

`target`

</td>
<td>

`"cli"` \| `"config"` \| `"both"`

</td>
<td>

Where the option may be set.

- `'cli'` - a command-line flag only. It is not part of the config type.
- `'config'` - a `.rmanrc` key only. It is never registered with yargs, so it has no flag and
  its `default` never reaches argv.
- `'both'` - a flag and a `.rmanrc` key.

A `'config'` or `'both'` option becomes part of the command's contribution under its
`configKey`, and makes `--config` show that key. rman does not copy a config value into argv:
the handler reads it from `pkg.config`.

</td>
</tr>
</tbody>
</table>
