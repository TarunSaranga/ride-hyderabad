# The crowd: how it works and what it rests on

System `people` (`src/people/`). Facts about the people of this area are in `street/people.md` and `street/chatter.md`; this file says how the
game uses them, which numbers are guesses, and how to connect to it.

## Files
| File | What |
|---|---|
| `sim.ts` | the people: states, groups, crossing, reactions, anchors. Pure, typed arrays, tested in node |
| `net.ts`, `world.ts` | footpath strips and crossings from the surf raster and the road graph; the crowd's view of ground, solids and lights |
| `character.ts` | who somebody is: traits, walk, errand, all from the person's seed. Pure |
| `who.ts` | `?who=1`: cards over the people near by that show it |
| `day.ts` | who is out at which hour (table of `street/people.md`), sizes of groups |
| `spots.ts` | invented gathering places from the map (bus stops, gates, shops, stations, viewpoints, shelter under decks, sweepers) |
| `links.ts` | the real things of other systems: stalls, booms, benches, shelters (`src/props/api`), lights and trains (`src/traffic/api`), marks of landmarks |
| `marks.ts` | the common form of the landmarks' marks for people and vehicles, shared with the traffic |
| `animals.ts`, `beasts.ts`, `standbeasts.ts` | dogs, cows, pigeons, crows, mynas, kites, egrets |
| `pack.ts`, `extra.ts`, `gear.ts`, `bag.ts`, `looks.ts` | bodies and clips from `public/assets/people`, clips made from them, carried things, backpack and lanyard laid on the body, clothes and their patterns |
| `life.ts` | wind in clothes, blinking, talking lips: what is worked out from the bodies while loading, who blinks and talks when, and the shader parts for both drawers |
| `render.ts`, `index.ts`, `riders.ts` | GPU skinning, level of detail, shadows; the System; bodies for the riders of the traffic |
| `astride.ts` | people on machines near by: their clip, put right in every picture (feet, hands, back, head) |
| `../bike/stride.ts` | the player on foot: the crowd's recorded walks on the player's own body |
| `converse.ts` | who speaks in a group, what kind of thing it is, what the others do and where they look. Pure |
| `gestures.ts`, `hem.ts` | recorded gestures for all bodies, a mirrored one, gestures laid over a walk; the panels under a skirt for clips made while loading |
| `local.ts` | a namaste and the sway of the head, posed by hand |
| `gait.ts` | where in each walk the left foot is in front, so that the legs keep in step when somebody changes to another one |
| `feet.ts`, `feet-shader.ts` | feet on slopes and kerbs, and feet near by that stay where they were put down: the numbers (tested in node), and the few lines of shader that use them |
| `talk.ts`, `lines.json` | what they say (135 lines of `chatter.md`, made by `bake/lines.mjs`) |
| `standin.ts` | plain figures, only when the pack cannot be read |

## Where things are
- **Footpaths** are cells 6, 7, 10 and 12 of the surf raster (0.25 m), followed along the road edges. Where there is none, people walk on the
  shoulder or the outermost 0.6 m of the road: on the left, or facing the traffic.
- **Places that draw people** (`places.json`): bus stops, stations, gates, cafes, shops from OpenStreetMap (ODbL) and Overture Places
  (CDLA-Permissive-2.0), snapshot of December 2026. Weight of each kind: guess.
- **The walk round Durgam Cheruvu** is not in the game's road graph. `bake/paths.mjs` takes it from OpenStreetMap (ODbL): one mapped track of 2,050 m. It
  comes from the south-west (its first part is up to 760 m away from the water) and then follows the southern and eastern shore at 8 to 20 m. It is in
  `places.json` as `paths`. Its width (2.6 m) is a guess. No other walk within 90 m of the shore is mapped, private and
  bridge ways left aside, so people are only there and on the cable bridge walkways.
- **Stalls, benches, booms, shelters** come from the street furniture. An invented tea circle or bus queue keeps 24 to 34 m away from a real one,
  and has no vendor.
