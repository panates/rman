[**rman**](../../../../README.md)

***

[rman](../../../../README.md) / [rman](../../../README.md) / [RmanConfig](../README.md) / GlobalArgs

# GlobalArgs

```ts
type GlobalArgs = object;
```

What every command's argv carries whatever it declares - yargs' own two, and rman's global
options, which are registered on the program rather than per command.

**Measured the moment `exec` was converted**: its handler read `args.logLevel`, which compiled
only because `yargs.Arguments` is an index signature. With a real type it is
`Property 'logLevel' does not exist` - correct, and exactly the kind of thing that was invisible
before. Global options have to be stated once, here, or every handler that reads one is wrong.

## Properties

### \_

```ts
_: (string | number)[];
```

***

### --?

```ts
"--"?: (string | number)[];
```

Everything after `--`, present when the command sets `populate--` - `exec` reads it to tell
 its own flags from the ones belonging to the command it runs.

***

### $0

```ts
$0: string;
```

***

### config?

```ts
config?: boolean;
```

`--config`: print what this command would run with, and run nothing.

***

### logLevel?

```ts
logLevel?: "silent" | "error" | "info" | "verbose";
```

`--log-level`, declared on the program in `cli.ts`.
