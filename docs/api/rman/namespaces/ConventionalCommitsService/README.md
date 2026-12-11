[**rman**](../../../README.md)

***

[rman](../../../README.md) / [rman](../../README.md) / ConventionalCommitsService

# ConventionalCommitsService

Conventional Commits, as rman reads them: the subject-line shape, the breaking-change markers,
the `Release-As:` escape hatch, and the counter-question of whether a commit is a *release
marker* rather than a change at all.

A namespace for the reason `ChangeHashService` is one - one subject, several operations, named for
what they do rather than repeating the subject (`parseSubject`, not `parseConventionalCommit`).

**Nothing here knows about versions.** A commit says what happened; `VersionScheme.bumpFor` turns
that into how a number moves. `parseReleaseAs` is the one place the two meet, and it deliberately
returns the word as written rather than judging it - see its own doc.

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
