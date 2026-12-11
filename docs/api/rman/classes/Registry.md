[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Registry

# Registry\<T\>

An ordered collection of contributions, held **on the application** rather than in a module.

Every registry rman had was a module-level array (`const providers: Provider[] = []` in
`manifest.ts`, `workspace.ts`, `bin-path.ts`, `run.service.ts`), which made it process-global:
two repositories in one process shared it. The test suite needed a root hook emptying five of
them before every single test, and without it whichever spec ran first decided the answer for
the rest - so the core appeared to work in tests that had registered nothing.

An instance per `RmanApplication` closes the whole class: a new application starts empty, and
nothing has to be cleaned up afterwards - the root hook is deleted.

**Registry, not service.** The distinction is multiplicity: a registry is for a question whose
answer is the *sum* of what was contributed (every provider's bin directories, the first provider
that recognizes a directory). A question with exactly one answer is a service, replaceable
through `RmanApplication.getService`.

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

##### Returns

`number`

## Methods

### add()

```ts
add(item): this;
```

Idempotent by identity: a plugin may both declare a contribution and register it itself, and
 the same function arriving twice would make the registry lie about what is in it.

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

The first contribution `ask` gives an answer for - "first that recognizes it" resolution,
 which is how a directory finds the manifest reader and the workspace layout that claim it.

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

#### Returns

`Iterator`\<`T`\>

#### Implementation of

`Iterable.[iterator]`
