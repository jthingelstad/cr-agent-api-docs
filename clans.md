# Clash Royale API – Clans Endpoints

Base URL: `https://api.clashroyale.com/v1` Auth: Bearer token in `Authorization` header Tag encoding: `#2ABC` →
`%232ABC` in path

Gameplay context: use [game-modes.md](game-modes.md#clan-wars--river-race) and
[wiki-api-crosswalk.md](wiki-api-crosswalk.md#social-clan-and-war) when interpreting clan membership, Friendly Battles,
and River Race participation.

---

## Endpoints

### GET /clans/{clanTag}

Get full clan info including member list, scores, description, badge.

**Path:** `clanTag` (required) — URL-encoded clan tag

**Returns:** `Clan` object with fields:

| Field               | Type     | Notes                                                                                                                                                                                         |
| ------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tag`               | string   | e.g. `#J2RGCRVG`                                                                                                                                                                              |
| `name`              | string   |                                                                                                                                                                                               |
| `description`       | string   | Clan description text                                                                                                                                                                         |
| `type`              | string   | `open`, `inviteOnly`, or `closed`                                                                                                                                                             |
| `badgeId`           | integer  | Badge identifier (no `badgeUrls` in response)                                                                                                                                                 |
| `clanScore`         | integer  | Combined trophy score                                                                                                                                                                         |
| `clanWarTrophies`   | integer  | War trophy count                                                                                                                                                                              |
| `requiredTrophies`  | integer  | Min trophies to join                                                                                                                                                                          |
| `donationsPerWeek`  | integer  |                                                                                                                                                                                               |
| `clanChestStatus`   | string   | e.g. `inactive` (legacy field)                                                                                                                                                                |
| `clanChestLevel`    | integer  | Legacy field                                                                                                                                                                                  |
| `clanChestMaxLevel` | integer  | Legacy field                                                                                                                                                                                  |
| `members`           | integer  | Member count                                                                                                                                                                                  |
| `memberList`        | array    | Full member list (see ClanMember below)                                                                                                                                                       |
| `location`          | Location | `{ id, name, isCountry, countryCode? }` — `countryCode` is a 2-letter ISO code, present only when `isCountry=true`; absent (not null) on meta-locations like `International` (id `57000006`). |

**ClanMember shape:**

```json
{
  "tag": "#0289PYLQG",
  "name": "PlayerEight",
  "role": "coLeader",
  "lastSeen": "20260309T125029.000Z",
  "expLevel": 66,
  "trophies": 12312,
  "arena": { "id": 54000141, "name": "Magic Academy", "rawName": "Arena_L15" },
  "clanRank": 1,
  "previousClanRank": 1,
  "donations": 30,
  "donationsReceived": 0,
  "clanChestPoints": 0
}
```

- `role` values: `member`, `elder`, `coLeader`, `leader`
- `expLevel` now reads `0` for every member — Experience Level was retired in-game in 2026 (see
  [players.md](players.md)); the sample above predates the change. Fetch each member's profile and read the
  `CollectionLevel` badge for real progression.
- `lastSeen` uses the same `YYYYMMDDTHHmmss.sssZ` format as battlelog
- `arena` is an Arena object with `id`, `name`, `rawName`

---

### GET /clans/{clanTag}/members

List clan members (paginated).

**Path:** `clanTag` (required) **Query:** `limit`, `after`, `before` (pagination cursors — mutually exclusive)

**Returns:** `ClanMemberList` — `{ items: [...], paging: { cursors: { after?, before? } } }`

Same ClanMember shape as above.

---

### GET /clans/{clanTag}/currentriverrace

Get the clan's active river race state.

**Path:** `clanTag` (required)

**Returns:** `CurrentRiverRace` with fields:

| Field          | Type          | Notes                                                                                                                                                             |
| -------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `state`        | string        | Observed `full` across all period types (training/warDay/colosseum) — `state` does not flip per day; `periodType` is the field that tracks the war's daily phase. |
| `sectionIndex` | integer       | Current section (week)                                                                                                                                            |
| `periodIndex`  | integer       | Season-monotonic period counter: `periodIndex // 7 === sectionIndex`, `periodIndex % 7` is the day (0-2 training, 3-6 war days 1-4). NOT within-section           |
| `periodType`   | string        | Observed: `training`, `warDay`, `colosseum` (see notes)                                                                                                           |
| `clan`         | RiverRaceClan | This clan's data (see below)                                                                                                                                      |
| `clans`        | array         | All 5 clans in the race                                                                                                                                           |
| `periodLogs`   | array         | Historical period data for current race; no key at all on a fresh race (never `[]`), until the first war day closes                                               |

Note: `collectionEndTime` and `warEndTime` are not sent. None of 7,139 live payloads from 33 clans, March-September
2026, carried either, across every period type (4,768 `warDay`, 872 `colosseum`, 1,499 `training`). The API gives no
day-end instant; use the 10:00Z policy hour and the race's own close slot (below).

**RiverRaceClan shape:**

```json
{
  "tag": "#J2RGCRVG",
  "name": "Sample Clan",
  "badgeId": 16000146,
  "fame": 0,
  "repairPoints": 0,
  "participants": [/* RiverRaceParticipant array */],
  "periodPoints": 0,
  "clanScore": 160
}
```

Observed in live payloads (7,139 reads, 33 clans, March-September 2026):

- `finishTime` is present only on a clan that has finished (`clan.finishTime` on
  `GET /clans/{clanTag}/currentriverrace`, or that clan's entry in `clans[]`). Every other clan omits the key: no
  sentinel, no null. So "has the key" is the live "race already finished" signal; see
  [models/river-race.md](models/river-race.md)
- the sentinel value `19691231T235959.000Z` should not be treated as a usable live completion timestamp
- `trophyChange` is **not** present in the live `currentriverrace` payload; it appears in `/riverracelog` standings

**RiverRaceParticipant shape:**

```json
{
  "tag": "#089PYLQGR",
  "name": "PlayerNine",
  "fame": 0,
  "repairPoints": 0,
  "boatAttacks": 0,
  "decksUsed": 0,
  "decksUsedToday": 0
}
```

**PeriodLog shape:**

```json
{
  "periodIndex": 3,
  "items": [
    {
      "clan": { "tag": "#J2RGCRVG" },
      "pointsEarned": 3800,
      "progressStartOfDay": 0,
      "progressEndOfDay": 3311,
      "endOfDayRank": 0,
      "progressEarned": 3000,
      "numOfDefensesRemaining": 7,
      "progressEarnedFromDefenses": 311
    }
  ]
}
```

- `endOfDayRank` is **0-indexed** — `0` = 1st place, up to `4` for the 5th clan. A value of `-1` is a sentinel for "not
  yet ranked / day not finished" (observed across all period types in May 2026 sampling, ~2-3% of entries). Add 1 before
  showing players a 1-based placement, and treat `-1` as "pending", not as a placement.
- **`progressEarned` is paid for the day's placement, not for `pointsEarned`.** On 28 of 28 scoring rows (four weeks,
  two brackets, September 2026), a war day paid `3000` to the clan with the most `pointsEarned` that day (`endOfDayRank`
  `0`), `1800` to the second and `1000` to the third, whatever the points. First place alone spanned 400 to 11,750
  points. `progressEndOfDay - progressStartOfDay` adds `progressEarnedFromDefenses` on top. So fame measures placement,
  and `pointsEarned` measures how much a clan played; an average of `progressEarned` compares placements, not effort.
  Payouts below third place were not observed.

---

### GET /clans/{clanTag}/riverracelog

Historical river race results (paginated).

**Path:** `clanTag` (required) **Query:** `limit`, `after`, `before` (pagination cursors — mutually exclusive)

**Returns:** `{ items: [...], paging: { cursors: { ... } } }`

**RiverRaceLogEntry shape:**

```json
{
  "seasonId": 130,
  "sectionIndex": 0,
  "createdDate": "20260309T095606.000Z",
  "standings": [
    {
      "rank": 1,
      "trophyChange": 20,
      "clan": {
        "tag": "#J2RGCRVG",
        "name": "Sample Clan",
        "badgeId": 16000146,
        "fame": 10000,
        "repairPoints": 0,
        "finishTime": "20260309T095604.000Z",
        "periodPoints": 0,
        "clanScore": 340,
        "participants": [/* RiverRaceParticipant array */]
      }
    }
  ]
}
```

The embedded clan object is the full `RiverRaceClan` shape (see [models/river-race.md](models/river-race.md)):
`periodPoints` and `clanScore` are always present on every standings entry. Both were observed on 200 of 200 standings
across 40 log entries sampled April 2026.

`clanScore` in a log standing is the clan's war trophies **going into** that race, before `trophyChange` is applied.
Next week's entry carries `clanScore + trophyChange`. Verified 2026-12-24 by following clans through consecutive entries
of the log. To report war trophies at the end of a week, add the two.

- `seasonId` is a sequential integer (e.g. 127, 128, 129, 130) — NOT the YYYY-MM format used for league seasons
- **`seasonId` is ABSENT from the live `currentriverrace` payload** — it appears only in `riverracelog` items. Anything
  reading the live race must derive the season itself, which makes the boundary rules below load-bearing rather than
  trivia.
- **A season runs first Monday of the month → first Monday of the next, and rolls at 10:00:00Z.** That gives 4 or 5
  weeks depending only on how many Mondays fall between. Verified against the client's own "Season Ends In" countdown on
  2026-09-07: 24m46s remaining at 09:35:14Z and 19m58s at 09:40:02Z, both resolving to exactly 10:00:00Z.
- **The week close and the season roll are TWO different events ~26 minutes apart. Do not conflate them.** The race
  closes first (`riverracelog[0].createdDate`, ~09:34Z in Season 135 for the sampled clan; the slot is per race, see
  below), the client then shows "Week N ending... Please stand by..." while already counting down to the season, and the
  season rolls at 10:00Z. Deriving the season from the race-close stamp dates it ~26 minutes early, so live payloads
  captured in that gap — which still describe the FINISHED race, at the OLD section index — get stamped with the NEXT
  season id. That produces impossible `(season N+1, last section)` rows.
- **The race-close time is per race, drawn at the season roll; the 10:00Z season hour is global.** Observed closes for
  one clan: `093005Z` for every week of Season 134, `093404Z`-`093406Z` for every week of Season 135,
  `093804Z`-`093805Z` for all four weeks of Season 136, its Colosseum included. Stable within a season, moved between
  them, for those three seasons. Season 137 broke the pattern: the same race closed `094805Z`, `094918Z`, `094805Z` and
  `094851Z` (weeks 0-3, Colosseum last; `crprobe survey week-close`, 2026-11-02), so a slot can move by over a minute
  inside a season. Read each week's close from that week's own `createdDate`, never from an earlier week. Confirmed
  across clans 2026-09-17 (six clans, five countries, `riverracelog[].createdDate` for the same weeks): the week KEY
  `(seasonId, sectionIndex)` is identical everywhere, the close INSTANT is not.

  | clan (country)      | S134 weeks | S135 weeks          | S136 week 0 |
  | ------------------- | ---------- | ------------------- | ----------- |
  | `#J2RGCRVG` (US)    | `093005Z`  | `093404Z`-`093406Z` | `093805Z`   |
  | `#0U2P8YQ9` (US)    | -          | `094404Z`-`094407Z` | `093906Z`   |
  | `#0C8L2GP9` (Japan) | `094304Z`  | `094803Z`-`094843Z` | `094706Z`   |
  | `#0Q2YC` (Spain)    | `095404Z`  | `095404Z`-`095604Z` | `094406Z`   |
  | `#0J9R8V2L` (Japan) | -          | `095504Z`-`095506Z` | `094725Z`   |
  | `#0G2C9Y8P` (Italy) | -          | `095505Z`-`095844Z` | `094637Z`   |

  Every observed slot falls in the `09:30Z`-`10:00Z` band before the policy hour. A multi-clan consumer therefore has
  two honest choices: follow the policy grid (10:00Z) for every clan and accept that a battle in a clan's own
  slot-to-10:00Z band is attributed to the previous day, or carry each clan's slot from its own log and attribute by it.
  Do not read one clan's slot as the game's clock. `currentriverrace` also answers `404 notFound` for a clan that has
  never been in a race (a one-member clan with `clanWarTrophies: 0`, 2026-09-17), and its `riverracelog` is `items: []`;
  that is the same "no active race" state as the season-roll gap, not an error.

- `sectionIndex` = week within the season. Most seasons are 4 weeks (sections 0-3) but some are 5 weeks (sections 0-4).
  Supercell varies the war season length to keep it roughly aligned with Pass Royale seasons.
- `standings` lists the race's clans ranked by finish position: usually 5, but not always. 821 archived log entries
  (March-September 2026) held 4,101 standings rather than 4,105, so at least one week was logged with fewer than five.
  Do not index `standings[4]` without a length check.
- `trophyChange`: regular weeks stay within ±20. The final week (colosseum) is graded by rank, not ±100: in 60 archived
  Colosseum brackets (Seasons 118-135, the latest war logs of 36 clans, read 2026-10-05) the commonest table was
  `+100 / +50 / -25 / -50 / -100` for ranks 1-5 (29 brackets), and the rest gave smaller losses, several ranks the same
  figure (`+100 / -5 / -5 / -5 / -5`, `+100 / +50 / 0 / 0 / 0`), or a shared top (`+75 / +75`); Season 136's closed
  `+100 / +50 / -15 / -45 / -45` for one bracket (2026-10-05). Rank 1 took `+100` in 58 of 60. Read the figure from the
  log; do not derive it from rank. Colosseum is always the last section of a season — section 3 in a 4-week season,
  section 4 in a 5-week season.
- `finishTime`: normal value for clans that finished; sentinel value `19691231T235959.000Z` (epoch 0) for the final
  week/colosseum
- Prefer `finishTime` over fame thresholds when determining whether the race is finished

---

### ~~GET /clans/{clanTag}/currentwar~~ REMOVED

~~Get current classic clan war status.~~

**Status: Permanently removed.** Returns:

```json
{
  "reason": "gone",
  "message": "This API endpoint has been permanently removed."
}
```

---

### ~~GET /clans/{clanTag}/warlog~~ DISABLED

~~Historical classic clan war log.~~

**Status: Temporarily disabled.** Returns:

```json
{
  "reason": "notFound",
  "message": "This API endpoint has been temporarily disabled, possibilities to bring it back are being investigated."
}
```

---

### GET /clans

Search clans by filters. At least one filter required. If using `name`, it must be 3+ chars.

**Query:**

- `name` — wildcard match anywhere in name (case-insensitive). **Not required** — can search by other filters alone.
- `locationId` — filter by location (e.g. `57000249` for US)
- `minMembers`, `maxMembers` — member count range
- `minScore` — minimum clan score
- `limit`, `after`, `before`

**Returns:** `{ items: [...], paging: { cursors: { ... } } }`

Clan search results include a subset of clan fields:

```json
{
  "tag": "#J2RGCRVG",
  "name": "Sample Clan",
  "type": "open",
  "badgeId": 16000146,
  "clanScore": 67536,
  "clanWarTrophies": 160,
  "location": {
    "id": 57000249,
    "name": "United States",
    "isCountry": true,
    "countryCode": "US"
  },
  "requiredTrophies": 2000,
  "donationsPerWeek": 278,
  "clanChestLevel": 1,
  "clanChestMaxLevel": 0,
  "members": 22
}
```

Note: search results do not include `memberList` or `description` — fetch the full clan by tag for those.

---

## Error Codes

| Code | Meaning                                                                   |
| ---- | ------------------------------------------------------------------------- |
| 400  | Bad parameters                                                            |
| 403  | Auth failure / insufficient token scope                                   |
| 404  | Clan not found — or, on `currentriverrace`, no race is active (see below) |
| 429  | Rate limit exceeded                                                       |
| 500  | Server error                                                              |
| 503  | Maintenance                                                               |

Observed error bodies are usually `{ reason, message? }`. `type`/`detail` were not observed.

**A 404 on `currentriverrace` does not mean the clan is gone.** Between the season roll and the moment the new river
race is created, `GET /clans/{clanTag}/currentriverrace` returns `404 {"reason":"notFound"}` with no `message`, while
`GET /clans/{clanTag}` for the same tag still returns `200`. The client shows "Waiting for Clan War to start..." for
this window. It is a normal, recurring state once a month, not an error and not a deleted clan — treat it as "no active
race yet", hold the last known race, and keep polling.

The window is long and varies season to season. Measured on `#J2RGCRVG` from the race-close stamp
(`riverracelog[0].createdDate`) to the first sighting of the new race:

| season roll | race closed | new race first seen | gap after the 10:00Z season roll |
| ----------- | ----------- | ------------------- | -------------------------------- |
| 2026-07-06  | `093005Z`   | `101542Z`           | ~16 min                          |
| 2026-08-03  | `093005Z`   | `111722Z`           | ~77 min                          |

Anything keyed on "the new season is observable" — season-close events, award finalization, leaderboard rollovers —
therefore fires up to well over an hour AFTER the season itself rolls. Do not treat the delay as a polling fault.

---

## The season rollover, minute by minute

Watched by hand on the S135 -> S136 roll, 2026-09-07, and recorded with `crprobe` at 10-second polls on the S136 -> S137
roll (session `s137-roll`, 2026-10-05, polling from 09:46:30) and the S137 -> S138 roll (session `s138-roll`,
2026-11-02, polling from 09:10:01), all against `#J2RGCRVG`. Nearly every rollover bug comes from assuming this is ONE
instant. It is a sequence, and the API says different things at each stage. A bound is the last poll before and the
first poll after.

| Stage                     | 2026-10-05 (UTC)                           | 2026-11-02 (UTC)                                                                | What the API says                                                                                                                                                                         | Client says                        |
| ------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Race closes               | `09:38:04`                                 | `09:48:51`                                                                      | the closed week's `createdDate` in the war log                                                                                                                                            | "Week N ending... Please stand by" |
| Closed race still served  | not observed (polling began 09:46:30)      | to `09:50:03`, 72 s after the close stamp                                       | `currentriverrace` `200` with the final figures (`fame` 30,300) and the old `clanScore`; the war log's first entry is still the previous week                                             |                                    |
| Stand-by                  | by `09:46:30` to `10:00:31`                | `09:50:03`-`09:50:13` to `10:00:23`                                             | `200`, old `sectionIndex` 3, `periodIndex` 27, `periodType colosseum`, but every `fame`, `periodPoints` and `decksUsed` is `0` and `clanScore` already includes the week's `trophyChange` | season countdown running           |
| Log gains the closed week | by `09:46:30`                              | `09:50:13`-`09:50:23`                                                           | `riverracelog` first entry becomes the closed week, 82-92 s after its own `createdDate` and one poll after the race zeroed                                                                | season countdown running           |
| **Season rolls**          | `10:00:00`                                 | `10:00:00`                                                                      | unchanged: the stand-by payload outlives the roll by 23-41 s across the two recordings                                                                                                    | countdown hits zero                |
| No race exists            | `10:00:31`-`10:00:41` begins               | `10:00:23`-`10:00:33` begins                                                    | **`404 notFound`** (`GET /clans/{tag}` still `200`)                                                                                                                                       | "Waiting for Clan War to start..." |
| New race, matchmaking     | `10:08:51`-`10:09:01`                      | not seen at 10 s                                                                | `200`, and the whole body is `{"periodIndex":0,"sectionIndex":0,"state":"matchmaking"}`: no `clan`, `clans`, `periodType` or `periodLogs`                                                 | not observed                       |
| New race, matched         | `10:10:51`-`10:11:01`                      | `10:08:14`-`10:08:24`                                                           | `state full`, `periodType training`, `sectionIndex 0`, `periodIndex 0`, `fame 0`, no `periodLogs` key                                                                                     | "Training Days Started! Week 1"    |
| Player profiles roll      | not seen (the profile had nothing to roll) | per player: `10:44:25`-`10:44:35`, `12:26:40`-`12:26:50`, `12:44:30`-`12:44:40` | every season field of one profile moves in the same poll, at a different moment for each player; see [players.md](players.md#the-profile-rolls-per-player-not-at-the-season-hour)         |                                    |

The 404 window measured 490-510 seconds in October and 460-480 seconds in November. October's new race spent about two
minutes in `matchmaking`; November's went from the 404 straight to a matched race within one 10-second poll, so
`matchmaking` is not a stage every roll shows for long enough to see. The war log served the closed week, unchanged,
through the stand-by, the 404 and the new race, until both recordings ended (13:46Z and 13:10Z).

**The stand-by payload is not the finished race's figures.** The September hand watch recorded stand-by as "still the
finished race, final fame", but no stand-by payload from that roll was kept. In October the first observation, 8 minutes
after the close, was already zeroed while the section and period were still the old ones. November, polled from 09:10,
measured the zeroing: the live race kept serving the final `fame` (30,300) until `09:50:03` and was zeroed by
`09:50:13`, 72-82 s after the war log's close stamp, with `clanScore` gaining the week's `trophyChange` (+100) in the
same poll. So for a minute or so after the close stamp the race looks like it is still running, and after that it looks
like a race nobody played. Neither is a source for the finished week's figures: read those from the log once the closed
week appears there, or keep the last value seen before the close.

**`createdDate` is not when the log entry becomes readable.** In November the closed week (`createdDate`
`20261102T094851`) first appeared in `riverracelog` between `09:50:13` and `09:50:23`: 82-92 s after its own stamp, and
one poll after the live race zeroed. Polling the log at the close slot does not find the closed week.

Consequences worth designing for:

- **There is no payload that announces the new season.** `seasonId` is absent from the live race, and between the roll
  and the new race there is no race at all. A consumer learns the season changed only when the new race appears with
  `sectionIndex 0` - which is up to well over an hour late.
- **The stand-by window is the dangerous one.** From the race's own close slot to 10:00Z (~11 to ~26 minutes for this
  race; up to ~30 for another, since slots are per race) the API returns a payload that describes the OLD race while the
  calendar has (or is about to) move on. Deriving the season from wall-clock during that window stamps the old race's
  final section with the NEW season id.
- **A profile is not a season clock either.** Player profiles roll one at a time, up to hours after 10:00Z (see
  [players.md](players.md#the-profile-rolls-per-player-not-at-the-season-hour)). A profile read after the roll can still
  describe the old season.
- **`periodLogs` is absent on a fresh race, not `[]`.** No archived race payload (7,139, March-September 2026) carried
  an empty array; 685 had no key. Anything that reads "the most recent closed day" must handle a missing key, not only
  an empty list.
- **`fame` is `0` on a fresh race** even though the previous race ended with a large value. Do not read `fame: 0` as a
  failed capture.
- **The 404 is normal.** It recurs monthly. It is not a deleted clan, not an auth failure (that is `403 invalidIp`), and
  not a reason to alarm or to drop the clan from a roster.
- **A race can exist before it has a clan.** For about two minutes after the 404 ended (2026-10-05) the race answered
  `200` with `state: "matchmaking"` and only `periodIndex` and `sectionIndex`. Code that reads `clan.tag` or `clans[]`
  off any `200` will fail there. Treat a race without `clan` like the 404: no race yet. The November roll skipped past
  this stage between two polls; design for it anyway.
- **The gap length is not stable.** ~16 min (July), ~77 min (August), ~9 min (September), 8m51s-9m01s to the new race
  and 10m51s-11m01s to a matched one (October, measured), 8m14s-8m24s to a matched one (November, measured) after the
  season roll. Do not encode a timeout that assumes the short case.

## Agent Notes

- **Classic war endpoints are dead:** `currentwar` is permanently removed; `warlog` is disabled. Only river race
  endpoints are functional.
- Pagination: use `paging.cursors` from response to get `after`/`before` values. Empty `cursors: {}` means no more
  pages, except on the location ranking boards, which return `{}` at their 1,000-place cap (see
  [locations.md](locations.md)).
- `clanChestStatus`, `clanChestLevel`, `clanChestMaxLevel` are legacy fields — clan chests no longer exist in-game
- The full clan response (`/clans/{tag}`) includes `memberList` with all members; the `/members` endpoint offers the
  same data with pagination
- `badgeUrls` is **not** present in responses — only `badgeId` (integer). Badge images must be resolved via the badge
  ID.
- **Clan search:** `name` is not required — you can filter by `locationId`, `minScore`, `minMembers`, `maxMembers`
  alone. Search is case-insensitive.
- **River race structure:** A season is mostly 4 weeks but sometimes 5 weeks (Supercell adjusts to align with Pass
  Royale seasons). Each section has multiple periods (days). The final section is always colosseum week with higher
  trophy stakes (up to +100 / -100, graded by rank, vs ±20). Do not hardcode which `sectionIndex` is colosseum — use
  `trophyChange` from the log or `periodType` from `currentriverrace` to identify it.
- **`periodType` lifecycle:** In ~1,400 live captures over March–April 2026 only three values were observed: `training`
  on practice days, `warDay` on regular-week battle days, and `colosseum` on final-week battle days. Variants like
  `trainingDay` / `battleDay` appear in some community fixtures but were not seen on the wire — treat them as defensive
  aliases, not documented values. The `colosseum` value only appears once battle days begin; practice days of colosseum
  week still report `training`, so a "this is colosseum week" determination cannot be made from `periodType` alone
  during practice days.
- **Practice war battles are indistinguishable in the battlelog.** A member's river-race battles past the four scoring
  decks of a war day, and any river-race battle on a training day, come back with the same `type` (`riverRacePvP` /
  `riverRaceDuel`), `gameMode` (`CW_Battle_1v1` 72000268 / `CW_Duel_1v1` 72000267), `deckSelection` and `leagueNumber`
  as the scoring ones, no `trophyChange` on either, and no flag (checked on 2026-09-17 against a member's log holding
  eleven war battles across four days; a recorder saw 388 river-race-typed battles on the three training days of one
  week and one member with 12 recorded war battles on one war day). The only count of SCORING battles the API gives is
  `currentriverrace.clan.participants[].decksUsedToday` (max 4, reset daily) and the week's `decksUsed`; a battlelog
  count for a day is therefore a ceiling on scoring battles, and `decksUsedToday` the floor of what was actually played.
- **`decksUsedToday` counts on training days too.** During `periodType=training` it counts the member's practice
  river-race decks for the day (capped at 4, reset at the day roll) while `decksUsed` and `fame` stay 0: on 2026-09-24
  (training, periodIndex 16) seven participants of one clan read `decksUsedToday` 1 to 4 with `decksUsed` 0 and
  `fame` 0. So `decksUsedToday` is scoring decks only on battle days; on a training day it is practice, and nothing from
  it reaches the week's totals.
- **Colosseum-week behavior:** The colosseum week has no boat battles and no boat defenses — only Colosseum duels and
  1v1s. Participant fields like `boatAttacks` and `numOfDefensesRemaining` will not advance, and battlelog `boatBattle`
  entries do not occur during colosseum week. Avoid surfacing boat-defense or repair-point copy when
  `periodType=colosseum`. In the five-week seasons observed, Colosseum battle days were not added to `periodLogs` at all
  (see [models/river-race.md](models/river-race.md)).
- **River race default limit:** `/riverracelog` returns 10 entries by default, and at the default it has not offered a
  next page: 97 reads across 40 clans (March-September 2026) all came back with `paging: { cursors: {} }` (6 of them
  `items: []`), while `limit=1` does return `after` (2026-09-07). Ten is the whole log the endpoint serves: on
  2026-09-25 `limit=20` on a clan with six months of river races returned the same ten weeks (Season 134 section 1
  through Season 136 section 1) with empty `cursors`. Older weeks exist only where a caller recorded them.
- **`finishTime` is not a clock, and one clan's close is not the game's.** The rank-1 `finishTime` in a `/riverracelog`
  entry is the war-day close at which that race's boat reached the line (see "`finishTime` is a war-day close" below),
  not the moment the week closed and not a mid-day crossing. Its time of day is the race's own close slot: per race,
  drawn at the season roll (and able to drift within a season, as Season 137 did), and so far always in the
  `09:30Z`-`10:00Z` band (see "The race-close time is per race" above). That is why one clan's rank-1 `finishTime` held
  09:56:03-09:56:05 across four weeks of Season 130 and sat at 09:37:03 after the Season 131 roll: that race's slot
  moved, not a global close. The REST API exposes no `nextWarStart` / `timeUntilTransition` countdown. To learn a race's
  slot, read that clan's own `riverracelog[].createdDate` (the week close, present on Colosseum weeks too), not
  `finishTime`, whose date is the finishing war day and which is the sentinel on every Colosseum week and every
  non-rank-1 entry. Never read one clan's `finishTime` or close as the transition time for other clans; the 10:00Z
  season hour is the only global instant.
- **Non-rank-1 clans carry a sentinel `finishTime`:** in a NORMAL war week only the rank-1 standings entry shows a real
  `finishTime`; the other four clans in the race show `19691231T235959.000Z` (epoch zero) because they didn't hit a
  completion condition. Don't treat the sentinel as a real time.
- **`finishTime` is a war-day close, and fame is capped at the line in the log but not in the live race.** Probed
  2026-09-21 on `#J2RGCRVG`: every finished week's `finishTime` in `/riverracelog` sits exactly one day before that
  entry's `createdDate` (S136 sec1: finish `20260920T093805`, created `20260921T093805`; S136 sec0: `20260913T093804` /
  `20260914T093805`) - the close of war day 3, in the race's own close slot, with war day 4 still to run. In
  `currentriverrace.periodLogs` the finishing day's `progressEndOfDay` reads exactly `10000` and the NEXT day's
  `progressStartOfDay` reads the boat's real progress past the line (`10134`; `10146` the week after), with
  `pointsEarned: 0` and `endOfDayRank: -1` on that last day. The log's `standings[].clan.fame` is capped at `10000` for
  every finished week back to S134, while the live `clans[].fame` reports the overshoot. So: progress is banked at day
  close and the finish is decided then (never mid-day); "reached 10,000" is `fame >= 10000`, never `=== 10000` (a record
  that merges live and log values holds both); and decks played on the days after the finish earn nothing - the
  participants' own `fame` (points) stops moving while `decksUsed` keeps counting.
- **In a Colosseum week EVERY clan carries the sentinel, rank 1 included.** Colosseum has no finish line — it scores war
  points across all four battle days with no completion condition to hit — so no entry in that week's standings has a
  real `finishTime`. Code that reads the rank-1 `finishTime` as a close time gets epoch zero on exactly the week that
  ends a season; read the slot from `createdDate` instead. Clean across 10 consecutive weeks of `#J2RGCRVG`
  (`riverracelog`, 2026-09-07) - every Colosseum week all-sentinel, every normal week not:

  | week      | Colosseum (`trophyChange` 100) | rank-1 `finishTime`    | all five sentinel |
  | --------- | ------------------------------ | ---------------------- | ----------------- |
  | S135 sec4 | yes                            | sentinel               | yes               |
  | S135 sec3 | no                             | `20260830T093404.000Z` | no                |
  | S135 sec2 | no                             | `20260823T093404.000Z` | no                |
  | S135 sec1 | no                             | `20260816T093404.000Z` | no                |
  | S135 sec0 | no                             | `20260809T093404.000Z` | no                |
  | S134 sec3 | yes                            | sentinel               | yes               |
  | S134 sec2 | no                             | `20260726T093003.000Z` | no                |
  | S133 sec4 | yes                            | sentinel               | yes               |

  A `trophyChange` magnitude of 100 on the standings entries is a reliable Colosseum marker and predicts the
  all-sentinel case.

- **Member roles observed:** `member`, `elder`, `coLeader`, `leader`
- **Participant counts:** River race participants can exceed the current member count (includes players who left the
  clan during the race)
