# Outward

Start with a rocket engine, a test stand and $10,000. Get a satellite into orbit, turn launches into a business and decide what to send on the first flight to the Moon.

The first chapter ends when six people move into Tranquility Base.

## Play

With Node.js 22.18 or later, run the following commands.

```sh
npm ci
npm run build
```

Open **dist/outward.html** in a browser. The file includes the game, illustrations and fonts. It can run offline without a server.

Use **Test engine** to collect knowledge and **Pitch investors** to raise funds. Research appears as you encounter new problems. The clock starts on the first test and stops when you hide the tab. Click **1×** to change speed. Mission control has a reset option.

Use **Catch** at **Willow Pond** or **Blue Pond** to collect fish. **Sell** sells the whole batch: minnows pay 2× the current Pitch investors reward, and trout pay 3×. Catch several fish before selling for the best return.

Progress saves locally when the browser allows storage. Keep using the same browser and file location to resume a program. Moving the file or clearing browser data can separate you from your save.

## Development

Run `npm run check` to typecheck, test the simulation and build the offline file. The tests include an entire program from an empty save to the first crew landing. The simulation uses game time, so the tests can advance a flight without waiting for it.

- `src/game` holds the simulation, research, contracts, cargo and save format.
- `src/ui` presents telemetry, actions, research and mission history.
- `src/art` draws the range, orbital and lunar scenes in SVG.
- `src/styles` controls the layout, typography and animation.
- `src/main.ts` connects the game clock, browser storage and controls.

## Beyond the first chapter

The long-term design is a three to five hour game. Each frontier begins as a destination, becomes a launch site and eventually makes its own decisions. Automate familiar tasks as the player's attention shifts to the next problem.

| Phase | What changes |
| --- | --- |
| Liftoff | An engine test becomes a launch program. Research follows experiments, flights and the growing cost of discarded boosters. |
| The Moon | The first deliveries establish a base. Next, reduce dependence on Earth through shielding, local food, manufacturing and fuel production. |
| The Solar System | Independent settlements specialize. Route goods, negotiate authority and decide who can authorize an expedition. |
| The stars | Generations pass between messages. Choose between long voyages, robotic preparation and speculative propulsion. |
| The galaxy | Give civilizations principles for expansion. Can mission control retire while humanity continues to spread? |

The current build includes Liftoff and the opening deliveries and crew landing on the Moon. The remaining systems are planned.
