# Clash Royale API – Cards Endpoints

Base URL: `https://api.clashroyale.com/v1` Auth: Bearer token in `Authorization` header

Gameplay context: use [wiki-api-crosswalk.md](wiki-api-crosswalk.md#cards-levels-evolutions-heroes-and-tower-troops),
[recipes/normalize-card-levels.md](recipes/normalize-card-levels.md), and
[recipes/interpret-evolution-level.md](recipes/interpret-evolution-level.md) when translating card catalog data into
game concepts.

---

## Endpoints

### GET /cards

Get the full list of available cards in the game.

**Query:** Official Swagger lists `limit`, `after`, and `before`. In live March 2026 tests, those parameters were
ignored rather than applied, and the endpoint returned the full card catalog.

**Returns:** `Items` object with two arrays:

- `items` — 123 standard cards (troops, spells, buildings), observed 2026-09-08
- `supportItems` — 4 Tower Troops

**Standard card shape (`items`):**

```json
{
  "name": "Knight",
  "id": 26000000,
  "maxLevel": 16,
  "maxEvolutionLevel": 3,
  "elixirCost": 3,
  "iconUrls": {
    "medium": "https://api-assets.clashroyale.com/cards/300/...",
    "heroMedium": "https://api-assets.clashroyale.com/cardheroes/300/...",
    "evolutionMedium": "https://api-assets.clashroyale.com/cardevolutions/300/..."
  },
  "rarity": "common"
}
```

**Support card shape (`supportItems`):**

```json
{
  "name": "Tower Princess",
  "id": 159000000,
  "maxLevel": 16,
  "iconUrls": { "medium": "https://api-assets.clashroyale.com/cards/300/..." },
  "rarity": "common"
}
```

Support items lack `elixirCost` and `maxEvolutionLevel`.

**Rarity → maxLevel mapping (observed):**

This is the API's rarity-relative upgrade scale, not a universal cross-rarity power scale. Higher-rarity cards have
fewer API level steps, but all rarities still top out at the same effective end-state when normalized.

| Rarity    | maxLevel |
| --------- | -------- |
| common    | 16       |
| rare      | 14       |
| epic      | 11       |
| legendary | 8        |
| champion  | 6        |

**Normalized interpretation:**

- `common`: API levels `1-16` -> normalized `1-16`
- `rare`: API levels `1-14` -> normalized `3-16`
- `epic`: API levels `1-11` -> normalized `6-16`
- `legendary`: API levels `1-8` -> normalized `9-16`
- `champion`: API levels `1-6` -> normalized `11-16`

Equivalent conversion from API `level` to normalized level:

- `common`: `normalized = level`
- `rare`: `normalized = level + 2`
- `epic`: `normalized = level + 5`
- `legendary`: `normalized = level + 8`
- `champion`: `normalized = level + 10`

All five rows are one rule, and the rarity-independent form is what to implement:

`normalized = level + (16 - maxLevel)`

It uses the card's own `maxLevel` rather than a rarity lookup, so it survives a new rarity or a cap change without a
code edit, and it applies unchanged to `supportCards` / `supportItems`. Tower Troop caps are rarity-relative too: all
nine catalog captures, May-September 2026, held one common at `maxLevel` 16, one epic at 11 and two legendary at 8. The
offset is the same for `level` and `maxLevel`, so "N levels from max" is invariant under the conversion.

**iconUrls variants:**

- `medium` — always present on all cards
- `heroMedium` — present on Hero-capable cards in live March 2026 sampling
- `evolutionMedium` — present on Evo-capable cards in live March 2026 sampling

**Observed interpretation for player-facing UX:**

- `maxEvolutionLevel=1` has only been observed on cards with `evolutionMedium` and no `heroMedium`
- `maxEvolutionLevel=2` has only been observed on cards with `heroMedium` and no `evolutionMedium`
- `maxEvolutionLevel=3` has only been observed on cards with both `heroMedium` and `evolutionMedium`
- This strongly suggests:
  - `1` => Evo-capable
  - `2` => Hero-capable
  - `3` => Evo + Hero capable
- This mapping is inferred from live API payloads. It is suitable for player-facing interpretation, but it does not
  prove slot-based activation behavior in decks.
- Player-facing output should prefer `Evo`, `Hero`, and `Evo + Hero` instead of raw numeric `evolutionLevel` wording.

**ID ranges (observed):**

- `26000xxx` — troops
- `27000xxx` — buildings
- `28000xxx` — spells
- `159000xxx` — Tower Troops (supportItems)

---

## Error Codes

| Code | Meaning                                 |
| ---- | --------------------------------------- |
| 400  | Bad parameters                          |
| 403  | Auth failure / insufficient token scope |
| 404  | Not found                               |
| 429  | Rate limit exceeded                     |
| 500  | Server error                            |
| 503  | Maintenance                             |

Observed error bodies are usually `{ reason, message? }`. This endpoint ignored `limit=0` in March 2026 testing and
still returned the full catalog. `type`/`detail` were not observed.

---

## Agent Notes

- Global catalog endpoint — not player-specific. Use `/players/{playerTag}` for a player's collected cards with levels.
- `items` vs `supportItems`: Tower Troops (cards that replace/augment crown towers) are in `supportItems`; everything
  else is in `items`
- Pagination parameters appear to be ignored — `/cards?limit=1`, `/cards?after=...`, and `/cards?before=...` still
  returned the full catalog in March 2026 testing
- `maxLevel` is the rarity-relative API cap, not a normalized universal cap. Example: champions report `maxLevel: 6`,
  which corresponds to normalized level 16 at full upgrade.
- `maxEvolutionLevel` is optional. In two independent live catalog captures on 2026-09-08, 55/123 standard cards carried
  it: 38 Evo-only (`1`), 13 Hero-only (`2`), and 4 Evo + Hero (`3`); the other 68 omitted the field.
- `maxEvolutionLevel` is a bit field (bit 1 = Evo, bit 2 = Hero; `3` = both), not an ordinal. The icon assets
  corroborate it exactly: in a live capture on 2026-09-09, all 123 standard cards matched — `evolutionMedium` present
  iff bit 1 set (42 cards), `heroMedium` present iff bit 2 set (17 cards), the 68 cards without the field carrying
  neither asset — with no exceptions
- No `paging` object is present in responses

---

## Cards Required to Upgrade

The CR API does **not** expose how many copies of a card are required to advance from level N to N+1. The
`/players/{playerTag}` `cards` array reports a `count` (copies the player has stockpiled), but no `cardsRequired` field.
To compute "is this player ready to upgrade this card right now," you must apply the public game table below.

Source: <https://clashroyale.fandom.com/wiki/Cards> (Cards Required Per Level table). These are stable game-data values
that change only with level-cap updates (~yearly cadence).

**Verified: 2026-04-25** — re-check the wiki when Supercell raises the level cap.

The list index is the count required to go from API level `N+1` to `N+2`, where `N` is the 0-indexed position. So
`common[0]` is the cost of the first upgrade (level 1 → 2).

| Rarity    | API levels (start → max) | Cards required, per upgrade step                                         |
| --------- | ------------------------ | ------------------------------------------------------------------------ |
| common    | 1 → 16                   | 2, 4, 10, 20, 50, 100, 200, 400, 800, 1000, 2000, 5000, 5000, 5000, 5000 |
| rare      | 1 → 14                   | 2, 4, 10, 20, 50, 100, 200, 400, 800, 1000, 1500, 2000, 2000             |
| epic      | 1 → 11                   | 4, 10, 20, 50, 100, 200, 400, 800, 1000, 1250, 1500                      |
| legendary | 1 → 8                    | 2, 4, 10, 20, 40, 80, 100, 100                                           |
| champion  | 1 → 6                    | 5, 10, 20, 50, 100                                                       |

**The epic and legendary rows each hold one value too many** (noticed 2026-12-27): 1 → 11 is ten steps and the epic row
lists eleven counts; 1 → 8 is seven steps and the legendary row lists eight. Which count is wrong is not known, so do
not total or index those two rows until they are read again from the wiki. The other three rows have the right number.

(API levels are rarity-relative — see the normalization table earlier in this doc. A "common" maxes at API level 16, a
"rare" at 14, etc., and they all reach normalized level 16.)

The API does not expose this table directly. Implementations that need upgrade-readiness logic should keep this data in
their own game-data layer and re-check it when Supercell raises the level cap.