- **Landmarks** may bring `src/landmarks/<id>/marks.ts`; the crowd finds every such file by itself. The form is in `src/landmarks/README.md`,
  "Marks". How full a mark is follows the daily curve of the place it stands in (mall, office, station, lake, bridge). Invented viewpoints
  keep 26 m away from a marked one.

## Standing places and what is solid
- A place to stand is checked against the same solids the bicycle hits, when it is given out and again every few seconds while somebody stands there, because landmarks load
  later than the crowd. A place inside something is given up for good. Sellers, sitters and leaners belong to their thing and are exempt.
- Hollow pillars and booths are drawn as thin walls; nobody in the middle touches one. `boxed()` in `world.ts` looks in eight directions: a gap under 1.15 m, or walls within 3 m all round, is an inside.
- **Raised floors** (platforms, plinths): a mark of a landmark with `y` puts people there from the start. They stay; nobody walks up, down or into a train.
- **Bus shelters** come from `world/scatter/props_places.json`, not from the loaded tiles.

## Plants
- Nobody walks where something grows. Taken from the planting itself (`src/veg/shrubs`), not from the kind of ground: every place within reach of a shrub, and the
  grass between shrubs that stand up to about 2 m apart, is a bed. That also holds on paved compounds, where the raster knows no soil.
- Walking lines are laid round shrubs and end where nothing is left beside them; crossings never lead through a planted median. Banks steeper than 0.3 are not walked.
- Potted palms and crotons are solid things and are walked round like a lamp post.
- Counted on the real map at the start and 200 other places (line within 0.5 m of a shrub over 0.3 m high, or inside a bed): 497 m of 352 km before, 12.5 m after,
  none at the start. `tests/people-spots.test.ts` keeps it so. One mapped footway (road edge 5526, near x -525, z -996) is grown over in our planting and not used.

## What goes on
- **Tea stall**: the seller lifts the kettle, pours, and hands the glass over; only then has the buyer one. **Tiffins** are packed and handed over; buyers carry them off.
- **Shutters**: at closing time the seller leaves by the side door and the customers go; in the morning he is inside before it opens. To a cart he comes on foot.
- **2 h**: a tea man with a bicycle and guards round him, near office gates: 39 of the 62 places on the list have room for him. **6 h**: a man carries milk crates from
  the kerb to a shop, at 21 of 50 places (counted with every wall of the map). guess: which gates and shops.
- **Trains and buses**: passengers come down when a train of the traffic has opened its doors, at stairs a landmark has marked (`exit`), else out of view.
  At a bus that dwells (`busesAt` of the traffic) one to four get off first, one after the other from inside the body through the front door; then those who
  wait walk to the door and in, as long as the time until it leaves is enough (guess: 45 % of them a second start to walk). Nobody appears or fades out outside the body
  (test in `people-sim.test.ts`). Up to nine wait at a shelter, under the roof and beside it: 36 of 47 shelters have all nine places, one has none (215, -908: road and bed in
  front), there they stand where `spots.ts` finds a place.
- **After a fall** the two nearest with a free way within 32 m come over, one bends down, both talk, then go on; others look on (below). Vehicles never crash into each other, so there is nothing else to come to.
- **Autos and cabs** that wait at a stand get a passenger: whoever waits for a cab there, else a walker or a pair from at most 16 m. guess: a third of a minute until somebody comes.
  They get in through its rear left door; `boarded(id, n)` tells the traffic.
- **Rain**: umbrellas, the rest hurry; shelter under flyovers. **Splash**: who stands beside the puddle jumps back and complains.

## Who they are
Everybody has a seed, and `character.ts` works out who that is. The same seed is the same person every time. All means and shares below are guesses, set so that a street
shows all kinds and nobody is a caricature.
- **Six traits**, 0 to 1, spread around a mean for the role: nerve, temper, heart, curiosity, talk, haste. They set how soon somebody jumps aside (on a footpath, at 7 m/s: the timid at 12.5 m,
  the bold at 9.8 m, medians of 24 made-up crowds), the gap they cross in, whether they complain, help, look on, greet or thank, and how fast they walk.
