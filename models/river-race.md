# River Race Models

River race field shapes verified against live API responses (March-May 2026).

## CurrentRiverRace

Used by `GET /clans/{clanTag}/currentriverrace`.

Verified fields:

- `state`
- `sectionIndex`
- `periodIndex` — season-monotonic: `periodIndex // 7 === sectionIndex`; `periodIndex % 7` gives the day (0-2 training,
  3-6 war days)
- `periodType`
- `clan`
- `clans`
- `periodLogs?`

Observed `state`:

- `full` — every one of 8,447 archived race payloads (2026-03-07 to 2026-10-05).
- `matchmaking` — a newly created race before its bracket is drawn. Recorded for about two minutes after the season
  roll's 404 ended (2026-10-05, `10:08:51`-`10:09:01` to `10:10:51`-`10:11:01`Z). The whole body was
  `{"periodIndex":0,"sectionIndex":0,"state":"matchmaking"}`: no `clan`, `clans`, `periodType` or `periodLogs`. Check
  for `clan` before reading it; a race without one is "no race yet", like the 404 before it. The next roll did not show
  it: on 2026-11-02 the race went from the 404 straight to `full` / `training` between two 10-second polls
  (`10:08:14`-`10:08:24`Z), so `matchmaking` can be shorter than a poll or skipped. Whether a mid-season week roll
  passes through `matchmaking` is not yet observed.

Observed `periodType` values:

- `training`
- `warDay`
- `colosseum`

`state` does not change per war day. Use `periodType` for the daily phase.

## RiverRaceClan

```json
{
  "tag": "#J2RGCRVG",
  "name": "Sample Clan",
  "badgeId": 16000146,
  "fame": 0,
  "repairPoints": 0,
  "participants": [],
  "periodPoints": 0,
  "clanScore": 160
}
```

Verified fields:

- `tag`
- `name`
- `badgeId`
- `fame`
- `repairPoints`
- `participants`
- `periodPoints`
- `clanScore`
- `finishTime?`

In the live race `finishTime` is present only on a clan that has finished. Every other clan omits the key: no sentinel,
no null. Across 7,139 live payloads (March-September 2026) it appeared on at most one of the five `clans[]` entries. The
log is the opposite: every standings entry carries it, with the epoch-zero sentinel `19691231T235959.000Z` for clans
that did not finish. So "has the key" is the live finished test, and "is not the sentinel" is the log's.

**`clanScore` on a race payload is WAR TROPHIES, not the clan score.** A clan object carries BOTH keys - observed live
2026-09-23 on `#J2RGCRVG`: `clanScore` 129512 and `clanWarTrophies` 1200 - and the race reports the war-trophy figure
under the `clanScore` name. So the number here is about a hundredth of the score the same clan's profile shows, and
joining a race standing to a clan profile or to a clan-score time series on this key is wrong by two orders of
magnitude. It is the same overload the war LEADERBOARD carries (see [locations.md](../locations.md)), which makes the
race payload the second place the key does not mean what it says.

Confirmed a second way, without a profile read: a recorded clan's per-week figure moves by exactly that week's
`trophyChange` - 980, 1000, 1020, 1040, 1060, then 1160 across six consecutive weeks (+20 per regular week, +100 for the
Colosseum). A clan score does not move in trophy steps.

### `participants` is seeded from members seen since the race began

**`participants.length` is not a member count.** Observed 2026-09-09 on a single clan, comparing `/clans/{tag}` against
`/clans/{tag}/currentriverrace` in the same minute: `memberList` held 49 members while `clan.participants` held 44. The
same 44 appeared under both `clan.participants` and the clan's own entry in `clans[]`, so it is not a difference between
the two copies, and none of the five had left the clan.

**The five omitted members were exactly the five whose `memberList.lastSeen` predated the start of the race.** The race
began at the section's first period boundary (2026-09-07T10:00Z); the omitted members were last seen 2026-08-29, 08-31,
09-02, 09-03 and 09-05. Every one of the 44 included members had a `lastSeen` after the race start.

Two cases that look like counter-examples and are not:

- A member who **joined after the race started** was present (joined 2026-09-09, `lastSeen` 2026-09-09). Joining late
  does not exclude you.
- A member who **had not battled since before the race started** was present (`lastSeen` 2026-09-07T20:07Z, no war
  battle since 09-03). The predicate is `lastSeen`, i.e. presence, **not** battling and not war participation. Every
  participant in that payload had `decksUsed: 0` and `fame: 0`.

