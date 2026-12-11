[**rman**](../../README.md)

***

[rman](../../README.md) / [rman](../README.md) / isCalendarVersion

# isCalendarVersion()

```ts
function isCalendarVersion(version): boolean;
```

Whether `version` is a calendar release version (`2026.9.15-1430`), as rman writes it for a
repository with several version lines.

A calendar version's time part is a semver prerelease identifier, so check this first before
asking whether a version is a prerelease.

## Parameters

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

`version`

</td>
<td>

`string`

</td>
<td>

The version string, without a tag prefix.

</td>
</tr>
</tbody>
</table>

## Returns

`boolean`

`true` when `version` matches `YYYY.M.D-HHmm` with unpadded parts.
