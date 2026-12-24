# Location And Ranking Models

Location and ranking field shapes verified against live API responses (March-April 2026).

## Location

Used by `GET /locations` and `GET /locations/{locationId}`.

```json
{ "id": 57000249, "name": "United States", "isCountry": true, "countryCode": "US" }
```

See [common.md](common.md#location).

## ClanRanking

Used by:

- `GET /locations/{locationId}/rankings/clans`
- `GET /locations/{locationId}/rankings/clanwars`

```json
{
  "tag": "#0PYLQGRJ",
  "name": "Example Clan",
  "rank": 1,
  "previousRank": 1,
  "location": { "id": 57000249, "name": "United States", "isCountry": true, "countryCode": "US" },
  "clanScore": 132637,
  "members": 50,
  "badgeId": 16000038
}
```

Fields:

- `tag`
- `name`
- `rank`
- `previousRank`
- `location`
- `clanScore`
- `members`
- `badgeId`

`previousRank: -1` means the clan was not previously ranked. For `/rankings/clanwars`, `clanScore` reflects war
performance rather than overall trophies.

## PlayerPathOfLegendRanking

Used by:

- `GET /locations/{locationId}/pathoflegend/players`
- `GET /locations/global/pathoflegend/{seasonId}/rankings/players`

```json
{
  "tag": "#0QGRJCUV",
  "name": "Example Player",
  "expLevel": 78,
  "eloRating": 2247,
  "rank": 1,
  "clan": { "tag": "#0YLQG289", "name": "Demo Clan", "badgeId": 16000134 }
}
```

Fields:

- `tag`
- `name`
- `expLevel`
- `eloRating`
- `rank`
- `clan?`

`clan` is absent when the player has no clan.

## PlayerRanking

Used by trophy-ranking endpoints.

Exact field availability varies by endpoint and season state. The trophy board has returned an empty `items` array both
early in a season (2026-09-10) and in a season's last week (2026-09-05).

## LeagueSeason

Used by:

- `GET /locations/global/seasons`
- `GET /locations/global/seasons/{seasonId}`

```json
{ "id": "2025-01" }
```

Season IDs use `YYYY-MM` format. Early seasons from 2016-2017 can contain duplicate month IDs.

## Broken Season Models

`GET /locations/global/seasonsV2` returns item counts but null data:

```json
{ "code": null, "uniqueId": null, "endTime": null }
```

Use `/locations/global/seasons` instead.

`GET /locations/global/seasons/{seasonId}/rankings/players` returned `notFound` for all tested seasons from 2024
through 2026. Use Path of Legend season rankings instead.
