[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / ExecService

# ExecService

A service class - see `ListService` for the shape and `Service` for the three measured
consequences a namespace had. `repository` left the signature because the application carries it.

## Extends

- [`Service`](Service.md)

## Constructors

### Constructor

```ts
new ExecService(app): ExecService;
```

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

`app`

</td>
<td>

[`RmanApplication`](RmanApplication.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`ExecService`

#### Inherited from

[`Service`](Service.md).[`constructor`](Service.md#constructor)

## Methods

### exec()

```ts
exec(command, options?): Promise<void>;
```

`exec`: runs `command` (an arbitrary shell command, not an npm script) directly in every
matching package's own directory - unlike `run`, there's no `package.json` script to resolve
and no `pre<script>`/`post<script>` npm lifecycle convention to honor, since the command isn't
tied to any script name at all. Everything else about how packages are selected and scheduled
matches `run`: topological order and per-package bail by default, the same live progress panel
(falling back to a classic one-line-per-package log when it's off), and the same
`--scope`/`--ignore`/`--deps`/`--dependents`/`--changed` package filtering.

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

`command`

</td>
<td>

`string`

</td>
</tr>
<tr>
<td>

`options?`

</td>
<td>

[`Options`](../namespaces/ExecService/interfaces/Options.md)

</td>
</tr>
</tbody>
</table>

#### Returns

`Promise`\<`void`\>