- **A walk of their own**: plain, bent, tired, heavy, swagger, upright, arms folded, limping, or easy (men with their hands in the pockets, women with light arms). Role, traits and the hour decide:
  swaggering takes nerve and temper, after five in the afternoon more office people are tired. Three ways of standing go with them. Whoever was hurt limps for a while.
- **An errand**: work, train, bus, cab, tea, food, shop, a seat, the view, home, or just a stroll, by role and hour. They look for the nearest place that serves it within the crowd's window, turn at corners towards it,
  stop there, and then want something else. Who wants something else passes most stalls by. Where the window has no such place they walk on as before. Some are late: they walk a fifth faster, cross in smaller gaps and stop for nobody.
- **Memory**: every horn in the back, near miss and knock adds to a grudge, stopping for somebody on the road takes some away. Whoever holds one steps aside sooner, turns round or says so, by temper.
  A walker is forgotten when they leave the window. **Sellers and guards belong to their place**: they are the same person each time you come back. After ten minutes two thirds of a grudge are gone.
- **People who know each other** (about one pair in eight, a guess) wave when they meet, or stop for up to half a minute if both like to talk: about 2.5 times a minute within 60 m in the test town.
- **After a fall** up to six of the curious come to look, from the footpath, beside the two who help. **A rider who stops** for somebody on the road gets a hand, a look or a word.
- **Small children** walk at the hand of whoever leads them. The simulation knew this before, but its two clips were missing in the pack.

Two old faults came to light with this and are gone. Somebody who turned round within three seconds, or stood still for a moment, was taken for stuck and gave up where they were going: 11 to 14 times in
28 minutes round one queue, now never. And whoever walked past a kneeling helper pushed them against the bike.

Checked in the real city for two minutes at two places: as many people as before (144 to 147, and 160 to 164), and the simulation costs the same (0.15 ms a frame in node). `tests/people-character.test.ts` keeps watch.

## How they talk
Nobody hears what a group says, but one sees it. `converse.ts` keeps one turn for each group: who speaks, to whom, and what kind of thing it is.
- **Turns**: the next one begins about 0.2 s after the last has ended. Who likes to talk (trait) speaks more often and longer, who has a temper complains more, who is curious shows things to the others.
- **It fits together**: a question goes to somebody, and that one answers: tells, nods, shakes the head or shrugs. After a joke all laugh. A complaint gets a nod, a head shaken or another complaint.
  What is shown is really there: the place of the last fall near by (for 90 s), or the player who comes by; all of them look at it, the speaker points with the arm on that side.
- **Eyes**: who listens looks at the speaker for about three quarters of the time, who speaks looks away more, above all in the first second.
- **Gestures**: sixteen, all from one actress who played them one after the other, each from a quiet stand and back to it, so any can follow any other. The men's skeleton has them in the file, `gestures.ts` lends them to
  the women while loading. Who holds a cup, a phone or a bag only nods, shakes the head or shrugs. Friends on the way gesture while they walk: the arms of a gesture over the legs of the walk, for whole rounds, so that no foot slips.
- **Waiting**: who waits looks at the watch (more often when late), puts the hands on the hips, now and then yawns (more often early and late) or stretches. Who listens stands in a way of their own, and changes it now and then.
- **Looking**: the eyes go first, the head follows, and from about 65 degrees on, or when the look stays, the chest turns too. Measured in the recordings: up to 65 degrees the chest stays, at 100 it turns 7 to 23, at 120 it turns 25 to 31.
  Chest and eyes travel to the shader in front of the point of the person's seed (`turned()` in `life.ts`), so a person still takes eight texels.
- **Dropped phones**: who jumps aside with a phone drops it, and picks it up when the danger is over.
- guess: every share and time that is not named above; the sources are at the top of `converse.ts`.
- **Local gestures**: there is no free recording of them, so `local.ts` poses two on top of the way people stand. *Namaste*: the hands come up, then together, fingers up, with a small bow. *Sway of the head*: three
  times to both sides by up to 12 degrees, for yes, fine, understood. The hand at rest is half closed and has one bone for all fingers, so the palms stay a little hollow. The hand that asks "what?" is still missing.
