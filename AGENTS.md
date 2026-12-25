# Outward

An incremental browser game about taking humanity from a rocket test stand to the stars. Read README.md for the pitch and phase plan; this file covers the implemented rules and working conventions.

## Commands

- `npm ci` — install (use `--offline`; the lockfile is vendored-friendly)
- `npm run check` — typecheck + tests + build; run before every change
- `npm run build` — produces the single offline file `dist/outward.html`
- `npm test` — simulation tests only

Node >= 22.18. The game is a single HTML file; no framework, no server.

## Implemented economy rules

- **Knowledge (KP)** comes from engine tests (manual clicks and the hired engineer's automatic tests). Every 6th test pays 4 KP.
- **Research** costs funds + KP. Each project also pays a **monthly royalty** (`royalty` field in `src/game/research.ts`), settled inside `advance()` at each 1000 ms month boundary. The engineer draws a $50/month salary until the lander exists. Royalties can take `funds` negative; there is no clamp.
- **Launch costs** (`launchCost` in `src/game/flight.ts`): test/probe flights $1,000, contracts $200 per kg of payload, lunar deliveries $75,000, crew flight $200,000. The cost is shown on the launch button and deducted only when a mission actually departs.
- **Probe flights may overdraw** — they can push funds negative because they are experiments. Contract and lunar launches require `funds >= cost`; if repeat mode can't cover the next flight it pauses with a log entry.
- **Pitch investors** earns funds per click: $250 early, $500 in the contract era, $1,000 on the Moon.
- **Pond fishing** catches minnows at Willow Pond and trout at Blue Pond. Fish stay in inventory until **Sell** sells the whole pond batch. Each fish pays 2× or 3× the current Pitch investors reward, respectively. Fishing closes after the chapter ends.
- Time scale: 1000 ms of elapsed time = 1 month = 1 real second at 1x.

## Code map

- `src/game/state.ts` — Game state, stages (`ignition` → `space` → `orbit` → `business` → `moon` → `base`), thrust/capacity.
- `src/game/research.ts` — tech catalog, costs, royalties.
- `src/game/flight.ts` — launches, mission resolution, monthly royalties tick, pitching.
- `src/game/ponds.ts` — pond and fish catalog.
- `src/game/fishing.ts` — catches, inventory sales, and fish prices.
- `src/game/catalog.ts` — contracts and lunar cargo.
- `src/game/save.ts` — save validation and old-save fish migration; funds may be negative, everything else is non-negative integers.
- `src/ui` — panel (objective/stats/actions), fishing panel, reports (research + log), telemetry (scene + readings).
- `src/styles/fishing.css` — pond controls and responsive layout.

## Conventions

- Keep files small and focused; the codebase is deliberately minimal.
- `advance(g, ms)` must stay deterministic — tests advance game time in arbitrary chunks and compare reloaded saves with `assert.deepEqual`.
- Tests in `test/program.test.ts` simulate a full playthrough to the crew landing; keep them passing when changing costs or timings. `saveUp()` waits out funding stalls via royalties.
- UI text is plain and understated; no emoji.
