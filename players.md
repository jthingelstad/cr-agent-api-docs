# Clash Royale API – Players Endpoints

Base URL: `https://api.clashroyale.com/v1` Auth: Bearer token in `Authorization` header Tag encoding: `#2ABC` →
`%232ABC` in path

Gameplay context: use [game-modes.md](game-modes.md) and [wiki-api-crosswalk.md](wiki-api-crosswalk.md) when
interpreting Trophy Road, Ranked / Path of Legend, side-mode progress, battle-log modes, and player-profile fields.

---

## Endpoints

### GET /players/{playerTag}

Get full player profile.

**Path:** `playerTag` (required) — URL-encoded player tag

**Returns:** `Player` object with fields:

| Field                             | Type          | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tag`                             | string        | e.g. `#PLAYER1`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `name`                            | string        | As typed, including any colour markup. See [Names can carry colour markup](#names-can-carry-colour-markup).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `expLevel`                        | integer       | **Deprecated.** The game retired Experience Level / King's Journey in the 2026 "New Collection Levels and Mastery Changes" update, and this field no longer tracks progression — clan-roster responses report `expLevel: 0` for every member, and a high-trophy profile can report a low value here. Do NOT derive King Tower as `min(expLevel, 16)`: King Tower Level (still capped at 16) is now earned by upgrading a required count of cards to required levels and must be computed from the card collection. Read current progression from the `CollectionLevel` badge instead — see [models/players.md](models/players.md#badges). |
| `expPoints`                       | integer       | **Deprecated.** Legacy XP within the current level; the 2026 update removed XP from the game                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `kingTowerLevel`                  | integer       | Current King Tower Level (still capped at 16). First observed 2026-09-02; retained profile payloads reported 12-16 through 2026-09-03. Where an independent card-upgrade calculation was available it matched this field on every sampled current profile, so it is trustworthy — but it appeared only recently, so treat its ABSENCE on older payloads as normal rather than as an error.                                                                                                                                                                                                                                                |
| `totalExpPoints`                  | integer       | **Deprecated.** Legacy lifetime XP; the 2026 update removed XP from the game                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `starPoints`                      | integer       | Star points for card cosmetics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `collectionLevel`                 | integer       | Current Collection Level. The field first appears on 2026-07-31; absent on every earlier archived profile (present on 40,463 of 57,185 archived profile payloads, March-September 2026). It was at first a zero-valued stub, but on 2026-09-13 a sampled current profile returned `2036`, exactly matching its `CollectionLevel` badge's `progress`. Use this field for current profiles; retain the badge as a cross-check, and treat historical zero or absent values as legacy payload shape rather than a real level. See [models/players.md](models/players.md#badges).                                                              |
| `trophies`                        | integer       | Current trophy count                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `bestTrophies`                    | integer       | All-time best trophies                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `arena`                           | Arena         | `{ id, name, rawName }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `role`                            | string        | Clan role: `member`, `elder`, `coLeader`, `leader`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `wins`                            | integer       | Total wins                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `losses`                          | integer       | Total losses                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `battleCount`                     | integer       | Total battles played                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `threeCrownWins`                  | integer       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `donations`                       | integer       | Current-season donations                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `donationsReceived`               | integer       | Current-season donations received                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `totalDonations`                  | integer       | Lifetime donations                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `challengeCardsWon`               | integer       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `challengeMaxWins`                | integer       | Best challenge run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tournamentCardsWon`              | integer       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `tournamentBattleCount`           | integer       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `warDayWins`                      | integer       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `clanCardsCollected`              | integer       |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `currentWinLoseStreak`            | integer       | Optional — signed streak counter (positive = consecutive wins, negative = consecutive losses, 0 = last battle was a draw or the streak just reset). First present 2026-04-29 (absent on every earlier archived profile); absent on 9.0% of profile payloads, March-September 2026.                                                                                                                                                                                                                                                                                                                                                        |
| `clan`                            | PlayerClan    | `{ tag, name, badgeId }` — **absent** if not in a clan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `leagueStatistics`                | object        | See below — **absent** for some players (not all players have this)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `currentDeck`                     | array         | Up to 8 cards — each is a PlayerItemLevel (see below). 7-card decks are common (8.4% of one clan's profile payloads, July-September 2026) and `[]` occurs (194 of 57,185 archived payloads, March-September 2026); do not assume length 8.                                                                                                                                                                                                                                                                                                                                                                                                |
| `currentDeckSupportCards`         | array         | The one Tower Troop in the current deck; `[]` on about 1% of payloads (620 of 57,185 archived, March-September 2026)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `cards`                           | array         | Full card collection with levels                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `supportCards`                    | array         | Tower Troops collection with levels                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `currentFavouriteCard`            | Item          | Full card object for favourite card. NOT reliably player-settable in-game — unusable as a liveness/ownership challenge (tried 2026-09-03; players could not change it on demand)                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `badges`                          | array         | See below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `achievements`                    | array         | See below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `currentPathOfLegendSeasonResult` | object\|null  | `{ leagueNumber, trophies, rank }` — null if no PoL history; `rank` can also be null within the object                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `lastPathOfLegendSeasonResult`    | object\|null  | Same shape — null if no PoL history                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `bestPathOfLegendSeasonResult`    | object\|null  | Same shape — null if no PoL history                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `legacyTrophyRoadHighScore`       | integer\|null | Pre-rework trophy high — null for players without pre-rework history                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `progress`                        | object        | Merge Tactics / side-mode progress — see below                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

**leagueStatistics shape:**

```json
{
  "currentSeason": { "trophies": 12530, "bestTrophies": 6650 },
  "previousSeason": {
    "id": "2026-02",
    "rank": 3288,
    "trophies": 7163,
    "bestTrophies": 7250
  },
  "bestSeason": { "id": "2021-02", "rank": 926, "trophies": 7506 }
}
```

- `currentSeason` has no `id` or `rank`
- `currentSeason.bestTrophies` is optional — absent early in a season until the player exceeds their current trophies.
  `currentSeason.trophies` is always present when `leagueStatistics` exists. In April 2026 sampling, 7 of 17 players
  with `leagueStatistics` lacked `currentSeason.bestTrophies`.
- `previousSeason` and `bestSeason` include `id` (YYYY-MM format) and optional `rank`
- `previousSeason.bestTrophies` is also optional (observed absent on some early-previous-season carryovers)

**badge shape (progress badge):**

```json
{
  "name": "Classic12Wins",
  "level": 1,
  "maxLevel": 8,
  "progress": 2,
  "target": 10,
  "iconUrls": { "large": "..." }
}
```

**badge shape (one-time badge):**

```json
{ "name": "BeatingDeathBadge", "progress": 1, "iconUrls": { "large": "..." } }
```

One-time badges **omit** `level`, `maxLevel`, and `target` entirely (they are not present as `null`). Only `name`,
`progress`, and `iconUrls` are guaranteed. Example names observed April 2026: `CrazyArenaBadge1/2/3`, `EasterEgg`,
`2025YearBadge`, `BeatingDeathBadge`, `CrlSpectator2024`, `CrlSpectator2022`.

A tiered badge at its top tier also omits `target` while keeping `level` and `maxLevel` (8.5% of archived tiered badge
entries, March-September 2026). So `target` absence does not identify a one-time badge; `level` absence does.

**achievement shape:**

```json
{
  "name": "Team Player",
  "stars": 3,
  "value": 1717,
  "target": 1,
  "info": "Join a Clan",
  "completionInfo": null
}
```

**Player card (in `cards` / `currentDeck`) vs catalog card:** Player cards include additional fields beyond the catalog:

- `level` (integer) — current card level
- `starLevel` (integer, optional) — cosmetic star level
- `evolutionLevel` (integer, optional) — **semantics depend on which array** (see below)
- `count` (integer) — copies currently held in stash (0 for maxed / currently equipped cards; volatile, consumed by
  upgrades)

**`maxEvolutionLevel` — card capability (static):**

- `maxEvolutionLevel=1` → card supports Evo mode only
- `maxEvolutionLevel=2` → card supports Hero mode only
- `maxEvolutionLevel=3` → card supports both Evo and Hero modes
- Absent / not set → card has no alternate mode

**`evolutionLevel` semantics — depends on the array it appears in:**

This field is **context-sensitive** across the three places it can appear:

| Appears in                                       | Meaning                                                                                                                                                                                             | Use case                                            |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `cards[]` (full collection)                      | **Ownership** — the player has this mode unlocked                                                                                                                                                   | "Does X own Evo Archers?"                           |
| `currentDeck[]` (active 8-card deck)             | **Deployment** — this card is currently slotted to play as the indicated mode                                                                                                                       | "What mode is X running Archers as right now?"      |
| Battle log `team[*].cards` / `opponent[*].cards` | **Played-as in that battle** — this card was actually played as the indicated mode in this match. Exception: a boat-defense list (`type=boatBattle`, 12 cards) is ownership-style and can carry `3` | "Did X play Evo Archers in this particular battle?" |

Evidence for deployment semantics in `currentDeck` and battle-log arrays (verified against 15,442 live battles, April
2026):

- `evolutionLevel` appears on only 2-3 slots per battle on average, never all 8 — matches Clash Royale's limited
  evo/hero slot count, not an ownership pattern
- A player can have dozens of evos unlocked in their `cards[]` but only see `evolutionLevel` populated on the 2-3 deck
  slots that are actually evo/hero slots
- `evolutionLevel=1` appears in slots 1-2 (evo slot positions), `evolutionLevel=2` appears in slots 2-4 (hero slot
  positions) — consistent with slot-mechanics behavior
- `evolutionLevel=3` is **never** observed on a played deck (a slot plays as either evo OR hero, never both at once).
  The one battle-log array where it does appear is the **boat-defense card list**: in `type=boatBattle` entries the
  defending side's `cards[]` holds 12 cards (the placed defenses, not a played deck) and its `evolutionLevel` carries
  the ownership-style bit field, including `3`. Observed 2026-09-15 across 454,654 recorded participants: 852
  boat-defense card entries with `3` on exactly four cards (Knight, Musketeer, Valkyrie, Wizard - the cards with both
  forms), zero on any 8-card played deck. Treat a 12-card `cards[]` as a defense list, not deck identity.

**Value mapping (all three contexts):**

The value is a **bit field**, not an ordinal and not a progress counter: bit 1 = Evo, bit 2 = Hero, so `3` is `1 | 2`.
Never read `evolutionLevel=2` against `maxEvolutionLevel=3` as "two-thirds of the way to an evolution" — it means the
Hero form is unlocked and the Evolution form is not. The catalog corroborates the bit assignment exactly: on 2026-09-09,
all 123 standard cards matched (`maxEvolutionLevel & 1` ⇔ `iconUrls.evolutionMedium` present, `& 2` ⇔
`iconUrls.heroMedium` present, no exceptions).

- `evolutionLevel=1` → Evo
- `evolutionLevel=2` → Hero
- `evolutionLevel=3` → Evo + Hero (observed only in `cards[]`, never in deck/battle arrays)
- Missing `evolutionLevel` →
  - in `cards[]`: no alternate mode unlocked
  - in `currentDeck[]` / battle-log cards: card is not currently configured/played as evo or hero (either the player
    lacks the unlock, or the card sits in a non-evo/non-hero slot)

**Implementation guidance:**

- The game's current Evo, Hero and Wild slot rules, including Champion eligibility and Trophy Road unlocks, are in
  [Special Deck Slots](models/players.md#special-deck-slots). They do not establish an API-order guarantee.

- For ownership questions (upgrade advice, "do they have Evo X unlocked"), read from
  `player_profile_snapshots.cards_json`
- For deployment questions ("what's their signature card as Evo", "are they wasting an Evo unlock by putting it in a
  non-evo slot"), read from `currentDeck` or battle-log `deck_json` — both carry played-as state
- Player-facing output should prefer `Evo`, `Hero`, and `Evo + Hero` over raw `evolutionLevel` integers

**progress shape:**

```json
{
  "": {
    "arena": {
      "id": 168000059,
      "name": "Diamond",
      "rawName": "AutoChessArena10_2025_Oct"
    },
    "trophies": 4257,
    "bestTrophies": 4337
  },
  "AutoChess_2026_Season_8": { "arena": { ... }, "trophies": 3460, "bestTrophies": 3593 },
  "TripleDraftTrail": { "arena": { ... }, "trophies": 1820, "bestTrophies": 2110 }
}
```

Keys are opaque mode-season identifiers. The empty string key `""` is Merge Tactics' October 2025 season (see below).
Clients should not hardcode specific key names beyond treating them as labels — May 2026 sampling shows
`AutoChess_2026_Season_8` (~90% of profiles), `TripleDraftTrail` (~17%), and `AutoChess_2026_Mar` (~15%) alongside the
near-universal `""` bucket; new mode/season keys appear over time.

Observed 2026-09-17: the keys embed the season in the game's own namespace per mode. `seasonal-trophy-road-202609` and
`2v2League_202609` carry the `YYYYMM` league-season month (also in the arena `rawName`: `SeasonalArenas_202609_Arena1`,
`2v2League_202609Arena1`); `AutoChess_2026_Season_11` carries Merge Tactics' own counter, which is not monthly. See
[locations.md](locations.md#season-namespaces-what-is-canonical-and-what-is-derived).

A bucket's `arena.rawName` always belongs to the bucket's own mode and season (`AutoChess_2026_Season_11` →
`AutoChessArena<N>_2026_Season_11`, `TripleDraftTrail` → `TripleDraftArena<N>`), across 206,926 archived buckets,
March-September 2026. The `""` bucket always carries `AutoChessArena<N>_2025_Oct`: it is Merge Tactics' October 2025
season under an empty key, present on all but 6 of 57,185 profile payloads. Event-league buckets (`CrazyArena`,
`TripleDraftTrail`, `SuddenDeathTrail`, `AnarchyLeague`) were each seen for three weeks or less; the map is not a
permanent history.

Observed 2026-09-17 on three profiles (Trophy Road trophies 14,000, 817 and 724; none had entered a seasonal arena): the
`seasonal-trophy-road-202609` bucket read `trophies: 14000`, `bestTrophies: 0` and `arena.name: "Seasonal Arena I"` on
all three, so its `trophies` is not the player's Trophy Road count and is not a season best; treat it as the seasonal
road's own scale (Trophy Road ends at 14,000, where the seasonal arenas begin) until a profile that has climbed it is
observed. The `""` bucket on the same three profiles carried `rawName: "AutoChessArena1_2025_Oct"`, the Merge Tactics
pre-season arena, with zero trophies: a legacy Merge Tactics bucket, not a mirror of any live mode.

A profile that HAS climbed the seasonal road was observed on 2026-11-02: its `seasonal-trophy-road-202610` bucket read
`trophies: 14122`, `bestTrophies: 14210` while its Trophy Road `trophies` stayed 14,000. So the bucket's scale starts
where Trophy Road ends: 14,000 means "at the seasonal road's floor", and anything above it is seasonal-road progress.

#### The profile rolls per player, not at the season hour

Recorded 2026-11-02 across the S137 -> S138 roll (`crprobe` session `s138-roll`, three profiles polled every 10 s from
09:10Z to 13:10Z): **no profile changed at 10:00:00Z.** Each rolled at its own moment, 44 minutes to 2 h 45 min after
the season:

| profile                                                                          | rolled (UTC)          | what it showed                                   |
| -------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------ |
| `#20JJJ2CCRU` (every Path of Legend result league 1 at 0, no `leagueStatistics`) | `10:44:25`-`10:44:35` | the old month's `progress` bucket dropped        |
| a second player (carries `leagueStatistics`)                                     | `12:26:40`-`12:26:50` | the bucket dropped and `previousSeason` restored |
| a third player (played Ranked that season)                                       | `12:44:30`-`12:44:40` | the bucket dropped and Path of Legend rotated    |

The second and third players are not named here because this repository is public; the recording that holds them is the
local `s138-roll` capture. Every season field of a profile moved in the same poll:

- the old month's `progress` bucket (`seasonal-trophy-road-202610`) was dropped. The new month's bucket
  (`seasonal-trophy-road-202611`) was already present on all three profiles at 09:10Z, before the roll.
- on the profile that played Ranked that season, the Path of Legend results rotated: `currentPathOfLegendSeasonResult`
  `leagueNumber` 5 -> 1, `lastPathOfLegendSeasonResult` 1 -> 5, and `bestPathOfLegendSeasonResult` 3 -> 5. **The best
  result is not updated live during a season**: the profile showed a current league 5 above a best of 3 until its roll.
- on the profile carrying `leagueStatistics`, `previousSeason` came back as `id: "2026-10"`, with the same `trophies`
  and `bestTrophies` (5,005) it had carried as `id: "2026-09"` in a read at about 03:10Z. It was absent from 09:10Z, the
  start of the recording, until that profile rolled: `previousSeason` disappears some time before the season hour and
  returns only when the profile rolls. Its figures did not change, so a `previousSeason.id` is not evidence that the
  player played that season.

Each roll fell within minutes of that player's first visible activity of the morning (a donation): one in the same poll,
one about 2 minutes after it, one about 4 minutes before it. That is consistent with a profile rolling when the account
is next loaded, but it is not proven. Consequences: a profile read after 10:00Z can still describe the closed season,
for hours; do not read `lastPathOfLegendSeasonResult` or `previousSeason` as last season's result until that profile has
rolled (the old month's `progress` bucket is gone); and a player who is not active may not roll for a long time.

---

### Names can carry colour markup

Observed 2026-11-06 across the player names and clan names recorded from these responses: the API returns a name as the
player typed it, including markup. Forms seen: `<c2>Name`, `<c9>Na<c5>me`, `<c2>Name<\c>`, `Name<c/>`, and with a space,
`< c2>Name`. Reading these as colour codes comes from their shape; how the game client draws them was not checked. A
consumer that shows names outside the game should strip them.

Only those forms are markup. A name such as `<Ox>~Stoat` or `4<Stoat` is the player's own text, so strip the colour
forms rather than everything in angle brackets. A consumer should also decide what to show if stripping would leave
nothing.

### GET /players/{playerTag}/battlelog

Get recent battle history.

**Path:** `playerTag` (required)

**Returns:** bare JSON array of `Battle` objects (not paginated, not wrapped in `{ items: [...] }`)

Observed: returns ~30-40 battles (most commonly 30).

**Battle object fields:**

| Field                 | Type    | Notes                                                                                                                                                                                                                                                                                                                                                   |
| --------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`                | string  | See battle types below                                                                                                                                                                                                                                                                                                                                  |
| `battleTime`          | string  | Format: `20260309T135844.000Z`                                                                                                                                                                                                                                                                                                                          |
| `isLadderTournament`  | boolean |                                                                                                                                                                                                                                                                                                                                                         |
| `tournamentTag`       | string  | Optional — present on `type=tournament` battles; links to the tournament via `/tournaments/{tag}`                                                                                                                                                                                                                                                       |
| `eventTag`            | string  | Optional — links to event from `/events`                                                                                                                                                                                                                                                                                                                |
| `arena`               | Arena   | `{ id, name, rawName }`                                                                                                                                                                                                                                                                                                                                 |
| `gameMode`            | object  | `{ id, name }` — see game modes below                                                                                                                                                                                                                                                                                                                   |
| `deckSelection`       | string  | See deck selections below                                                                                                                                                                                                                                                                                                                               |
| `team`                | array   | Array of PlayerBattleData (1 entry for 1v1, 2 for 2v2)                                                                                                                                                                                                                                                                                                  |
| `opponent`            | array   | Same structure                                                                                                                                                                                                                                                                                                                                          |
| `modifiers`           | array   | Optional — present on every battle of the CHAOS rulesets, whatever the `type`; see below                                                                                                                                                                                                                                                                |
| `isHostedMatch`       | boolean |                                                                                                                                                                                                                                                                                                                                                         |
| `leagueNumber`        | integer | Path of Legend league, 1-7 (7 is the rated top league; names in [game-modes.md](game-modes.md#leagues-and-leaguenumber)). Present on every battle of every type (1,062,672 archived entries, March-September 2026). Outside `pathOfLegend` it read `1` on every battle in a one-clan sample (July-September 2026), so it does not mark a Ranked battle. |
| `boatBattleSide`      | string  | Optional — `defender` or `attacker` (boat battles only)                                                                                                                                                                                                                                                                                                 |
| `boatBattleWon`       | boolean | Optional — boat battles only                                                                                                                                                                                                                                                                                                                            |
| `newTowersDestroyed`  | integer | Optional — boat battles only                                                                                                                                                                                                                                                                                                                            |
| `prevTowersDestroyed` | integer | Optional — boat battles only                                                                                                                                                                                                                                                                                                                            |
| `remainingTowers`     | integer | Optional — boat battles only                                                                                                                                                                                                                                                                                                                            |

**`arena` on a battle is the match's arena (the higher side's), and Trophy Road arenas have floors.** Observed
2026-09-15 on six crossings of the 6,000-trophy floor (Executioner's Kitchen `54000013` to Royal Crypt `54000014`):

- A battle's `arena` is stamped at battle time and is the higher side's arena: a player at 5,969-5,999 matched with
  someone standing on 6,000 sees Royal Crypt on their **own** log for that battle, and the same entry from the
  opponent's log shows the same arena. So a battlelog entry names the requesting player's own arena only when their
  `startingTrophies` was at least the opponent's.
- Once a player reaches an arena's floor they are in it and cannot fall below the floor again. A loss ON the floor comes
  back with **no `trophyChange` field at all** (seven cases at exactly 6,000); a loss just above it is clamped to the
  floor (`-3` from 6,003, `-7` from 6,007, `-17` from 6,017, `-19` from 6,019). The top floor, 14,000, ends Trophy Road:
  a player there stays there whatever they lose (the seasonal road beyond it resets each season).
- The promotion is therefore the win whose result first reaches the floor, whoever it was against. Five of the six
  crossings were wins over an opponent standing on 6,000 (matchmaking near a floor pairs a climber with the players
  sitting on it); the sixth was a 5,970 +30 win over a 5,976 opponent still in the old arena, and a `/players/{tag}`
  read fourteen minutes later showed Royal Crypt at exactly 6,000, before any win over a Royal Crypt player. A
  higher-arena-labelled win that does not reach the floor promotes nobody (three cases: 5,956 +33, 5,963 +33, 5,965
  +33).
- Consequences: do not derive a player's arena from their battle log alone (`/players/{tag}` `arena` is the authority);
  an arena's floor can be read from data as the lowest trophies any player is ever observed holding in it; a
  `trophyChange` that is absent on a Trophy Road loss means a loss on the floor, not a missing field.

**Outside Trophy Road the battle `arena` is the format's stage, not a progression arena.** Observed March-September 2026
on 1,062,672 archived battle-log entries, each arena's count equal to its format's:

- boat battles read `Arena_Clanboat` (54000046);
- Touchdown rulesets read `Arena_TouchdownTest` (54000023);
- the All Random Princess modes read `Arena_AllRandom_Princess` (54000139);
- league events read their own `168000xxx` arenas (`2v2League_202609Arena1`/`Arena2`,
  `ChaosDraftLeagueArena1`/`Arena2`);
- Ranked battles read the season's themed arena, which changes at the season roll (`Arena_ronintemple`, `Arena_viking`
  and `Arena_minionacademy` for the seasons starting 2026-07-06, 2026-08-03 and 2026-09-07; one-clan sample,
  July-September 2026).

Read a battle's arena as context for the battle, never as the player's arena.

**Battle types observed:**

| `type`                   | Description                                                                                               | Game Modes                                                                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PvP`                    | Ladder / trophy battles                                                                                   | `Ladder`                                                                                                                                                                         |
| `pathOfLegend`           | Ranked Path of Legend                                                                                     | `Ranked1v1_NewArena`, `Ranked1v1_NewArena2`                                                                                                                                      |
| `trail`                  | Event/challenge battles                                                                                   | `Crazy_Arena`, `Challenge_AllCards_EventDeck_NoSet`                                                                                                                              |
| `clanMate`               | Friendly battle within clan (1v1)                                                                         | `Friendly`                                                                                                                                                                       |
| `clanMate2v2`            | 2v2 with clanmate                                                                                         | `TeamVsTeam`                                                                                                                                                                     |
| `friendly`               | Friendly battle (not clanmate)                                                                            | `Crazy_Arena`, `7xElixir_Friendly`                                                                                                                                               |
| `riverRacePvP`           | River race 1v1 battle                                                                                     | `CW_Battle_1v1`                                                                                                                                                                  |
| `riverRaceDuel`          | River race duel (best-of-3)                                                                               | `CW_Duel_1v1`                                                                                                                                                                    |
| `riverRaceDuelColosseum` | Colosseum duel variant                                                                                    | `CW_Duel_1v1`                                                                                                                                                                    |
| `tournament`             | Player-created tournament battle                                                                          | `Tournament` (72000009, bring-your-own-deck), `Draft_Competitive` (72000194, Triple Draft), `RampUpElixirSpawnGhostMode_Tournament` (72000180), `Duel_1v1_Tournament` (72000316) |
| `boatBattle`             | River race boat attack/defense                                                                            | `ClanWar_BoatBattle`                                                                                                                                                             |
| `unknown`                | Rare fallback on some friendlies; since 2026-09-21 also every battle of the `RR_` event rulesets          | `Friendly`, `RR_*` (72000520-72000531), `Competitive_Multideck` (72000513, the "Duel" event)                                                                                     |
| `quickplay`              | Observed once (2026-11-07), on one of 517 archived `Friendly` battles that month; meaning not established | `Friendly` (72000007), `deckSelection: collection`                                                                                                                               |

**Deck selection values:**

| `deckSelection`    | Used in                                                                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection`       | PvP, pathOfLegend, riverRacePvP, clanMate, friendly                                                                                                                                                      |
| `eventDeck`        | trail, some friendlies                                                                                                                                                                                   |
| `draft`            | Draft rulesets in any context: `DraftMode`, `DraftMode_Princess`, `DraftModeInsane`, `Touchdown_Draft`, `TeamVsTeam_Touchdown_Draft`, `FloodHounds_Draft`, and `Chaos_1v1_Draft` (a 1v1 `trail` mode)    |
| `warDeckPick`      | riverRaceDuel                                                                                                                                                                                            |
| `pick`             | `PickMode` friendlies and tournaments; `Chaos_1v1_MegaDraft_All`, `Chaos_1v1_MegaDraft_S3`                                                                                                               |
| `draftCompetitive` | `Draft_Competitive` friendlies and tournaments; `Chaos_1v1_TripleDraft`                                                                                                                                  |
| `predefined`       | preset-deck friendlies (`MirrorDeck_Friendly`, `ClassicDecks_Friendly`)                                                                                                                                  |
| `unknown`          | Both All Random Princess modes (`All_Random_Princess` 72000501, `All_Random_Princess_Friendly` 72000519; 14,130 archived entries, June-September 2026). These battles disclose no deck: `cards` is `[]`. |
| `quadDeckPick`     | 1v1 Duel friendlies (`72000314 Duel_1v1_Friendly`), player-created tournaments (`72000316 Duel_1v1_Tournament`) and the "Duel" event (`72000513 Competitive_Multideck`) — 4 decks brought per match      |

#### Known game mode IDs

| ID       | Name                                                                                        |
| -------- | ------------------------------------------------------------------------------------------- |
| 72000005 | DraftMode                                                                                   |
| 72000006 | Ladder                                                                                      |
| 72000007 | Friendly                                                                                    |
| 72000009 | Tournament                                                                                  |
| 72000011 | DoubleElixir_Friendly                                                                       |
| 72000013 | DraftModeInsane (observed September 2026; earlier listed by Supercell as a tournament mode) |
| 72000014 | TeamVsTeam                                                                                  |
| 72000024 | Overtime_Tournament (observed September 2026)                                               |
| 72000027 | TripleElixir_Tournament (observed September 2026)                                           |
| 72000031 | Overtime_Friendly                                                                           |
| 72000032 | TripleElixir_Friendly                                                                       |
| 72000033 | RampUpElixir_Friendly                                                                       |
| 72000042 | PickMode                                                                                    |
| 72000050 | Touchdown_Draft                                                                             |
| 72000051 | TeamVsTeam_Touchdown_Draft (observed August 2026)                                           |
| 72000054 | Friendly_FixedDeckOrder (observed September 2026)                                           |
| 72000060 | Overtime_Ladder (observed in River Race PvP September 2026)                                 |
| 72000062 | TripleElixir_Ladder                                                                         |
| 72000065 | Showdown_Friendly                                                                           |
| 72000070 | RampUpElixir_Ladder                                                                         |
| 72000071 | Rage_Friendly                                                                               |
| 72000073 | Rage_Ladder                                                                                 |
| 72000087 | ClassicDecks_Friendly                                                                       |
| 72000091 | Heist_Friendly                                                                              |
| 72000180 | RampUpElixirSpawnGhostMode_Tournament (observed September 2026)                             |
| 72000194 | Draft_Competitive                                                                           |
| 72000232 | 7xElixir_Friendly                                                                           |
| 72000254 | MirrorDeck_Friendly                                                                         |
| 72000261 | 7xElixir_Ladder                                                                             |
| 72000266 | ClanWar_BoatBattle                                                                          |
| 72000267 | CW_Duel_1v1                                                                                 |
| 72000268 | CW_Battle_1v1                                                                               |
| 72000286 | TeamVsTeam_TripleElixir_Friendly                                                            |
| 72000314 | Duel_1v1_Friendly                                                                           |
| 72000316 | Duel_1v1_Tournament (observed September 2026)                                               |
| 72000321 | Touchdown_ClanWar                                                                           |
| 72000376 | Event_RestlessDead                                                                          |
| 72000450 | Ranked1v1_NewArena                                                                          |
| 72000464 | Ranked1v1_NewArena2                                                                         |
| 72000469 | DraftMode_Princess                                                                          |
| 72000474 | Challenge_AllCards_EventDeck_NoSet                                                          |
| 72000486 | Touchdown_Event (observed March 2026)                                                       |
| 72000500 | RampUp_Friendly_EventDeck_4Card (observed March 2026)                                       |
| 72000501 | All_Random_Princess (observed on the wire; `deckSelection` reported `unknown`)              |
| 72000502 | Crazy_Arena                                                                                 |
| 72000503 | FloodHounds_Draft                                                                           |
| 72000504 | Crazy_Arena_EpicOnly                                                                        |
| 72000505 | Chaos_1v1_Draft                                                                             |
| 72000506 | Chaos_1v1_TripleDraft                                                                       |
| 72000510 | Crazy_Arena_InfiniteElixir (observed August 2026)                                           |
| 72000511 | Crazy_Arena_SuddenDeath (observed August 2026)                                              |
| 72000512 | Chaos_1v1_MegaDraft_All (observed August 2026)                                              |
| 72000513 | Competitive_Multideck (observed November 2026; the "Duel" event, see below)                 |
| 72000519 | All_Random_Princess_Friendly (observed September 2026; `deckSelection` reported `unknown`)  |
| 72000520 | RR_AllEvoBattle_Friendly (observed September 2026; one event, see below)                    |
| 72000521 | RR_TripleElixir_Friendly (observed September 2026; one event, see below)                    |
| 72000522 | RR_SuperTroopBattle_Friendly (observed September 2026; one event, see below)                |
| 72000523 | RR_Overtime_Friendly (observed September 2026; one event, see below)                        |
| 72000524 | RR_Rage_Friendly (observed September 2026; one event, see below)                            |
| 72000525 | RR_Heist_Friendly (observed September 2026; one event, see below)                           |
| 72000526 | RR_Snowball_bombardment (observed September 2026; one event, see below)                     |
| 72000527 | RR_Event_Mega_Monk (observed September 2026; one event, see below)                          |
| 72000528 | RR_Blackout_Friendly (observed September 2026; one event, see below)                        |
| 72000529 | RR_FourCard_Friendly (observed September 2026; one event, see below)                        |
| 72000530 | RR_MortarCapture_Friendly (observed September 2026; one event, see below)                   |
| 72000531 | RR_CaptureTheEgg_Friendly (observed September 2026; one event, see below)                   |
| 72000532 | Event_GlobalLightning_EventDeck (observed October 2026; a global tournament, see below)     |
| 72000533 | 202610_Event_Spooky_Chess (observed October 2026; carries its own standing, see below)      |
| 72000534 | Crazy_Arena_Blackout (observed October 2026; a CHAOS ruleset)                               |
| 72000535 | Crazy_Arena_PowerSurge (observed October 2026; a CHAOS ruleset)                             |
| 72000536 | Chaos_1v1_MegaDraft_S3 (observed October-November 2026; a CHAOS ruleset)                    |

The twelve `RR_` modes (72000520-72000531) arrived together on 2026-09-21 as one event, `#2C9J8QUU`: their 3,720
archived entries, 2026-09-21 to 2026-09-25, are exactly that event tag's. Every battle of them carries that `eventTag`,
`type: unknown` and `deckSelection: collection`. Key on the event tag, not on twelve modes.

Six modes arrived in October and November 2026 (the payload archive, 2026-10-15 to 2026-11-16, one entry per battle).
Every battle of each carried an `eventTag`:

| ID       | `type`    | `deckSelection` | Battles | Seen                | Notes                                                                                            |
| -------- | --------- | --------------- | ------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| 72000513 | `unknown` | `quadDeckPick`  | 188     | 2026-11-13 to 11-16 | the "Duel" event: best-of-three, `rounds` on every battle, no `modifiers`; a run counter (below) |
| 72000532 | `trail`   | `eventDeck`     | 140     | 2026-10-20 to 10-25 | the Power Surge Global Tournament; a run counter (below)                                         |
| 72000533 | `trail`   | `eventDeck`     | 93      | 2026-10-15 to 10-19 | a seasonal league with its own standing: `trophyChange` -38 to +37, never +1                     |
| 72000534 | `trail`   | `eventDeck`     | 325     | 2026-10-19 to 10-26 | C.H.A.O.S Blackout; `modifiers` on every battle; no run counter                                  |
| 72000535 | `trail`   | `eventDeck`     | 130     | 2026-10-26 to 11-02 | C.H.A.O.S Power Surge; `modifiers` on every battle; no run counter                               |
| 72000536 | `trail`   | `pick`          | 35      | 2026-10-19 to 11-16 | C.H.A.O.S Mega Draft Challenge; `modifiers` on every battle; a run counter (below)               |

`Showdown_Friendly` (72000065) is also the always-on "Classic 1v1" event: 1,016 archived battles from 2026-10-16 to
2026-11-16, all `type: trail`, `deckSelection: collection`, each with an `eventTag` and no `startingTrophies` or
`trophyChange`.

Two player-created tournament modes were first seen in late September 2026. `RampUpElixirSpawnGhostMode_Tournament`
(72000180) appeared in 17 archived battles on September 25 with `deckSelection: collection`; `Duel_1v1_Tournament`
(72000316) appeared in 13 on September 27 with `deckSelection: quadDeckPick`. All 30 carried `type: tournament` and a
`tournamentTag`, with no `eventTag`; they are tournament rule variants, not scheduled events.

Note: `gameMode.name` was observed on 100% of battles across March–April 2026 sampling (all tournament battles
included). Earlier notes suggesting `name` might be absent on some tournament modes no longer apply — treat `name` as
reliably present.

**Determining battle winner:** There is no explicit `winner` field. Use this order:

1. If `boatBattleWon` exists, use it.
2. Else if `team[0].trophyChange` exists, is non-zero, and the two sides moved in opposite directions, positive = win,
   negative = loss. Path of Legends takes rating from both players for a draw, so when the signs agree go on to the
   crowns; see [Winner Inference](models/battles.md#winner-inference).
3. Else if both sides have crowns, compare `team[0].crowns` vs `opponent[0].crowns`.
4. Else treat the outcome as unresolved.

For 2v2 battles, the outcome is still determined from the first team entry because both teammates share the same result.

**PlayerBattleData shape:**

```json
{
  "tag": "#PLAYER1",
  "name": "Player One",
  "crowns": 3,
  "kingTowerHitPoints": 9201,
  "princessTowersHitPoints": [6104, 6104],
  "clan": { "tag": "#CLAN1", "name": "Clan One", "badgeId": 16000054 },
  "cards": [/* 8 card objects */],
  "supportCards": [/* Tower Troop cards, may be empty array */],
  "elixirLeaked": 3.33,
  "globalRank": null,
  "startingTrophies": 12286,
  "trophyChange": 26
}
```

**Conditional PlayerBattleData fields:**

- `startingTrophies` — present on PvP, riverRacePvP, riverRaceDuel, friendly, clanMate. On pathOfLegend only in league
  7, the rated top league: on all 397,202 league-7 participants and none of the 95,148 in leagues 1-6 (archived battles,
  March-September 2026).
- `trophyChange` — on PvP (positive=win, negative=loss; absent on a loss taken on an arena floor) and on `trail` battles
  of the Ladder ruleset (Seasonal Trophy Road: all 15,476 wins positive, 14,835 of 15,476 losses negative). On
  pathOfLegend in leagues 1-6 only on a win, always `+30` (47,571 wins, no loss), and in league 7 on every win (`+17` to
  `+42`) and loss (`-42` to `-17`) and on 122 of 134 draws. Its absence is not a result: fall through the winner order.
- `globalRank` — present on all battles, null unless player is in top global rankings (then integer)
- `elixirLeaked` — float, present on all battles
- `supportCards` — array (may be empty `[]`)
- `rounds` — array on every best-of-3 duel: `riverRaceDuel`, `riverRaceDuelColosseum` and the 1v1 Duel friendly
  (`Duel_1v1_Friendly` 72000314, `deckSelection: quadDeckPick`). Observed March-September 2026 on 15,614 archived
  entries, all of them duels; since 2026-11-13 also on every battle of the "Duel" event (`Competitive_Multideck`
  72000513, 188 of 188).
- **A challenge's run counter.** On a challenge-style event battle, `startingTrophies` is the player's wins so far in
  the run (absent at 0 wins) and `trophyChange` is `+1` on a win and absent on a loss. Observed on every battle of
  `Challenge_AllCards_EventDeck_NoSet` (72000474: 1,716 archived battles, 2026-10-17 to 11-16; 922 with `+1`, 455
  without `startingTrophies`), and on `Event_GlobalLightning_EventDeck` (72000532), `Chaos_1v1_MegaDraft_S3` (72000536)
  and the "Duel" event (72000513). It counts wins, not a standing: never read it as trophies. A seasonal league
  (`202610_Event_Spooky_Chess`) carries a real standing instead, and the Blackout and Power Surge CHAOS rulesets carry
  neither field. Read the mode, never the field alone.
- `clan` — absent if player has no clan

**`cards[*].evolutionLevel` on battle-log cards is played-as state, not ownership.** If
`team[0].cards[n].evolutionLevel=1`, that specific card was played as Evo in that battle; `=2` means played as Hero;
absent means the card was played normally (or the player does not have evo/hero unlocked for it). This is
deployment-encoded — a player with Evo Archers unlocked who puts Archers in a non-evo slot will NOT have
`evolutionLevel` set on the battle-log Archers entry. See the `evolutionLevel` section under the player-profile docs
above for the full three-context semantics.

**Duel rounds (river race duels and `Duel_1v1_Friendly`):** Both `team[0]` and `opponent[0]` have a `rounds` array
(typically 2-3 rounds):

```json
{
  "crowns": 3,
  "kingTowerHitPoints": 7032,
  "princessTowersHitPoints": [4424, 3959],
  "elixirLeaked": 2.1,
  "cards": [/* 8 cards, each has an additional 'used': true/false field */]
}
```

A round's `kingTowerHitPoints` is optional: it is absent, not `0`, for the side whose opponent took three crowns in that
round (see Duel Rounds in [models/battles.md](models/battles.md#duel-rounds)). The participant-level field is always
sent.

The `used` boolean on each card in a round indicates if that card was played. Each round has a different deck (up to 3
decks for a duel; a 2-0 duel carries 2 rounds). The top-level `cards` array on a duel participant is all rounds
concatenated (16 or 24 cards), so it is not a deck: read `rounds[*].cards` for deck identity.

**A duel row collapses up to three games, and three top-level fields inherit that (observed June–September 2026, 412
duel rows across one clan's recorded members):**

- **`crowns` is the SUM across rounds**, up to 9 — never a 0–3 per-game value. 134 of 412 duel rows carried a
  participant with more than 3 crowns (maximum observed: 7). A crowns-based statistic that pools duel rows with
  head-to-head rows mixes units.
- **`kingTowerHitPoints` and `princessTowersHitPoints` describe the FINAL ROUND only.** A participant who earned crowns
  in earlier rounds can still finish with `kingTowerHitPoints: 0` and `princessTowersHitPoints: [0, 0]`; the fields
  cannot be an aggregate. Margin-of-victory readings from a duel row describe one of its games.
- **`princessTowersHitPoints` uses two shapes.** On head-to-head rows a destroyed tower is OMITTED (length 2 → 1), and
  the field is `null` when no princess tower survives (every observed 2-crown-conceded and king-fallen row; a handful of
  1-crown rows are also `null`). On duel rows destroyed towers can appear as `0` — `[0, 0]` and `[0, n]` were observed —
  and length-1 arrays also occur, so array length is NOT a reliable tower count on duel rows. No head-to-head row was
  ever observed with a `0` entry, and no duel row was ever observed `null`.

**CHAOS mode modifiers (the CHAOS rulesets, any `type`):**

```json
[
  { "tag": "#PLAYER1", "modifiers": ["Pekka3", "Graveyard2", "Rage1", "AxeMan2"] },
  { "tag": "#PLAYER2", "modifiers": ["Fireball3", "GoblinHut2", "Berserker1", "Assassin1"] }
]
```

One entry per participant, mapping its player tag to 1-6 modifiers (4 most often, not a fixed three). Present on every
battle of the ten CHAOS rulesets observed and on no other, whatever the `type` (`trail`, `friendly`, `unknown`):
`Crazy_Arena`, `Crazy_Arena_EpicOnly`, `Crazy_Arena_InfiniteElixir`, `Crazy_Arena_SuddenDeath`, `Chaos_1v1_Draft`,
`Chaos_1v1_TripleDraft` and `Chaos_1v1_MegaDraft_All` (66,914 archived entries, March-September 2026), and
`Crazy_Arena_Blackout`, `Crazy_Arena_PowerSurge` and `Chaos_1v1_MegaDraft_S3` (490 of 490 archived battles, 2026-10-19
to 11-16). A modifier is `<card codename><tier 1-3>` using the Mastery badge codenames: `AxeMan2` is Executioner at tier
2 (see [models/players.md](models/players.md#badges)).

---

### GET /players/{playerTag}/upcomingchests

Get the player's upcoming chest sequence.

**Path:** `playerTag` (required)

**Returns:** `UpcomingChests` — `{ items: [...] }`

**Chest shape:**

```json
{ "index": 0, "name": "Gold Crate" }
```

- `index` — position in upcoming sequence (0 = next chest)
- `name` — chest type name (e.g. `Golden Chest`, `Magical Chest`, `Mega Lightning Chest`, `Legendary Chest`,
  `Epic Chest`, `Royal Wild Chest`, `Giant Chest`, `Tower Troop Chest`, `Gold Crate`, `Plentiful Gold Crate`,
  `Overflowing Gold Crate`)
- Indices are **not contiguous** — only notable/special chests are listed (skips standard Silver/Gold chests in between)

---

### POST /players/{playerTag}/verifytoken RESTRICTED

Verify a player-owned in-game API token against a player tag.

**Current status:** Restricted. The current official Swagger UI includes `VerifyTokenRequest` and `VerifyTokenResponse`
models but does not render this operation in the public operation list. A live test on 2026-06-17 using a valid
developer API key that can read `GET /players/{playerTag}` returned:

```json
{
  "reason": "accessDenied.invalidScope",
  "message": "Invalid authorization: API key does not allow access to the requested resource."
}
```

Treat this endpoint as unavailable to normal public API keys unless Supercell grants the key an additional scope.

**Path:** `playerTag` (required) — URL-encoded player tag. The value must be an in-game Clash Royale player tag such as
`#2ABC`, encoded as `%232ABC`. Supercell ID/account identifiers are not valid here.

**Body:**

```json
{ "token": "player-generated-token" }
```

This body token is the in-game API token generated by the player, not the developer API key. The developer API key still
goes in the `Authorization: Bearer ...` header.

**Expected response shape if the key has access:**

```json
{ "tag": "#PLAYERTAG", "token": "player-generated-token", "status": "ok" }
```

Known status values are believed to be `ok` and `invalid`, but this repo has not live-verified either success response.

---

## Error Codes

| Code | Meaning                                 |
| ---- | --------------------------------------- |
| 400  | Bad parameters                          |
| 403  | Auth failure / insufficient token scope |
| 404  | Player not found                        |
| 429  | Rate limit exceeded                     |
| 500  | Server error                            |
| 503  | Maintenance                             |

Observed error bodies are usually `{ reason, message? }`. `message` may be absent on some `404` responses, and
`type`/`detail` were not observed.

---

## Agent Notes

- **Optional fields:** `clan`, `role`, and `leagueStatistics` are completely absent (not null) when the player has no
  clan / no league history. Always check for key existence. However, `currentPathOfLegendSeasonResult`,
  `lastPathOfLegendSeasonResult`, `bestPathOfLegendSeasonResult`, and `legacyTrophyRoadHighScore` are always present but
  use `null` when not applicable — check for both key existence and null.
- `currentDeck` (up to 8 cards) vs `cards` (full collection) vs battle-log card arrays: all three carry `evolutionLevel`
  but with **different semantics** (ownership vs deployment vs played-as-in-battle — see the evolutionLevel section
  above). `cards[]` also includes `count` of copies currently in stash.
- **`currentDeck` is a client-synced snapshot, not live state (observed 2026-09-12).** Selecting a different deck slot
  in the game did NOT change `currentDeck` for over an hour: probed `GET /players/{tag}` once a minute from 13:53Z to
  14:54Z after the slot was selected at 13:44Z, with the game client closed from 13:56Z and no battle played, and every
  response carried the previous deck (byte-identical `currentDeck`, `battleCount` unchanged). The field changed at
  14:56:23Z, ~90 s after a battle ended at 14:54:58Z, and then showed the deck in the _selected slot_, which was not the
  deck the battle was played with (the battle was played from another slot). So: the profile updates when the game
  client pushes state (a battle does; idling, closing the app, and editing slots did not), and `currentDeck` reports the
  selected slot at that push. Do not use `currentDeck` for anything time-sensitive; the battle log's per-participant
  `cards` array is fresh within about a minute of a battle and names the deck actually played.
- `role` values: `member`, `elder`, `coLeader`, `leader`
- Path of Legend `rank` field is null when the player hasn't achieved a rank yet
- **Path of Legend arena IDs:** both `72000450 Ranked1v1_NewArena` and `72000464 Ranked1v1_NewArena2` appear on live
  `pathOfLegend` battles. Treat both as current PoL arenas. Within-clan sampling is not enough to tell which arena is
  "active" globally — PoL is high-level play and only a handful of our members reach it, so apparent drops in one ID can
  simply mean an active PoL player moved up or down a tier.
- **Sampling caveat:** every count and enum frequency in this doc is computed from one clan's members. Absence of a
  value does not mean Supercell removed it; presence at low counts does not mean it is rare in general. Use observed-IDs
  as a "definitely exists" signal and treat absence as "we have no data" rather than "doesn't happen."
- Battlelog returns a bare array (like `/events`), not a paginated response — no `paging` object. Returns ~30-40 battles
  (most commonly 30).
- `progress` is a map of side-mode season results (Merge Tactics / AutoChess) — keys are mode season identifiers. Empty
  string key `""` = Merge Tactics' October 2025 season.
- `progress` keys should be treated as opaque identifiers, not a stable enum. Parse the nested values, not the key
  naming pattern.
- `battleTime` format is `YYYYMMDDTHHmmss.sssZ` — parse carefully, no dashes or colons
- `battleTime` carries real milliseconds since about 2026-12-01 (always `.000Z` before); see
  [Datetime Format](index.md#datetime-format)
- `leagueStatistics.currentSeason` has no `id` field (it's the current season)
- **2v2 battles:** `team` and `opponent` each contain 2 entries instead of 1
- **Battle winner detection:** Apply the explicit precedence above: `boatBattleWon` -> `trophyChange` -> crowns ->
  unresolved
- Additional battle variants observed in March 2026 sampling: `riverRaceDuelColosseum` and an occasional `unknown` type
  on friendlies
- For player-facing text, avoid raw `Evolution Level N` wording; prefer `Evo`, `Hero`, or `Evo + Hero`
- Additional `deckSelection` values observed in March 2026 sampling: `pick`, `draftCompetitive`, `predefined`
- **Tournament battles:** `type=tournament` battles include a `tournamentTag` field that links back to
  `/tournaments/{tag}`. This allows matching battles to specific tournaments. The `gameMode` distinguishes tournament
  format: `72000009`/`Tournament` for bring-your-own-deck, `72000194`/`Draft_Competitive` for Triple Draft. In draft
  tournaments, each battle has different cards (drafted per match); in standard tournaments, players use their
  `collection` deck.
- **Tournament battle dedup:** Both players in a match see the same `battleTime`. Dedup key: `battleTime` + sorted pair
  of `(team[0].tag, opponent[0].tag)`. For tournament winner detection, use crowns comparison (no `trophyChange` field
  on tournament battles). The `startingTrophies` field on tournament battles reflects tournament score, not ladder
  trophies.
- **Tournament battle log retention:** Battle logs are not permanent (~30-40 battles). Tournament battles will rotate
  out as players play more games. To capture tournament battle data reliably, poll player battle logs shortly after the
  tournament ends. Battles from a 13-player tournament were partially lost within ~24h due to active players' logs
  rotating.
- **Badges:** Three shapes — progress badges (with `level`/`maxLevel`/`progress`/`target`), progress badges at their top
  tier (`target` absent, `level` and `maxLevel` kept; 8.5% of archived tiered badge entries, March-September 2026) and
  one-time badges (`level`, `maxLevel`, and `target` are **absent** — not present as `null` — only `name`, `progress`,
  and `iconUrls` are guaranteed). Test `level`, not `target`, to tell tiered from one-time. Mastery badges are per-card
  (e.g. `MasteryKnight`).
- **Achievements:** Fixed set of 12 achievements. `stars` (0-3) indicates completion tier. `completionInfo` is typically
  null.
