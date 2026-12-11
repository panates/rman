[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / ConventionalCommitsService

# ConventionalCommitsService

Conventional Commits, as rman reads them: the subject-line shape, the breaking-change markers,
the `Release-As:` escape hatch, and the counter-question of whether a commit is a *release
marker* rather than a change at all.

Nothing here knows about versions: a commit says what happened; `VersionScheme.bumpFor` turns
that into how a number moves.

## Interfaces

- [ParsedSubject](interfaces/ParsedSubject.md)

## Variables

- [SUBJECT\_PATTERN](variables/SUBJECT_PATTERN.md)
- [VERSION\_BUMP\_PATTERN](variables/VERSION_BUMP_PATTERN.md)

## Functions

- [hasBreakingChangeFooter](functions/hasBreakingChangeFooter.md)
- [isReleaseCommit](functions/isReleaseCommit.md)
- [parseReleaseAs](functions/parseReleaseAs.md)
- [parseSubject](functions/parseSubject.md)
