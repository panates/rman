[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / Service

# Service

**The one service shape.** Everything that does work on a repository is a class extending this,
constructed once per `RmanApplication` and reached through `app.getService(name)`. A subclass
reads the repository and the logger from the application (`this.repository`, `this.logger`).

## Extended by

- [`CloudflarePublishService`](CloudflarePublishService.md)
- [`DockerPublishService`](DockerPublishService.md)
- [`SpmPublishService`](SpmPublishService.md)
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
