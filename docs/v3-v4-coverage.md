# V3 to V4 functional coverage matrix

Source of V3 evidence: https://test.sonal.flexbet-software.com/ (live pages plus its `/i18n/en.json` string table).

Limitation: the V3 test environment returned **0 meetings for every date offered** (14 to 18 Dec 2026), so race-level screens could not be viewed populated. Race-level sections below are derived from V3's own label keys (`predictions_race_analysis`, `ml_nonP`, `ml_disqualifie`, `final_arrival`, `ml_rapports_odds_at`, `horse.sex.*`, `horse.blinkers.*`, ...). They must be re-checked against a V3 environment with race data.

Status: Done (built, shown only when data exists), Existing (already in V4), Gap (needs data or product decision).

| V3 feature | V4 component | Display condition | Data dependency | Status |
|---|---|---|---|---|
| Race analysis (Arrivée tab) | `ArrivalPanel` analysis section | `race.analysis` present | `analysis.text`, `analysis.updatedAt` | Done (new) |
| Final arrival heading | `ArrivalPanel` | `race.arrival` present | `arrival` | Done (new) |
| Non starters (`ml_nonP`) in result | `ArrivalPanel` non-runner line | at least one `nonRunner` | `runners[].nonRunner` | Done (new) |
| Disqualified (`ml_disqualifie`) | `ArrivalPanel` badge | runner in `race.disqualified` | `disqualified[]` | Done (new) |
| Finish time and gap | `ArrivalPanel` | `race.result` present | `result[]` | Existing |
| Rapports · odds at {time} | `Rapports` header line | `race.rapportsAt` present | `rapportsAt` | Done (new) |
| Rapport not yet available | `RapportsPanel` empty state | `race.rapports` absent | `rapports` | Existing |
| Predicted order, tip updated at | `TipsPanel` header | `tip.updatedAt` present | `tip.updatedAt` | Done (new) |
| Runner analysis with 1 to 5 hearts | `TipsPanel` ratings list | `tip.ratings` non-empty | `tip.ratings[]` (n, hearts, note) | Done (new) |
| Horse sex | `RunnerFacts` row | `runner.sex` present | `runners[].sex` | Done (new) |
| Blinkers | `RunnerFacts` row | `runner.blinkers` present | `runners[].blinkers` | Done (new) |
| Corde / draw | `RunnerFacts`, `ArrivalPanel` | flat races only | `runners[].draw` | Existing |
| Non-runners in partants | `RunnerList`, `BetBuilder` | `nonRunner` | `runners[].nonRunner` | Existing |
| Latest performances | `PerformanceBoard`, `FormChips` | always | `runners[].form` | Existing |
| Race status (suspended, cancelled, finished) | `StatusBadge`, `StateBlock` | by status | `race.status` | Existing |
| Bets not open yet / race started / horses gone | not modelled | would need extra statuses | feed states not defined | Gap (needs feed spec) |
| Owner, winnings (`horse.details.winnings`) | `RunnerFacts` fields show "Not provided" | data absent | owner, earnings | Gap (needs feed field) |
| RP, joker horses (`horse.rp`, `horse.joker`) | none | unknown rules | unknown | Gap (rules unclear) |
| Predictions: PMU tips, today/tomorrow | `/pronostics` | per day | tips | Existing |
| Predictions empty state | `/pronostics` | no publication | none | Existing |
| Official Programs (PDF) | none | `no_gratuits_available` when empty | PDF list | Gap (needs source) |
| Prize pools / cagnotte | none | only when a meeting has a jackpot | jackpot per meeting | Gap (needs source) |
| Promotions | `/offres` | list non-empty | offers | Existing |
| Verify ticket | `/ticket` | always | ticket id | Existing |
| How to play, bet types, lexicon | `/guide`, `/modes` | always | static | Existing |
| Account, transactions, bonus history | `/compte` | authenticated | wallet data | Existing (bonus history to confirm) |