- **Who does what** (`hello()`, `yes()` in `sim.ts`): eight in ten greet somebody old with a namaste, six in ten of the old greet others so, three in ten of the rest, the young hardly ever: they wave. The same two greet
  the same way each time, and part as they met. Whoever carries something uses the head. Yes is a sway six times in ten, a nod otherwise, and a seller sways the head after handing something over. guess: all shares.

## Numbers
| What | Value | Source |
|---|---|---|
| People in the window (radius 90 to 150 m by quality) | up to 200 | task; day curve by `street/people.md` |
| Walking speed | the ground speed of the clip nearest to the wish of the person (men 0.86, 1.17, 1.60 m/s; women 0.78, 0.94, 1.40 at size 1) | the recordings behind the clips (ACCAD, 100STYLE) |
| Setting off | at most 2.4 m/s2, so the pace is reached within a step and a half; not for who hurries, dodges or is close to the player | guess |
| Leaning into the first step | about 5 to 9 degrees of the trunk, gone within a second; the head turns back by 0.7 of it | people lean by 7 degrees on average from the first move of the knee to the first step (Leteneur and others 2013, PMC3559329); how it follows from the push: guess |
| Leaning back in a stop | 2 to 6 degrees | guess |
| Turning on the spot | 2.4 rad/s, a quarter turn takes two steps | guess |
| Speed with the phone in hand | at most 1.4 times the speed of that clip (about 0.7 to 0.95 m/s) | guess |
| Groups | 1 to 5 | `street/people.md` |
| Gap accepted by someone who crosses | time to cross + 1 s, less for the bold | guess |
| Umbrellas in rain | 32 % | `street/people.md`: 30 %, itself an estimate |
| Women | 34 % of office workers, 50 % of families, 70 % of sweepers | `street/people.md`; sweepers guess |
| Room between bodies | 0.62 m, friends 0.54 m, at a stall 0.42 m; groups walk in file where there is no room for two | lead asked for 0.6 m; the rest choice |
| People per metre of footpath | `RATE` in `day.ts`, by kind of place | guess, tuned to the totals of `street/people.md` |
| Patterned tops | about half of the office shirts (checks, stripes), a third of T-shirts (hoops, a band), a third of plain kurtas (prints) | guess; `street/people.md` names them without shares |
| Backpack | 45 x 30 x 14 cm | guess, a usual laptop backpack |
| Dogs near by | up to 7, chase only two-wheelers, for some metres | guess |
| Neighbours and friends | never in the same top, and in another body where one is left | choice |
| Delivery men on foot | 15 % keep the helmet on, 60 % carry a bag | guess |
| Road helmets of the traffic's riders (`helmet.ts`) | half with a dark visor; black 45 %, then grey, white, red, blue, few loud ones | guess |
| Turning the clock by more than 0.5 h | all people are placed anew at once | choice |
| Helpers after a fall | the two nearest with a free way within 32 m of where the bike will come to rest; run at up to 4.2 m/s, bend down 2.2 to 3.2 s, talk 1.8 to 3 s | choice; speeds guess |
| Who complains about a stall | only its vendor, within reach | choice |
| On a bridge | people stay 0.5 m either side of the footpath's middle line and only visit places on their own side | walkway 1.8 m wide with rails on both edges (`decks.json`, `cable-bridge/frame.ts`) |
| Blinks a minute | women 19, men 11; half as many again while talking | Sforza and others 2008, https://pubmed.ncbi.nlm.nih.gov/18565090/ ; talking: guess |
| One blink | 76 ms down, about 0.3 s in all; one in eight is double | Kwon and others 2013, https://pmc.ncbi.nlm.nih.gov/articles/PMC4043155 ; share of the times and doubles: guess |
| Lips in talk | 4 to 5.2 syllables a second, phrases of 1.6 to 3 s with a rest between them | 2 to 7 a second: Chandrasekaran and others 2009, https://pmc.ncbi.nlm.nih.gov/articles/PMC2700967/ ; the rest guess |
| Wind in clothes | a free end is blown aside by up to 0.3 m, half of that at 2.5 m/s; ripples up to 5 cm. Sarees and long skirts 100 %, lungi and abaya 68 %, kurtas 47 %, shirts worn outside 26 %, trousers, sleeves and tucked shirts 20 % or less | guess, by eye |
| Knocked down above | 3.6 m/s relative speed, else a stumble | guess |

