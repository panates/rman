[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Plugin

# Plugin

A name, and something to do once the core has finished one of its two stages. Declare it with
[definePlugin](../functions/definePlugin.md) and list it in a config's `plugins` key.

A plugin and a [Platform](Platform.md) are unrelated: a technology is a `platforms` entry, and a
platform put in `plugins` is refused with a message naming the right key. Commands and publish
targets are config keys too, so a package contributing only those needs no plugin.

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-name"></a> `name`

</td>
<td>

`string`

</td>
<td>

How this plugin is named in messages, and the de-duplication key: registering twice under one
 name is refused.

</td>
</tr>
</tbody>
</table>

## Methods

### afterInitApplication()?

```ts
afterInitApplication?(ctx): void | Promise<void>;
```

Run inside `Repository.create` once this plugin is on the application, **before the repository
is attached** - `ctx.app.repository` throws here.

This is where a plugin registers what the config keys have no word for: a service, a seam the
core does not name yet. Reached through `ctx.app`.

The configs have already been read and the directories walked by then, so a platform added to
`ctx.app.platforms` here claims no directory - a technology belongs in the `platforms` key.

#### Parameters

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

`ctx`

</td>
<td>

[`PluginContext`](PluginContext.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`void` \| `Promise`\<`void`\>

***

### afterInitRepository()?

```ts
afterInitRepository?(ctx): void | Promise<void>;
```

Run once the repository is **resolved** - every package found, every config baked, the
dependency graph linked.

The stage `afterInitApplication` cannot reach: that one runs inside `Repository.create` before
the repository is attached, so `ctx.app.repository` throws there.

#### Parameters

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

`ctx`

</td>
<td>

[`PluginRepositoryContext`](PluginRepositoryContext.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`void` \| `Promise`\<`void`\>
