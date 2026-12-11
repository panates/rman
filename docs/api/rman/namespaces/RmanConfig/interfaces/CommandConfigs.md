[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / CommandConfigs

# CommandConfigs

**The slot every command merges its own keys into.** Empty here on purpose: the core declares
no command's config, each command declares its own beside the command itself, and a plugin's
commands do the same from their own package.

A command augments it with its derived contribution rather than a hand-written interface, so
the option list and the config type cannot drift apart:

```ts
const versionCommand = registerCommand(...);
export default versionCommand;

declare module '../interfaces/rman-config.interface.js' {
  namespace RmanConfig {
    interface CommandConfigs extends CommandContribution<ReturnType<typeof versionCommand>> {}
  }
}
```

**Two commands may not contribute under the same top-level key.** Interface merging is not a
deep merge: `{run: {build: ...}}` and `{run: {test: ...}}` is
`Interface 'CommandConfigs' cannot simultaneously extend types ...` - measured. That is the
mechanical reason `build` and `test` own nothing and only *read* `run.build`/`run.test`; `run`
is the single owner of that subtree.

## Extends

- [`CommandContribution`](../type-aliases/CommandContribution.md)\<`ReturnType`\<*typeof* `changelogCommand`\>, `ChangelogExtraKeys`\>
- [`CommandContribution`](../type-aliases/CommandContribution.md)\<`ReturnType`\<*typeof* `depsCommand`\>, [`DepsExtraKeys`](../../../interfaces/DepsExtraKeys.md)\>
- [`CommandContribution`](../type-aliases/CommandContribution.md)\<`ReturnType`\<*typeof* `githubReleaseCommand`\>\>
- [`CommandContribution`](../type-aliases/CommandContribution.md)\<`ReturnType`\<*typeof* `publishCommand`\>, [`PublishExtraKeys`](../../../interfaces/PublishExtraKeys.md)\>
- [`CommandContribution`](../type-aliases/CommandContribution.md)\<`ReturnType`\<*typeof* `versionCommand`\>, [`VersionExtraKeys`](../../../interfaces/VersionExtraKeys.md)\>
- [`CommandContribution`](../type-aliases/CommandContribution.md)\<`ReturnType`\<*typeof* `cleanCommand`\>, `CleanExtraKeys`\>

## Extended by

- [`RmanConfig`](../../../interfaces/RmanConfig.md)

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-changelog"></a> `changelog?`

</td>
<td>

[`ConfigBlock`](../type-aliases/ConfigBlock.md)\<`object` & `ChangelogExtraKeys`\>

</td>
</tr>
<tr>
<td>

<a id="property-clean"></a> `clean?`

</td>
<td>

[`ConfigBlock`](../type-aliases/ConfigBlock.md)\<`object` & `CleanExtraKeys`\>

</td>
</tr>
<tr>
<td>

<a id="property-deps"></a> `deps?`

</td>
<td>

[`ConfigBlock`](../type-aliases/ConfigBlock.md)\<`object` & [`DepsExtraKeys`](../../../interfaces/DepsExtraKeys.md)\>

</td>
</tr>
<tr>
<td>

<a id="property-githubrelease"></a> `githubRelease?`

</td>
<td>

[`ConfigBlock`](../type-aliases/ConfigBlock.md)\<\{ `assets?`: [`ConfigValue`](../../../type-aliases/ConfigValue.md)\<`string`[]\>; `draft?`: [`ConfigValue`](../../../type-aliases/ConfigValue.md)\<`boolean`\>; `latest?`: [`ConfigValue`](../../../type-aliases/ConfigValue.md)\<`string`\>; `perGroup?`: [`ConfigValue`](../../../type-aliases/ConfigValue.md)\<`boolean`\>; `prerelease?`: [`ConfigValue`](../../../type-aliases/ConfigValue.md)\<`boolean`\>; `repository?`: [`ConfigValue`](../../../type-aliases/ConfigValue.md)\<`string`\>; \}\>

</td>
</tr>
<tr>
<td>

<a id="property-publish"></a> `publish?`

</td>
<td>

[`ConfigBlock`](../type-aliases/ConfigBlock.md)\<`object` & [`PublishExtraKeys`](../../../interfaces/PublishExtraKeys.md)\>

</td>
</tr>
<tr>
<td>

<a id="property-version"></a> `version?`

</td>
<td>

[`ConfigBlock`](../type-aliases/ConfigBlock.md)\<`object` & [`VersionExtraKeys`](../../../interfaces/VersionExtraKeys.md)\>

</td>
</tr>
</tbody>
</table>