## On machines
The clips of riders, pillions, drivers and passengers hold one pose for each kind of machine. Within 42 m (up to 64 people a picture) that pose is taken as it is and put right each time (`astride.ts`), fading to the plain clip over
the last 8 m; the finished bones go into the table that limp bodies use, so the shaders are the same. What they do is decided in `src/traffic/posture.ts`:
- **At a stop** the left foot goes down for four in five, else the right one or both; the machine leans to that side. The foot lies on the road as it is there (slope, spring, lean); if the leg is too short, the heel comes up. Some rest the left hand on the thigh.
- **Bars** turn up to 24 degrees near by, and the hands with them (further off up to 7 to 21 degrees by speed, because plain clips do not follow). Who waits lets them drop to one side now and then.
- **Eyes** go to the signal, the dials, the mirror, whoever stands beside, and you. Before somebody pulls out they look over that shoulder. In a bend they look where they are going.
- **Two on one machine** talk in bouts, seldom above 7 m/s.
- guess: all these shares and times.

Measured in node on 240 stops: ball of the foot at most 2.1 cm off the road, legs too short by at most 2.9 cm; heads turn 7 degrees a second on the move and 10 at a stop. 4.5 µs a person, so 0.3 ms with all 64.

## You on foot
Off the bike the player stands, walks, jogs and runs with the same recordings as the men in the street (`src/bike/stride.ts`). The player's body has their skeleton, so the turns fit as they are; `feet.ts` holds the feet, on kerbs and slopes too.
How fast you go and how the keys feel is decided in `src/bike/onfoot.ts` and has not changed. Until the crowd's file is loaded, in the air, and with the bat or the fists in action, the old worked out pose takes over; `?stride=0` keeps it all the time, to compare.
- **Time goes unevenly.** A recording moves on by the distance covered, but a runner's body slows down when a foot lands and speeds up when it pushes off. So the recording runs as fast as the foot that carries wants it at that moment, and the foot stays on its spot.
- **Setting off** begins with one leg on its way past the other. **Stopping** from a run takes the step to its end; below 1.9 m/s the other foot comes down beside it. A spring (ready after about 0.3 s) mixes the two, so tapping a key does not jerk.
- **Backwards and sideways** (first person): backwards the walk and the jog are played in reverse; sideways the legs go where you go, the hips turn half of the way and the back turns the rest.
- **On top**: leaning into a start, a stop and a bend, knees that take a drop, the head turned to where the camera looks, other ways of standing after 9 s.
- In first person the arms of the old pose stay: a runner's fists would fill the picture.
- guess: how far the body leans, how quickly one walk becomes another, how high a runner's hands go.

How far the foot that carries slides, cm for each second (`tests/bike-stride.test.ts`, level ground, 30 December 2026):

| | worked out | recorded |
|---|---|---|
| walking | 13 | 0.3 |
| jogging | 17 | 1.4 |
| running, straight and in a bend | 14 to 22 | 0.5 |
| turning back | 83 | 1.8 |
| backwards, sideways (first person) | 13 to 16 | 1.5 |
| stopping from a jog, from a run | 29, 48 | 2 |

15 µs a picture in node, 10 ms once to unpack the recordings.

## Feet
A walk clip is moved on by the distance walked, not by time: `phase += metres / (clip speed x size x length)`. Falls and trips move the hips by up to
2.9 m; `extra.ts` takes that way out of the frames and the simulation moves the person along it, so walls count and nobody snaps back.
The recorded jog is corrected when it is loaded (`calm()`): the women's standing foot hung about 5 cm over the ground, one hand rose above the shoulder, and
the ground speed is now that of the planted foot (men 2.57, women 2.34 m/s). One frame of the push-off still dips 2.6 cm into the ground.