Caveat on precision: no member in this sample had a `lastSeen` between 2026-09-07T00:00Z and the 10:00Z race start, so
this observation cannot distinguish "since the race start instant" from "since the race start date". It also comes from
one clan in one training period, and whether a member who becomes active mid-race is added to `participants` later was
not observed.

**Consequence for callers:** reconcile `participants` against `memberList` explicitly if you need "who in the clan is
eligible to score this week". Treating `participants` as the roster silently loses members, and it loses precisely the
dormant ones a clan-management tool most wants to notice. A shortfall here is upstream behaviour, not a gap in your own
recording.

## Scoring: fame vs period points (and boat defenses)

A River Race exposes two distinct scores. They are **not interchangeable**, and comparing one clan's period points
against another clan's fame is a category error.

- **`periodPoints`** (on `clan`) — the clan's score for the **current period (the day)**. It **resets to `0` at each
  daily reset**. On a Battle Day this is the number that climbs as members complete their attacks. (Observed: a clan
  sitting at ~11,000 `periodPoints` late on a Battle Day showed `0` for every clan at the next day's start.)
- **`fame`** (on `clan`) — the clan's **cumulative score for the whole race/week**: the boat's position along the river
  and the value that **decides the winner**. It is `0` during the first Battle Day (nothing has been banked yet) and
  accumulates as each day closes. This is why a live `currentriverrace` payload can show `fame: 0` mid-race on day 1
  while `periodPoints` is large — the day's points have not yet been converted to fame.

**Daily → cumulative conversion (`periodLogs` / `PeriodLogEntry`).** At each day's close the result is recorded per
clan:

- `pointsEarned` — the points the clan earned that period.
- `progressStartOfDay` / `progressEndOfDay` — the clan's cumulative race progress (fame / boat position) before and
  after the day; `progressEarned` is the gain.
- `endOfDayRank` — the clan's placement at day end (0-indexed).

`periodLogs` spans the WHOLE SEASON so far, not just the current week: a section-4 payload carries every battle day back
to the season start. Anything aggregating it must scope to the current section (`periodIndex // 7 == sectionIndex`) or
it silently inflates per-week totals for every week after the first. It is absent (no key, never `[]`) on a freshly
created race, until the first war day closes.

**A Colosseum battle day is not logged.** In archived payloads March-October 2026, the section-4 Colosseum weeks that
closed five-week Seasons 130 and 135 never added indices 31-34 to `periodLogs[].periodIndex`. Four-week Season 136
confirmed the same behavior: none of 223 Colosseum payloads from 11 recorded clans on October 2-3 added indices 24 or 25
after those days closed, even as the live race advanced through period index 26. The stand-by payload after the race
closed (2026-10-05, 09:46-10:00Z) still logged only 3-6, 10-13 and 17-20, so none of the four Colosseum days was ever
logged. Season 137's Colosseum did the same: every race payload from 09:10Z to the 404 on 2026-11-02, before and after
the close, logged only 3-6, 10-13 and 17-20. During a Colosseum week the newest entry remains the previous regular
week's last war day; read the Colosseum score from the live `clans[].fame` instead.

Every entry's `items[]` names the CURRENT race's clans, including the entries for earlier sections when those clans were
in other brackets (observed 2026-08-31 and 2026-09-17: a section-1 war-day-1 payload carried entries for periods 3-6 and
all four listed the same five clans as `clans[]`). So an earlier section's entry is each current rival's own result on
that day, in whatever bracket it raced then, not the current bracket's history; a recorder keying rows by bracket must
scope to the current section for that reason too, not only to avoid double counting.

**Boat defenses.** Each clan's boat has defenses; `numOfDefensesRemaining` tracks how many are still standing, and
`progressEarnedFromDefenses` is the portion of that day's `progressEarned` contributed by surviving defenses (as opposed
to offensive attacks). Defensive contribution is part of the clan's daily progress, so a clan can gain fame at day close
from defenses even beyond its members' attack points. `numOfDefensesRemaining` appears only in CLOSED-day `periodLogs`,
so there is no live count of defenses standing during a practice day.

