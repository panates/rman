[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Registry

# Registry\<T\>

An ordered collection of contributions, held **on the application** rather than in a module, so
each `RmanApplication` starts empty.

For a question whose answer is the *sum* of what was contributed. A question with exactly one
answer is a service, replaceable through `RmanApplication.setService`.

A registry is iterable: `for (const item of registry)` visits the items in registration order.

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

<a id="type-parameter-t"></a> `T`

</td>
</tr>
</tbody>
</table>

## Implements

- `Iterable`\<`T`\>

## Constructors

### Constructor

```ts
new Registry<T>(): Registry<T>;
```

#### Returns

`Registry`\<`T`\>

## Accessors

### all

#### Get Signature

```ts
get all(): readonly T[];
```

Contributions in registration order, which for a plugin is `plugins` declaration order.

##### Returns

readonly `T`[]

***

### size

#### Get Signature

```ts
get size(): number;
```

How many items are registered.

##### Returns

`number`

## Methods

### add()

```ts
add(item): this;
```

Appends `item`. Idempotent by identity: adding the same item twice keeps one.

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

`item`

</td>
<td>

`T`

</td>
</tr>
</tbody>
</table>

#### Returns

`this`

***

### first()

```ts
first<R>(ask): R | undefined;
```

The first non-`undefined` answer `ask` gives, in registration order - "first that recognizes
 it" resolution. `undefined` when none answers.

#### Type Parameters

<table>
<thead>
<tr>
<th align="left">Type Parameter</th>
</tr>
</thead>
<tbody>
<tr>
<td>

<a id="type-parameter-r"></a> `R`

</td>
</tr>
</tbody>
</table>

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

`ask`

</td>
<td>

(`item`) => `R` \| `undefined`

</td>
</tr>
</tbody>
</table>

#### Returns

`R` \| `undefined`

***

### \[iterator\]()

```ts
[iterator](): Iterator<T>;
```

Iterates the items in registration order.

#### Returns

`Iterator`\<`T`\>

#### Implementation of

`Iterable.[iterator]`