**One walk each, in step.** A person picks a walk by the speed they mean to go and keeps it until they are more than half as fast again as its recording. In between, speed changes the step and not the clip:
who goes slower than the recording is drawn between the walk and the way they stand, so steps get shorter and slower together, and `phase` counts the shorter steps. That share changes quickly while one leg passes the
other and hardly while the feet are apart, where it would push the standing foot along the ground. If somebody does change (walk to phone, walk to run), the new clip starts with the same leg in front (`gait.ts`).
- **Stopping**: the leg in the air is put down first, and the body goes the rest of that step with it. **Starting**: from the stand into the first step, no faster than the leg can follow.
- **Near by** (26 m, times the factor of the quality) `feet.ts` also holds the foot that carries: it stays on its spot, up to 16 cm and 50 degrees from where the clip has it. Whoever stands and turns keeps both feet down until the legs are twisted, then puts one after the other round.
- Starts, stops and turns are made from the recorded walks and stands this way. They are not recordings of their own: the free sets have no everyday turn on the spot (ACCAD's are from a fighting stance).

How far the foot that stands slides, cm/s, in the city near (-60, 255), 30 December 2026. It is the speed of the stillest joint on the ground:

| | before | now | now, near by |
|---|---|---|---|
| walking straight on | 8.6 | 4.8 | 0.8 |
| the same, slower than the recording | not used before | 9.7 | 2.7 |
| changing to another walk | 107 | 22 | 4.9 |
| starting | 57 | 31 | 11 |
| stopping | 61 | 57 | 13 |
| turning while walking | 33 | 25 | 11 |
| turning on the spot | 15 | 18 | 2.4 |

Changes of walk: 21 a minute for each walking person before, about 2 now. `tests/people-gait.test.ts` keeps watch over this.

**Slopes and kerbs** (`feet.ts`). The clips know only level floors and a person has one height. For people within 36 m (times the factor of the quality) each foot gets the height
and tilt of the ground under it: the knee bends, the body comes down until the lower foot reaches, saree and kurta follow the knees. The shader adds these turns and shifts of the leg
bones to the finished pose, from a small table (96 people); who needs none keeps the clip as it is.
- A foot in the air knows from its clip where it will come down. It rises early to get onto a kerb and stays up long to get off one. If the edge would lie under the shoe, the step gets up to 5 cm longer or shorter.
- The game's ground knows kerbs in squares of 25 cm, whose edge is 8 cm (median) and 21 cm (worst tenth) off the drawn one, measured at 321 places round (-60, 255). For feet, `tread()` lets the 4 x 4 squares round a point vote: 4 and 8 cm.
- Not for who sits, lies, gets off a bus or stands on a raised floor. More than 45 cm up or down is a wall or a drop, no step (guess); a foot tilts by 45 % at most (guess).
- In the tests, on a slope of 12 %, the standing foot of a walker was up to 3.6 to 7.2 cm off the ground (by clip, up and down the slope) and is at most 1.2 cm off now; at a kerb of 17 cm the body moved up at 2.4 m/s and now at 0.5 to 1.2.
- Main thread: 0.12 ms a picture for 45 people in reach, 0.14 ms for 60 (29 December 2026, software-drawn browser on a cloud machine). The cost on a graphics chip is not measured.

## Drawing
- One data row per person (8 texels), one animation texture, one atlas. Near people: one instanced draw per body and level. Far people, carried
  things and shadows: one shared draw each that pulls triangles in packets of the index buffer, so the number of draws does not grow with the number
  of bodies.
- There are no picture impostors: the coarsest body has about 470 triangles, still walks, and costs less than the switch to a card would show.
- Patterns on cloth are computed in the shader from the place on the body in its rest pose (`WEAVES`, `cover()` in `looks.ts`), averaged over the pixel, so stripes
  do not shimmer. One shader text
  (`render-next.ts`) draws people, riders and animals; on WebGL2 the older one (`render.ts`) stays until the new one has been looked at there (`?cloth=0`, `?cloth=1` choose by hand).
- Light spreads in skin (`scatter.ts`): the edge between light and shade is softened by how far red, green and blue travel in skin against how round the body is there (`bend.ts`, worked out once at the start), and ears and fingers let light from behind through. Walkers, riders and the player share it. `?cut=skin` shows people without it.
- The baked occlusion in the pack is 0 on the throat under every collar. The shader lifts it to at least 0.45 on skin and 0.2 elsewhere, or there is a black hole in the shade.
- Carried things (`gear.ts`) are laid out in the pose of the clip they belong to and taken back to the rest pose, so phone, cup and umbrella sit in the hand.
  The shopping bag hangs plumb from the grip whatever the arm does (`plumb()`, a bit in the zone byte of its vertices).
- Clothes move in the wind of `ctx.env` with the gusts of the leaves, at every distance and in the shadow. How loose a point hangs is worked out from the bodies when they
  are loaded (`enliven()` in `life.ts`, by connected pieces of cloth) and sits in the spare byte of the vertex. Points move away from the middle of the body and not along their
  normals: the two sides of a pleat face opposite ways and went through each other.
- Eyes and lips move only at the finest level (a person about 250 pixels tall or more), the only one with eyeballs. The eye and mouth openings are found as the open edges of the skin. The lid is
  painted on the eyeball; the jaw takes the lower lip and the chin down; teeth and a dark mouth are 36 triangles behind the lips. Before, the sky showed through a gap between some lips.
- `?cut=wind` and `?cut=faces` leave either out, to compare. `node tests/people-wgsl.mjs` builds the WebGPU shaders without a browser and shows what each adds.
- A sleeping dog that hears something lifts its head (`wake()` in `extra.ts`, 13 cm) before it turns it, so the head does not go through the body.

## Debug
`?who=1` shows for the six people near by who they are, what they are out for, their traits, and what they hold against you or like you for. `?people=lineup` puts bodies and clips in rows. `?beasts=0` leaves the animals out. `?feet=0` leaves the feet as the clip has them. `?skip=people` turns the system off.
In the console: `(await import('/src/people/index.ts')).crowd`, `.animals`, `.spots`.

## Measured (24 December 2026, `npm run perf -- --ab skip=people`, exclusive slot, other agents' work on the machine)
| Route | | p50 / p95 / p99 ms | GPU ms | draws | triangles | main thread of people |
|---|---|---|---|---|---|---|
| hitec | with | 6.5 / 16.3 / 24.1 | 8.33 | 198 | 2.416 M | 0.16 ms |
| hitec | without | 6.3 / 16.2 / 23.8 | 9.18 | 186 | 2.325 M | |
| mindspace | with | 6.1 / 14.3 / 17.6 | 7.17 | 238 | 2.360 M | 0.13 ms |
| mindspace | without | 5.2 / 14.1 / 21.6 | 7.43 | 227 | 2.202 M | |

Main thread, draws (+11 to +18) and triangles (+91k to +158k) are inside the budget. The GPU numbers are lower with people than without in both
pairs above and were 1.1 ms higher in an earlier one: the noise is larger than the cost, so the 0.5 ms GPU budget is neither proven nor broken.

### The shared shader, compiled one by one (`coldt.mjs --each 120`, both runs with `beside=1`)
| | people | people-far | sum | programs |
|---|---|---|---|---|
| before | 450, 446 ms | 541, 504, 499 ms | 2,440 ms | 5 |
| shared | 478 ms | 574 ms | 1,052 ms | 2 |

Frame time at the start, one pair, before and shared: p50 6.7 and 7.2, p95 17.1 and 17.0, p99 25.3 and 26.5, GPU 8.70 and 8.95 ms. Seven other runs of this route without it on the same evening
lay between 5.5 and 6.7 (p50) and 7.8 and 8.7 ms (GPU). One pair does not rule out a small cost.

### Long frames on a ride (node, real map, 60 s at 14 m/s, smallest of three runs)
Working out the footpaths of streets that come near: 7.1 ms at worst with up to three streets at once, 2.4 ms after the first few frames with one side of one street every other frame.