**The day-row identity, and the one row where it breaks.** On a closed-day entry
`progressEndOfDay == progressStartOfDay + progressEarned + progressEarnedFromDefenses` (so `progressEarned` is the
attack share and the defenses figure sits beside it, not inside it): checked on every clan-day of two full weeks
(2026-09-22, 19 of 20 rows) and on a fixture week. The one row where it does not hold is a clan's finishing day, where
`progressEndOfDay` is clamped to exactly `10000` (6811 + 3000 + 323 = 10134 served as 10000) while the next day's
`progressStartOfDay` carries the sum. A consumer walking `progressEndOfDay` sees the overshoot arrive on the day after
the finish, a day with `pointsEarned: 0`; recompute the finishing day from its own parts instead. Rival rows that never
reach the line are never clamped.

**`boatAttacks` are inside `decksUsed`.** A boat battle spends one of the member's four daily war decks: a participant
with `decksUsed: 4, boatAttacks: 4` had exactly four `boatBattle` entries and no PvP in the battlelog for that day
(2026-09-22), and one with `decksUsed: 12, boatAttacks: 8` had 8 `boatBattle` + 2 `riverRacePvP` + 1 two-round
`riverRaceDuel` = 12 decks. A boat deck also scores on a different scale (roughly half of a 1v1 deck in the same week:
350 for four boat decks beside 700-800 for four PvP decks), so a per-deck rate over `fame / decksUsed` is not comparable
between participants with and without boat attacks.

**Finish line / Colosseum.** A standard River Race week runs until a clan reaches the end of the river (a
cumulative-fame threshold — commonly 10,000 in a normal week). **Colosseum** (the season's final section,
`periodType: "colosseum"`) is a multi-day period-point contest rather than a weekly fame race, and uses larger trophy
stakes graded by rank, commonly `+100 / +50 / -25 / -50 / -100` (vs ±20 for regular weeks — see `RiverRaceStanding` and
the `trophyChange` notes in [clans.md](../clans.md)). It has **no finish line**, which is why no clan in a Colosseum
week carries a real `finishTime`. Note the labelling trap: the API keeps reporting the Colosseum score in `clan.fame`
(values well past the normal 10,000 finish line) while `periodPoints` stays `0` — the game calls it points.

`trophyChange` appears in `/riverracelog` standings, not in the live `currentriverrace` payload.

## RiverRaceParticipant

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

Verified fields:

- `tag`
- `name`
- `fame`
- `repairPoints`
- `boatAttacks`
- `decksUsed`
- `decksUsedToday`

Participant counts can exceed current clan member count because players who leave during the race can remain in the race
data.

## PeriodLog

```json
{
  "periodIndex": 3,
  "items": []
}
```

Fields:

- `periodIndex`
- `items`

## PeriodLogEntry

Verified fields:

- `clan`
- `pointsEarned`
- `progressStartOfDay`
- `progressEndOfDay`
- `endOfDayRank`
- `progressEarned`
- `numOfDefensesRemaining`
- `progressEarnedFromDefenses`

`endOfDayRank` is 0-indexed: `0` means 1st place, up to `4` for 5th place. `-1` is a sentinel for not yet ranked or day
not finished.

## RiverRaceLogEntry

Used by `GET /clans/{clanTag}/riverracelog`.

```json
{
  "seasonId": 130,
  "sectionIndex": 0,
  "createdDate": "20260309T095606.000Z",
  "standings": []
}
```

Verified fields:

- `seasonId`
- `sectionIndex`
- `createdDate`
- `standings`

`seasonId` is a sequential integer, not the `YYYY-MM` format used for league seasons.

## RiverRaceStanding

Verified fields:

- `rank`
- `trophyChange`
- `clan`

The embedded `clan` object uses the `RiverRaceClan` shape and includes `finishTime` in log entries.

Season and section notes:

- A live race lists 5 clans: `clans[]` held exactly 5 in all 7,139 archived payloads (March-September 2026). The log
  usually does, but not always: 821 archived log entries held 4,101 standings rather than 4,105, so at least one week
  was logged with fewer than five. Do not index `standings[4]` without a length check.
- Most seasons are 4 weeks, but some are 5 weeks.
- Colosseum is always the final section, but do not infer it from `sectionIndex` alone.
- Use `trophyChange` from the log or `periodType` from current river race to identify colosseum context.
- Regular weeks use ±20 trophy changes; colosseum is graded by rank, up to `+100` for first and as low as `-100` for
  last, and not symmetric (see [clans.md](../clans.md)).
