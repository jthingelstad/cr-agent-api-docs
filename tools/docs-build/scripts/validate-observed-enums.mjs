#!/usr/bin/env node
/**
 * Guard the enum values we have actually SEEN on the wire.
 *
 * Observed values are the expensive part of this reference: each one cost a
 * real battle log, a real profile, or a real season rollover to find. Prose
 * gets rewritten and tables get reflowed, and an observed ID is easy to drop
 * by accident in the process. This fails the build if one goes missing.
 *
 * Only add an entry here once it has been observed on the wire and written
 * into the docs -- this asserts what we know, it does not wish for coverage.
 *
 * Inherited from a project that had been carrying this guard against its
 * own vendored copy of these docs. The copy is gone; the guard belongs with
 * the docs it guards.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const read = (rel) => readFileSync(path.join(repo, rel), "utf8");

// Battle-log gameMode ids observed on the wire, with their reported names.
const OBSERVED_GAME_MODES = [
  [72000011, "DoubleElixir_Friendly"],
  [72000033, "RampUpElixir_Friendly"],
  [72000051, "TeamVsTeam_Touchdown_Draft"],
  [72000060, "Overtime_Ladder"],
  [72000180, "RampUpElixirSpawnGhostMode_Tournament"],
  [72000286, "TeamVsTeam_TripleElixir_Friendly"],
  [72000316, "Duel_1v1_Tournament"],
  [72000376, "Event_RestlessDead"],
  [72000501, "All_Random_Princess"],
  [72000504, "Crazy_Arena_EpicOnly"],
  [72000505, "Chaos_1v1_Draft"],
  [72000506, "Chaos_1v1_TripleDraft"],
  [72000510, "Crazy_Arena_InfiniteElixir"],
  [72000511, "Crazy_Arena_SuddenDeath"],
  [72000512, "Chaos_1v1_MegaDraft_All"],
  [72000513, "Competitive_Multideck"],
  [72000013, "DraftModeInsane"],
  [72000024, "Overtime_Tournament"],
  [72000027, "TripleElixir_Tournament"],
  [72000054, "Friendly_FixedDeckOrder"],
  [72000486, "Touchdown_Event"],
  [72000500, "RampUp_Friendly_EventDeck_4Card"],
  [72000519, "All_Random_Princess_Friendly"],
  [72000520, "RR_AllEvoBattle_Friendly"],
  [72000521, "RR_TripleElixir_Friendly"],
  [72000522, "RR_SuperTroopBattle_Friendly"],
  [72000523, "RR_Overtime_Friendly"],
  [72000524, "RR_Rage_Friendly"],
  [72000525, "RR_Heist_Friendly"],
  [72000526, "RR_Snowball_bombardment"],
  [72000527, "RR_Event_Mega_Monk"],
  [72000528, "RR_Blackout_Friendly"],
  [72000529, "RR_FourCard_Friendly"],
  [72000530, "RR_MortarCapture_Friendly"],
  [72000531, "RR_CaptureTheEgg_Friendly"],
  [72000532, "Event_GlobalLightning_EventDeck"],
  [72000533, "202610_Event_Spooky_Chess"],
  [72000534, "Crazy_Arena_Blackout"],
  [72000535, "Crazy_Arena_PowerSurge"],
  [72000536, "Chaos_1v1_MegaDraft_S3"],
  // The rest of the "Known game mode IDs" table in players.md, guarded 2026-12-24 so that every row is
  // covered. These rows carry no "observed" date in the table; they are guarded as documented IDs.
  [72000005, "DraftMode"],
  [72000006, "Ladder"],
  [72000007, "Friendly"],
  [72000009, "Tournament"],
  [72000014, "TeamVsTeam"],
  [72000031, "Overtime_Friendly"],
  [72000032, "TripleElixir_Friendly"],
  [72000042, "PickMode"],
  [72000050, "Touchdown_Draft"],
  [72000062, "TripleElixir_Ladder"],
  [72000065, "Showdown_Friendly"],
  [72000070, "RampUpElixir_Ladder"],
  [72000071, "Rage_Friendly"],
  [72000073, "Rage_Ladder"],
  [72000087, "ClassicDecks_Friendly"],
  [72000091, "Heist_Friendly"],
  [72000194, "Draft_Competitive"],
  [72000232, "7xElixir_Friendly"],
  [72000254, "MirrorDeck_Friendly"],
  [72000261, "7xElixir_Ladder"],
  [72000266, "ClanWar_BoatBattle"],
  [72000267, "CW_Duel_1v1"],
  [72000268, "CW_Battle_1v1"],
  [72000314, "Duel_1v1_Friendly"],
  [72000321, "Touchdown_ClanWar"],
  [72000450, "Ranked1v1_NewArena"],
  [72000464, "Ranked1v1_NewArena2"],
  [72000469, "DraftMode_Princess"],
  [72000474, "Challenge_AllCards_EventDeck_NoSet"],
  [72000502, "Crazy_Arena"],
  [72000503, "FloodHounds_Draft"],
];

// Ranked `leagueNumber` to league name since the July 2025 update, one row each in game-modes.md's
// "Leagues and `leagueNumber`" table (sourced 2026-10-20). Matched per row, whatever the column padding.
const RANKED_LEAGUES = [
  [1, "Master I"],
  [2, "Master II"],
  [3, "Master III"],
  [4, "Champion"],
  [5, "Grand Champion"],
  [6, "Royal Champion"],
  [7, "Ultimate Champion"],
];

// Free-text claims that must survive a rewrite, keyed to the file that owns them.
const OBSERVED_CLAIMS = [
  [
    "recipes/detect-battle-winner.md",
    "the two sides moved in opposite directions",
    "a Path of Legends draw takes rating from both players (observed 2026-09-22)",
  ],
  [
    "players.md",
    "the two sides moved in opposite directions",
    "a Path of Legends draw takes rating from both players (observed 2026-09-22)",
  ],
  [
    "models/battles.md",
    "`trophyChange` appears on PvP, Path of Legend and `trail` Ladder battles",
    "trail Ladder battles carry trophyChange (archived battles, March-September 2026)",
  ],
  [
    "clans.md",
    "Closed days of the whole season so far, not only this week",
    "periodLogs in a section-4 payload carries every battle day back to the season start",
  ],
  ["players.md", "| `quickplay`", "the quickplay battle type, observed 2026-11-07"],
  ["players.md", "**A challenge's run counter.**", "a challenge's wins counter in startingTrophies, observed 2026-10/11"],
  ["players.md", "`startingTrophies` is the player's wins so far in", "the run counter counts wins, observed 2026-10/11"],
  ["players.md", "the run (absent at 0 wins)", "the run counter is absent at zero wins, observed 2026-10/11"],
  ["players.md", "`trophyChange` is `+1` on a win and absent on a loss", "the run counter's change, observed 2026-10/11"],
  ["players.md", "It counts wins, not a standing", "the run counter is not trophies, observed 2026-10/11"],
  ["players.md", "`Showdown_Friendly` (72000065) is also the always-on \"Classic 1v1\" event", "Classic 1v1's mode, observed 2026-10/11"],
  ["players.md", "battle of the ten CHAOS rulesets observed", "the CHAOS rulesets carrying modifiers, observed 2026-11"],
  ["events.md", "`title` can hold a newline", "an event title with a newline, observed 2026-11"],
  ["players.md", "`<c2>Name`, `<c9>Na<c5>me`, `<c2>Name<\\c>`", "colour markup in names, observed 2026-11-06"],
  ["players.md", "`< c2>Name`", "the spaced colour markup form, observed 2026-11-06"],
  ["players.md", "`Name<c/>`", "the closing colour markup form, observed 2026-11-06"],
  ["players.md", "`<Ox>~Stoat` or `4<Stoat`", "angle brackets that are a player's own text, observed 2026-11-06"],
  ["models/players.md", "`MasteryElixir Collector`", "a badge name with a literal space, observed 2026-09-19"],
  ["models/players.md", "`SkeletonWarriors` = Guards", "the Mastery badge codename that reads as code, observed 2026-09-19"],
  ["models/players.md", "`RoyalTournamentRank_v2`", "the _v2 twin of an undated badge, observed 2026-09-19"],
  ["models/players.md", "tiered, with `maxLevel` 10", "Mastery badges cap at level 10, observed 2026-09-25"],
  ["models/players.md", "is one image per badge and tier", "a badge icon per level, observed 2026-11-17"],
  ["models/players.md", "`MegaDraftLeagueBadge`", "the <Mode>LeagueBadge family, observed 2026-11-17"],
  ["models/players.md", "`progress` equals `level`, and `target` is `level + 1`", "Mastery progress is its level, observed 2026-11-17"],
  ["models/players.md", "`TouchdownLeagueBadge`", "the second <Mode>LeagueBadge, observed 2026-11-17"],
  ["models/players.md", "tiered with `maxLevel` 2", "league badges cap at level 2, observed 2026-11-17"],
  ["models/players.md", "**`BattleWins`:** `progress` equals the profile's top-level `wins`", "BattleWins progress is wins, observed 2026-11-17"],
  ["models/players.md", "**`ClanDonations`:** `progress` equals the profile's `totalDonations`", "ClanDonations progress is totalDonations, observed 2026-11-17"],
  ["models/players.md", "**`YearsPlayed`:** `maxLevel` 11", "YearsPlayed caps at level 11, observed 2026-11-17"],
  ["models/leaderboards.md", "`name` - string or `null`", "leaderboard metadata name nullability observed 2026-09-14"],
  ["models/leaderboards.md", "15 explicit null names", "the 30-board metadata survey observed 2026-09-14"],
  [
    "index.md",
    "123 standard + 4 Tower Troops",
    "the standard and support catalog sizes observed 2026-09-08",
  ],
  [
    "cards.md",
    "55/123 standard cards",
    "the alternate-form capability count observed 2026-09-08",
  ],
  [
    "models/cards-events.md",
    "123 standard cards (observed 2026-09-17)",
    "the model catalog size re-observed 2026-09-17",
  ],
  [
    "models/cards-events.md",
    "4 Tower Troops (observed 2026-09-17)",
    "the model support catalog size re-observed 2026-09-17",
  ],
  ["players.md", "`kingTowerLevel`", "the profile field that replaced the expLevel-derived King Tower"],
  ["players.md", "`unknown`", "the deckSelection value seen on an event-tagged mode"],
  ["players.md", "`trophies: 14000`, `bestTrophies: 0`", "the seasonal-trophy-road progress bucket is not the player's trophies (observed 2026-09-17)"],
  ["models/battles.md", "- `unknown`", "unknown as a battle type"],
  ["models/battles.md", "sum across rounds, up to 9", "duel crowns are a sum across rounds (observed 2026-09)"],
  ["models/battles.md", "describe the final round only", "duel tower hit points are final-round only (observed 2026-09)"],
  ["cards.md", "normalized = level + (16 - maxLevel)", "the rarity-independent level normalization"],
  ["cards.md", "all 123 standard cards matched", "the form bit field corroborated by icon assets (2026-09-09)"],
  ["models/players.md", "14,000", "the real Trophy Road ceiling"],
  ["clans.md", "19691231T235959.000Z", "the epoch-zero finishTime sentinel"],
  ["clans.md", "`clanScore + trophyChange`", "log clanScore is the going-in figure (2026-12-24)"],
  ["index.md", "has carried real milliseconds since", "battleTime milliseconds are not always zero (2026-12-24)"],
  ["players.md", "carries real milliseconds since", "battleTime milliseconds are not always zero (2026-12-24)"],
  [
    "clans.md",
    "`finishTime` is a war-day close",
    "finishTime is the war-day close the boat crossed on, not the week close (observed 2026-09-21)",
  ],
  [
    "clans.md",
    "The race-close time is per race, drawn at the season roll",
    "the close slot is per race, never one clan's clock (observed across six clans 2026-09-17)",
  ],
  ["clans.md", "Waiting for Clan War to start", "the 404 window between races"],
  ["models/river-race.md", "category error", "fame vs periodPoints are not interchangeable"],
  [
    "locations.md",
    "`eloRating` is the player's `currentPathOfLegendSeasonResult.trophies`",
    "the board rating equals the profile's PoL trophies (observed 2026-09-18)",
  ],
  [
    "locations.md",
    "capped at 1,000 places by the API, and the cap is a cut, not a floor",
    "the live PoL board's depth and the cursor probe past position 1000 (observed 2026-09-20)",
  ],
  [
    "locations.md",
    "ranks 9991–9999 all at `eloRating` 2342",
    "the season final's 9,999-place cut lands mid-tie (observed 2026-09-20)",
  ],
  // Observed across 227,949 distinct archived payloads, March-September 2026 (audit of 2026-09-25).
  ["players.md", "`Duel_1v1_Friendly` 72000314, `deckSelection: quadDeckPick`", "rounds also on the 1v1 Duel friendly (observed 2026-03 to 2026-09)"],
  ["players.md", "Two player-created tournament modes", "two tournament-only mode IDs and their deck selections (observed 2026-09-25 and 2026-09-27)"],
  ["models/battles.md", "seven CHAOS rulesets", "modifiers on the seven CHAOS modes, any type (observed 2026-03 to 2026-09)"],
  ["models/battles.md", "always holds two entries", "round princess towers are always a pair (observed 2026-03 to 2026-09)"],
  ["models/battles.md", "is absent, not `0`, in a round", "round king HP absent when the king fell (observed 2026-07 to 2026-09)"],
  ["players.md", "absent, not `0`, for the side whose opponent took three crowns", "the battle-log page points at the round king HP omission"],
  ["models/players.md", "can also carry 8-10", "best PoL league numbers exceed the current 1-7 (observed 2026-03 to 2026-09)"],
  ["game-modes.md", "`leagueNumber` 1 is Master I and 7 is Ultimate Champion", "Ranked league names since the July 2025 update (sourced 2026-10-20)"],
  ["game-modes.md", "an unrated best has no name from this table", "a best PoL league may be on the earlier ten-league scale (observed 2026-10-20)"],
  ["game-modes.md", "Only Ultimate Champion is rated", "only league 7 carries trophies on current and last PoL results (observed 2026-10-20)"],
  ["game-modes.md", "is Ultimate Champion on either scale", "a rated best PoL result is Ultimate Champion, best 10 included (observed 2026-10-20)"],
  ["game-modes.md", "the same as a Master I finish", "a non-participant reads leagueNumber 1 with 0 trophies (observed 2026-10-20)"],
  ["game-modes.md", "1 with 0 cannot tell a player who sat the season out from one who played it in Master I", "a 1/0 final from a season with no Ranked battle and from one with 28 league-1 battles (observed 2026-10-20)"],
  ["models/players.md", "A rated best (`trophies` above 0) is Ultimate Champion", "a rated best PoL result is Ultimate Champion on either scale (observed 2026-10-20)"],
  ["players.md", "`All_Random_Princess_Friendly` 72000519", "deckSelection unknown and empty cards on both All Random Princess modes (observed 2026-06 to 2026-09)"],
  ["models/battles.md", "September 2026 2v2 League", "#2C9J990U is the 2v2 League (observed 2026-09)"],
  ["players.md", "`AutoChessArena<N>_2025_Oct`", "the empty progress key is Merge Tactics' October 2025 season (observed 2026-03 to 2026-09)"],
  ["players.md", "`Arena_Clanboat`", "boat battles are stamped with their own arena (observed 2026-03 to 2026-09)"],
  ["players.md", "7-card decks are common", "currentDeck is not always 8 cards (observed 2026-03 to 2026-09)"],
  ["models/players.md", "`2v2LeagueCompletion`", "the league Completion/Rank badge pair (observed 2026-09-21)"],
  ["models/players.md", "omits `target` while keeping `level`", "maxed tiered badges drop target (observed 2026-03 to 2026-09)"],
  ["players.md", "First present 2026-04-29", "currentWinLoseStreak start date (observed 2026-04-29)"],
  ["models/battles.md", "1,062,672 archived battle-log entries", "challenge fields never observed (2026-03 to 2026-09)"],
  ["leaderboards.md", "Princess Gambit Tournament", "a game-mode leaderboard name first seen 2026-09-21"],
  ["events.md", "Seasonal Trophy Road", "an always-on /events title, in all 26 captures 2026-06-13..09-24"],
  ["models/common.md", "`TrainingCamp`", "arena rawName observed on clan members from 2026-09-14"],
  ["cards.md", "two legendary at 8", "Tower Troop maxLevel is rarity-relative (9 catalog captures 2026-05-20..09-16)"],
  ["events.md", "identifies one run of an event", "always-on events re-tagged roughly monthly, observed 2026-06..09"],
  ["clans.md", "`periodLogs` is absent on a fresh race", "never [] in 7,139 archived races; 685 without the key (2026-03..09)"],
  ["models/river-race.md", "at most one of the five `clans[]` entries", "live finishTime absent on unfinished clans (7,139 payloads 2026-03..09)"],
  [
    "models/river-race.md",
    "A Colosseum battle day is not logged",
    "five-week indices 31-34 absent; four-week S136 indices 24-25 absent after close (223 payloads, 11 clans, 2026-10-02..03), 24-27 absent in stand-by (2026-10-05)",
  ],
  // The S136 -> S137 season roll, recorded by crprobe at 10 s (session s137-roll, 2026-10-05).
  ["models/river-race.md", "- `matchmaking`", "a race state with no clan, between the season-roll 404 and the matched race (observed 2026-10-05)"],
  ["clans.md", "The 404 window measured 490-510 seconds", "the season-roll 404 measured from both sides (2026-10-05)"],
  ["clans.md", "already zeroed while the section and period were still the old ones", "the stand-by payload zeroes fame and decks (observed 2026-10-05)"],
  ["clans.md", "`093804Z`-`093805Z` for all four weeks of Season 136", "a race's close slot held to the second across S136 (2026-09-14..10-05)"],
  // The S137 -> S138 season roll, recorded by crprobe at 10 s (session s138-roll, 2026-11-02).
  ["clans.md", "`094805Z`, `094918Z`", "a race's close slot moved within Season 137 (2026-10-12..11-02)"],
  ["clans.md", "460-480 seconds in November", "the season-roll 404 measured from both sides (2026-11-02)"],
  ["clans.md", "72-82 s after the war log", "the stand-by zeroing measured at a season-final close (2026-11-02)"],
  ["clans.md", "82-92 s after its own stamp", "the closed week reaches riverracelog after its createdDate (2026-11-02)"],
  ["models/river-race.md", "went from the 404 straight to `full`", "a season roll with no matchmaking stage seen at 10 s (2026-11-02)"],
  ["players.md", "no profile changed at 10:00:00Z.", "profiles roll per player, hours after the season (three profiles, 2026-11-02)"],
  ["players.md", "result is not updated live during a season", "bestPathOfLegendSeasonResult updated only at the profile's roll (2026-11-02)"],
  ["players.md", "`trophies: 14122`, `bestTrophies: 14210`", "a climbed seasonal-trophy-road bucket starts at 14,000 (2026-11-02)"],
  // Which profile rolled when, and what it showed: a RegExp so a table reflow keeps the row's cells bound together.
  ["players.md", /\| `#20JJJ2CCRU` \(every Path of Legend result league 1 at 0, no `leagueStatistics`\) +\| `10:44:25`-`10:44:35` +\| the old month's `progress` bucket dropped/, "the s138-roll profile with no Ranked result rolled first (2026-11-02)"],
  ["players.md", /\| a second player \(carries `leagueStatistics`\) +\| `12:26:40`-`12:26:50` +\| the bucket dropped and `previousSeason` restored/, "the s138-roll leagueStatistics profile and its roll window (2026-11-02)"],
  ["players.md", /\| a third player \(played Ranked that season\) +\| `12:44:30`-`12:44:40` +\| the bucket dropped and Path of Legend rotated/, "the s138-roll Ranked profile and its roll window (2026-11-02)"],
  ["clans.md", "`+100 / +50 / -25 / -50 / -100`", "Colosseum trophyChange is graded by rank, not ±100 (60 brackets, S118-135)"],
  ["clans.md", "`collectionEndTime` and `warEndTime` are not sent", "never observed in 7,140 race payloads 2026-03..09"],
  ["leaderboards.md", "472 of 480 reads", "game-mode boards return an after cursor at limit=1000 (2026-09-11..09-25)"],
  ["locations.md", "Both clan boards stop at 1,000 with no cursor", "48 reads per board, 3 locations, 2026-09-11..09-25"],
  ["clans.md", "Ten is the whole log the endpoint serves", "riverracelog limit=20 returned the same ten weeks (observed 2026-09-25)"],
  ["players.md", "only on a win, always `+30`", "Ranked leagues 1-6 carry trophyChange on wins only (47,571 archived wins, 2026-03..09)"],
  ["players.md", "on all 397,202 league-7 participants", "startingTrophies only in Ranked league 7 (397,202 archived participants, 2026-03..09)"],
  // The in-game chat filter, from real clan-chat lines that came out masked.
  ["wiki-api-crosswalk.md", "the `&` and both flanking words are masked", "the & trigger (observed 2026-07-17)"],
  ["wiki-api-crosswalk.md", "`+821` was masked", "the +digits trigger (observed 2026-07-17)"],
  ["wiki-api-crosswalk.md", "A hyphen joining two word-parts (observed 2026-07-20)", "a hyphenated member name masked whole"],
  ["wiki-api-crosswalk.md", "`phone` (observed 2026-08-03)", "phone masked with the word before it"],
  ["wiki-api-crosswalk.md", "`edging`", "a slang-list word masked whatever the meaning (observed 2026-07-17)"],
  ["wiki-api-crosswalk.md", "Season *** ** ********", "the unexplained Season 135 blank (observed 2026-08-03)"],
  ["wiki-api-crosswalk.md", "the title takes at most 24", "the Leader Message title limit (observed 2026-09-25)"],
  ["wiki-api-crosswalk.md", "there is a 12 hour cool-down period", "Supercell's official Leader Message cooldown (Clan Roles article, read 2026-10-10)"],
  ["wiki-api-crosswalk.md", "sending is limited to **one per day**", "operator-reported Leader Message daily limit (2026-10-05)"],
  ["wiki-api-crosswalk.md", "a delivered Inbox entry had a readable subject", "Leader Message masking screenshot observation (2026-10-05)"],
  ["wiki-api-crosswalk.md", "Identical filter rules between Leader Messages and clan chat have not been established", "Leader Message filter uncertainty"],
];

// Published gameplay rules have primary-source provenance, not wire observations.
// Supercell's final shipped announcement, effective 2026-03-16.
const PUBLISHED_GAME_CLAIMS = [
  ["models/players.md", /^\| *Evolution *\| *Active Evolution *\| *Arena 3 *\|/m, "Evolution slot and Arena unlock"],
  ["models/players.md", /^\| *Hero *\| *Active Hero or Champion *\| *Arena 5 *\|/m, "Hero and Champion eligibility and Arena unlock"],
  ["models/players.md", /^\| *Wild *\| *Active Evolution, active Hero or Champion *\| *Arena 10 *\|/m, "Wild slot and Arena unlock"],
  ["models/players.md", "https://supercell.com/en/games/clashroyale/blog/news/mid-march-update/", "the dated primary source"],
  ["models/players.md", "do not establish an API array-order guarantee", "game rules do not imply API order"],
];

const failures = [];

const players = read("players.md");
for (const [id, name] of OBSERVED_GAME_MODES) {
  if (!players.includes(`| ${id} | ${name}`)) {
    failures.push(`players.md: observed game mode ${id} (${name}) is no longer documented`);
  }
}

// The other direction: every row of the "Known game mode IDs" table must be guarded above, so an ID
// added to the table cannot later be dropped without this file saying so.
const afterModeHeading = players.split(/^#+ Known game mode IDs$/m)[1] ?? "";
const tableModeIds = [];
for (const line of afterModeHeading.split("\n")) {
  if (line.startsWith("|")) {
    const id = line.match(/^\| (\d{8}) \|/);
    if (id) tableModeIds.push(Number(id[1]));
  } else if (line.trim() !== "") {
    break; // the first prose line: the table has ended, or was never there
  }
}
if (tableModeIds.length === 0) {
  failures.push('players.md: the "Known game mode IDs" heading and its table are gone');
}
const guardedModeIds = new Set(OBSERVED_GAME_MODES.map(([id]) => id));
for (const id of tableModeIds) {
  if (!guardedModeIds.has(id)) {
    failures.push(`players.md: game mode ${id} is in the "Known game mode IDs" table but not guarded here`);
  }
}

const gameModes = read("game-modes.md");
for (const [n, name] of RANKED_LEAGUES) {
  if (!new RegExp(`^\\| *${n} *\\| *${name} *\\|`, "m").test(gameModes)) {
    failures.push(`game-modes.md: Ranked league ${n} (${name}) is no longer a row of the league table`);
  }
}

for (const [file, needle, why] of [...OBSERVED_CLAIMS, ...PUBLISHED_GAME_CLAIMS]) {
  const text = read(file);
  if (!(needle instanceof RegExp ? needle.test(text) : text.includes(needle))) {
    failures.push(`${file}: lost "${needle}" — ${why}`);
  }
}

if (failures.length) {
  console.error("Observed-value guard failed:\n");
  for (const f of failures) console.error(`  - ${f}`);
  console.error(
    "\nObserved claims come from the live API; published game rules cite Supercell. If a claim is obsolete, remove it from" +
      "\ntools/docs-build/scripts/validate-observed-enums.mjs in the same commit and say why.",
  );
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${OBSERVED_GAME_MODES.length} observed game mode(s), ${RANKED_LEAGUES.length} Ranked league(s) and ${OBSERVED_CLAIMS.length} observed claim(s) and ${PUBLISHED_GAME_CLAIMS.length} published game rule(s).`,
  );
}
