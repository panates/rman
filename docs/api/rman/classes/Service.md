[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Service

# Service

**The one service shape.** Everything that does work on a repository is a class extending this,
constructed once per `RmanApplication` and reached through `app.getService(name)`.

rman's services were `export namespace` blocks, and the split between those and the two classes
(`VersionPlanService`, `VersionScheme`) was historical rather than principled: whatever needed to
be *extended* became a class, and the rest stayed a namespace. Three consequences, all of them
measured in this repository:

- **A namespace that needs state can only have global state.** `RunService` is a namespace and
  acquired three module-level variables - `stepSources` and two "already warned" sets - which is
  why a warning printed for one repository was suppressed for the next one in the same process.
- **A namespace cannot be extended.** The two seams a plugin has to specialize
  (`NodeVersionPlanService extends VersionPlanService`) are precisely the two that are classes.
- **A namespace has to be stubbed by mutating the module**, and docs/decisions/testing.md records that failing:
  a spec that captured a core function at module scope and restored it put the *un-augmented*
  version back for the rest of the process and broke a spec two files away. An instance is
  rebuilt per application, so a stub dies with it.

**`repository` is no longer a parameter.** Nearly every service method took it first; it now
comes from the application, which is what made the argument redundant in the first place.

Pure functions of their arguments stay plain exported functions rather than becoming services -
`ConventionalCommitsService.parseSubject('feat: x')` parses a string and will never hold state,
and making it `app.getService('conventionalCommits').parseSubject(...)` would be ceremony that
also puts an application between a caller and a parser. The line is whether it needs the
repository.

## Extended by

- [`DockerPublishService`](DockerPublishService.md)
- [`ChangelogService`](ChangelogService.md)
- [`ExecService`](ExecService.md)
- [`GithubReleaseService`](GithubReleaseService.md)
- [`ImportService`](ImportService.md)
- [`ListService`](ListService.md)
- [`RunService`](RunService.md)
- [`VersionService`](VersionService.md)

## Constructors

### Constructor

```ts
new Service(app): Service;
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

`Service`
