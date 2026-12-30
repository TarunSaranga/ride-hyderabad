# Open work

State: 27 December 2026. Pick something, and say so in an issue so that two people do not do the same. What is guessed in the game is listed in [GUESSES.md](GUESSES.md).

## First of all: buildings that are not right yet

Accurate buildings are the [top priority](../CONTRIBUTING.md#the-top-priority-accurate-buildings). On 27 December 2026, 40 of the 49 modelled places passed `npm run accuracy`, which measures outline and height. The others:

- **Galaxy** does not match its outline (overlap 0.66, needed 0.90), and two bare frames of the building site are missing.
- **Petrol stations and Sarath City, north side** have no facts file, so the tool cannot check them.
- **Avance, Knowledge City surroundings, Sarath City east and south, Shilparamam, metro stations** pass on outline and height, but have more triangles than allowed.
- **Ordinary buildings:** the outlines are mapped, but colours, windows and balconies of most of the 16,783 are invented. If you know a street, tell us what really stands there, with your own photos.

## Most wanted

### 1. More of Hyderabad, until it is the whole city

This is what the project is open source for. Today the map is HITEC City (4.5 by 4.9 km) with the road through Kondapur and Hafeezpet to Miyapur, about 34 km² in three areas that touch each other ([AREAS.md](AREAS.md)). Next could come the neighbours, Gachibowli, the Financial District or Jubilee Hills, or a place farther away, such as Charminar or Tank Bund.

- **Say which area, and collect what belongs there:** the ten places nobody may leave out, your own photos, how the traffic behaves. This needs no code.
- **Model a place** in code, one folder each: [how to make one](../src/landmarks/README.md). A place inside today's map can go in at once.
- **Make the map able to grow.** The limits stand in `src/core/geo.ts` and `pipeline/geo.py`, and once more in `pipeline/buildings_fetch_overture.py`, `src/ui/build/mapdata.mjs` and `src/people/bake/places.mjs`. They should stand in one place. Ordinary buildings (`src/build/blocks.ts`), the meshes of flyovers (`src/ground/decks.ts`) plants (`src/veg/plot.ts`) and exact ground heights (`src/core/terrain.ts`) are loaded only round the rider since 29 December 2026. Still loaded for the whole map at the start: `roads.json`, the far models of towers and landmarks, and the one texture with all names of shops and buildings, which is full (662 of 1,574 real names have no room). **This is the step that everything else waits for.**
- **Build a section.** The city inside the ring from Miyapur to Secunderabad and Santoshnagar is divided into 51 sections, and those of one round can be built at the same time: [the list](SECTIONS.md), [the steps](NEW-AREA.md). They run on an empty Linux or Mac computer with open data.

### 2. A faster game

- **Phones first.** On simulated mobile data (12 Mbit/s) the ride begins after 30 s or more. Every megabyte and every second less counts.
- **Frames:** the slowest one percent takes 15 to 16 ms on an M4 Mac at the start and on the bridge. The goal is under 12.
- **Loading on a computer:** the first visit took 13 to 17 s on an M4 Mac until the ride begins. On 29 December a modelled visit got a third shorter (`?early=0` against without, see the [log](research/perf-log.md)); somebody with a graphics chip should time it. The goal is 8. What is left is mostly the 40 MB of files.
- **Memory:** 614 to 1,041 MB of JavaScript heap were measured. The goal is under 500.
- **Shafts of sunlight** (`src/sky/shafts.ts`, quality 2 and 3) were never timed on a graphics chip. Compare `npm run perf` with and without `?shafts=0`.

Measure before and after: `npm run perf`. The time budget of each system is in [CONTRACTS.md](CONTRACTS.md).

### 3. More side quests and fun things to do

Today there are 28 jobs, 4 time trials, 12 hidden things and 27 awards. Each is a few lines of data, a good place for a first change:

- **a new job:** `src/game/jobs.ts`, with its places in `src/game/places.ts` and what people say in `src/game/lines.ts`
- **a new time trial:** `src/game/trials.ts`
- **a new hidden thing:** `src/game/secrets.ts`
- **a new kind of fun:** races against others, a chase, festivals, cricket in a side street, a chai crawl. Open an idea first, so that we can agree on how it plays.

`node --test "tests/game-*.test.ts"` checks that every place can be reached.

## Good first tasks

No deep knowledge of the code needed.

- **Read the Telugu, Hindi and Dakhni lines.** No native speaker has read them. They are in `src/game/`, `src/people/quarrel.ts`, `src/ui/moments.ts` and, on boards and signs, `src/props/art.ts`; background in `docs/research/street/chatter.md`.
- **Report wrong names, colours and shop fronts** on streets you know. Most colours of ordinary houses, the adverts, and shop names that nobody has mapped are invented. In the sections, many names come from open lists and may stand a door or two off, or be out of date.
- **Mark the speed breakers.** None is mapped here, so all of them are guessed. Adding them to OpenStreetMap helps everybody.
- **Try it on your phone or computer** and report the device, the browser and what happened. No real iPhone or gamepad has been tried by the developers.
- **Try it on Linux or Windows** and correct the README where it is wrong.

## Rights

- **Replace shapes that were read from Apple Maps and Google Street View** with photos taken by contributors ([LICENSING.md](../LICENSING.md), "Known doubts"). One place at a time: photograph it, count storeys and bays, correct `docs/research/landmarks/<id>.json` and the model, and change the source.
- **Model the parked sedan, the cab, the loader and the player's cycle in code,** as the auto-rickshaw, the goods three-wheeler and the city bus already are (`tools/assets-vehicles-three.mjs`, `tools/assets-vehicles-bus.mjs`). Their sources can no longer be checked ([LICENSING.md](../LICENSING.md), "Known doubts").
- **Photograph a goods three-wheeler** from the front, the side and the back. Ours was modelled without one, so its cab and tray are a guess.

## Tests that fail

- `tests/build-detail.test.ts`, "every 7th building of the real city": ordinary buildings average more than 900 triangles near by.

The automatic check leaves it out by name (`.github/workflows/check.yml`). Whoever repairs it takes its name out there.

**Close to its limit:** `tests/landmark-plan.test.ts`, "riding at 14 and 25 m/s", passes again since 30 December 2026 with 478,810 of 480,000 triangles at the crossing by the tube bridge (17.435066, 78.383368). Every section within 5 km adds the far models of its landmarks there, so keep those small. Which streets the test rides also changes with every section. For more room, the places around that crossing have to become lighter: Mindspace has 58,000 triangles in detail, the guide allows 45,000.

## Places

- Two building pits (Mindspace flyover, Sarath City) are level plots behind fences.
- Deloitte: the ground is too low, and the height of the second tower is unsure. The faces of Medicover are guessed.
- HSBC, Meenakshi Tech Park and Carelon are simple shapes. The long house of MG Residency is missing.
- Inorbit: the pit of the pond is not built. Aparna lacks its white window bands.
- The mouth of Dallas Centre Road falls 12 %. The depth of its cutting is calculated, not measured.
- Something solid still stands in a lane at Bhooja, the corner of the IKEA hall, Orion, Avance, the corner of the T-Hub site, and the west gate of Cyber Gateway.
- Roads that something solid closes (`node tests/ride-scan.ts bullet`), each looked at in the game on 30 December 2026:
  - **Shut on purpose.** Gates 12 and 9 of Knowledge City lead into the basement (17.433113, 78.379483 and 17.432446, 78.380404). The two north-east gates of Knowledge Park (17.430941, 78.380182 and 17.431050, 78.380124) are private gates in OpenStreetMap as well, but no gate is drawn there: the rider stops at nothing one can see. A photo of them is missing.
  - **The map is older than the building.** At Hafeezpet station a lane of 33 m runs into the hall of 2026 (17.482904, 78.362491).
  - **A house over the lane.** In Miyapur the last 6 m of a private lane lie under an ordinary building (17.501028, 78.365690).
- No road is narrowed any more so far that one has to ride beside it (`round` in the same scan). `tests/ride-scan.test.ts` keeps it that way and names the place when a new one comes up. How the nine places of December were put right stands in the dossiers of Vega, CR Rao, the offices at the flyover, Mindspace, Nexity and the tech park, and in `pipeline/hitec_lanes.py`.
- The service lane before the tech park ends 3 m before the pier of gate 1, as on the street photos. Its real way in lies just behind that pier (17.4358, 78.3825); it needs a dropped kerb, so a new bake of that ground.
- The flyover at Malaysian Township is 7.8 m wide on Khanamet's side and 9.7 m on KPHB's. `HYD_AREA=kphb … give_way.py` gives both the same width; after that Khanamet's ground has to be baked from `polys`, or kerbs stand in the lane.
- At some joints of flyovers a barrier swings up to 4 m into the lane: `src/ground/deck.ts` measures the distance to the other direction from the nearest deck, and at a joint that is the next part of the same one. Decks marked `full` measure it right. Taking `|| !d.full` out there does it for all: 18 of these spots go (Shilpa Layout, PJR, Malaysian Township, the cable bridge), 12 slighter ones come. Each of them needs a look and a run of `tests/ride-scan.test.ts`.
- More notes for some places: `docs/handover/`.

## Behaviour

- A vehicle that the sliding rider touches from the side stops dead (`squash()` in `src/traffic/sim.ts`).
- The light of a burning vehicle falls on the ground and the smoke, not on walls and cars.
- Drivers step out beside a door that stays shut.
- At the lowest quality, dark patches show on workers' safety vests.

## Tools

- **Baking HITEC City, Kondapur and Miyapur from nothing is not written down.** Their bakes have only been run on one computer. New sections have [their own steps](NEW-AREA.md), which were tried on an empty one.
- Several tools assume macOS (`tools/*.sh` use zsh; screenshots start Chromium with Metal, see `tools/browser.mjs`).
