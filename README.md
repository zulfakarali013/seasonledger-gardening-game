# SEASONLEDGER — The Ledger Gardens of Tumbuh Vale

![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/zulfakarali013/seasonledger-gardening-game/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/zulfakarali013/seasonledger-gardening-game/reward.svg)

An entry for the make.fun bounty [Best Gardening Game](https://make.fun/bounty/best-gardening-game-20261201-2200).

**12 crops · 4 growth stages · 24 beds · 28-day years · 4 tools in hand · 5 valley folk writing orders · a Ledger that grades every bed**

Keep a garden the way a ledger is kept. You are the Keeper of the Ledger Gardens of
Tumbuh Vale: sow, water, spray and pick across four seasons of seven days, fill the
written orders of five named valley folk, and answer to **the Ledger** — a live audit
panel that counts the garden's state every frame and names its worst problem and the
exact fix, in the manner of a diagnosis: *"BED 7 WITHERS TOMORROW → FIX: water it
today (can 6/10)"*.

## What is in the garden

- **12 crops, 3 per season** — Zipbean (2 nights) to Orchard Plum and Emberroot
  (6 nights) — each with its own seed price, thirst, soil appetite, yield and price.
  A crop in its home season grows eager and sells at +30%; across the year that makes
  "what do I plant *now*?" a real decision.
- **4 growth stages on every bed**, labelled: Seed → Sprout → Growing → Ripe, drawn
  recognisably per crop, with a moisture bar, richness ticks and a letter grade.
- **Two soils that carry between days**: moisture (rain waters free, heat scorches)
  and richness (crops eat it, the hoe and compost restore it). Care is remembered per
  bed and paid back as fruit quality: Gold ×150%, Standard ×100%, Pale ×60%.
- **4 tools, one always in hand**: Watering Can, Hoe, Pest Spray, Harvest Basket —
  plus the seed pouch. The IN HAND panel always shows what you hold and what it holds.
- **Weather with an honest forecast**: sun, fair, overcast, rain, storm, heatwave and
  frost are drawn for the whole year in advance; the calendar strip shows today and
  the next three days. Storms wash aphids off; frost stops everything but winter crops.
- **Two pests**: aphids stop growth, caterpillars eat a crop backwards. Ladybirds
  sometimes help. Three dry nights wither a bed.
- **Orders and stars**: Mbak Sari, Old Bram, Pip, Sister Lotus and Captain Rye write
  orders into the Ledger with deadlines and thanks-bonuses; three stars unlock the
  premium seed shelf. Each season closes with a Ledger audit and a grade; day 28 is
  the **Harvest Festival**, when the year's book is read aloud and a new year opens.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). Move and work with the mouse; keys: **1–4** tools, **Q/E**
cycle the seed pouch, **B** the Crop Book & Shop, **N** end the day. A day also ends
on its own when the sun crosses the arc.

## Hand in

`node main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library. The four screenshots are real
renders of this game's own code, staged through its `?shot=` scenes (`shots.json`).
