[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Logger

# Logger

Gates console output by verbosity (`--log-level`/`.rmanrc logLevel`) so a command's routine
narration can be turned down without losing failure output. Every method writes with
`console.log` (stdout), `error` included.

## Example

```ts
const logger = new Logger(resolveRootLogLevel(repository));
logger.info('Starting...'); // suppressed if logLevel is 'silent' or 'error'
logger.error('Something failed'); // shown unless logLevel is 'silent'
```

## Constructors

### Constructor

```ts
new Logger(level): Logger;
```

#### Parameters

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

`level`

</td>
<td>

[`LogLevel`](../type-aliases/LogLevel.md)

</td>
<td>

The current level. Assign to it to change what the following calls print.

</td>
</tr>
</tbody>
</table>

#### Returns

`Logger`

## Properties

<table>
<thead>
<tr>
<th align="left">Property</th>
<th align="left">Modifier</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="property-level"></a> `level`

</td>
<td>

`public`

</td>
<td>

[`LogLevel`](../type-aliases/LogLevel.md)

</td>
<td>

The current level. Assign to it to change what the following calls print.

</td>
</tr>
</tbody>
</table>

## Methods

### error()

```ts
error(...args): void;
```

A real failure - hidden only at 'silent', shown at every other level regardless of 'info'/'verbose'.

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

...`args`

</td>
<td>

`unknown`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### info()

```ts
info(...args): void;
```

Routine narration - hidden at 'silent'/'error', shown at 'info'/'verbose'.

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

...`args`

</td>
<td>

`unknown`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`void`

***

### verbose()

```ts
verbose(...args): void;
```

Extra detail, shown only at 'verbose'.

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

...`args`

</td>
<td>

`unknown`[]

</td>
</tr>
</tbody>
</table>

#### Returns

`void`
