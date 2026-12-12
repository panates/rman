[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / RmanConfig

# RmanConfig

**`clean.*`, contributed by the command that reads it**, the way every built-in contributes its
own key - `skip` derived from the command's `config` block, `include`/`exclude` hand-written in
`CleanExtraKeys` because a `CommandOption` cannot say "a glob *or* a list of them".

It is declared here rather than beside the command only because of the one-block rule above.
rman's own commands put theirs next to themselves, augmenting a module path instead of a
package name, which has no such limit.

## Interfaces

- [CommandConfigs](interfaces/CommandConfigs.md)
- [RunScriptOptions](interfaces/RunScriptOptions.md)
- [RunScriptOptionsKeys](interfaces/RunScriptOptionsKeys.md)
- [~~CommandConfig~~](interfaces/CommandConfig.md)
- [~~VarsMap~~](interfaces/VarsMap.md)

## Type Aliases

- [ArgsOf](type-aliases/ArgsOf.md)
- [CommandConfigFromMetadata](type-aliases/CommandConfigFromMetadata.md)
- [CommandContribution](type-aliases/CommandContribution.md)
- [CommandMetadata](type-aliases/CommandMetadata.md)
- [CommandOption](type-aliases/CommandOption.md)
- [CommandRegisterFunction](type-aliases/CommandRegisterFunction.md)
- [ConfigBlock](type-aliases/ConfigBlock.md)
- [ConfigKeyOf](type-aliases/ConfigKeyOf.md)
- [GlobalArgs](type-aliases/GlobalArgs.md)
- [OptionScalar](type-aliases/OptionScalar.md)
- [OptionValue](type-aliases/OptionValue.md)
- [PositionalOption](type-aliases/PositionalOption.md)
- [PositionalsOf](type-aliases/PositionalsOf.md)
- [RunConfig](type-aliases/RunConfig.md)
