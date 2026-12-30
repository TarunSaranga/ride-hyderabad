// The crowd as pure data: who is where, what they are doing, which clip plays. No three.js and no DOM, so node can test it.
// Everything lives in typed arrays and nothing is allocated while it runs. People think 5 to 20 times a second depending on
// how near they are; they move and animate every frame.
import { Net, beyond, isRoad, walkable, type NetWorld, type Pt, type Strip } from './net.ts'
import type { Blow } from './limp.ts'
import type { Thrown } from '../traffic/api.ts'
import { PLACE, PLACES, RATE, ROLE, busy, party, role, women } from './day.ts'
import { MOVE, SIGN, begin, gaze, next, part as shows, type Group, type Turn } from './converse.ts'
import { AIM, MOOD, TRAIT, TRAITS, WAY, WAY_PACE, aim, known, meanHaste, part, tardy, traits, way, type Memory } from './character.ts'

export const MAXP = 220
export const ST = { OFF: 0, WALK: 1, PATH: 2, WAIT: 3, AT: 4, DODGE: 5, FALL: 6, HELP: 7, SCATTER: 8, FOLLOW: 9, /** a driver who has a row with the player: quarrel.ts thinks */ ROW: 10 } as const
/** Clips by meaning. The renderer maps them to what the asset pack has and fills in length and ground speed. */
export const CLIP = {
  IDLE: 0, IDLE2: 1, WALK: 2, WALK_F: 3, STROLL: 4, JOG: 5, RUN: 6, TALK: 7, LISTEN: 8, PHONE: 9, PHONE_WALK: 10, CALL: 11, CHAI: 12, SERVE: 13, GUARD: 14, SIT: 15,
  STOP_HAND: 16, JUMP_BACK: 17, STUMBLE: 18, FALL: 19, DOWN: 20, GETUP: 21, ANGRY: 22, WAVE: 23, CHEER: 24, SELFIE: 25, SWEEP: 26, HELP: 27, LEAN: 28, LAUGH: 29, POINT: 30, CARRY: 31, BRISK: 32, CALL_WALK: 33, LOOK_OUT: 34, EAT: 35, UMBRELLA: 36, UMBRELLA_WALK: 37, /** a vendor's work: tea from high up, something handed over, a parcel made */ POUR: 38, GIVE: 39, PACK: 40, /** glass in hand, listening */ HOLD: 41, /** a grown-up's left hand and a small child's right one, held still where they meet */ WALK_LEAD: 42, WALK_HAND: 43,
  /** walks and stands of their own: character.ts */ WALK_OLD: 44, WALK_TIRED: 45, WALK_HEAVY: 46, WALK_SWAGGER: 47, WALK_PROUD: 48, WALK_FOLD: 49, WALK_LIMP: 50, WALK_EASY: 51, IDLE_OLD: 52, IDLE_TIRED: 53, IDLE_PROUD: 54,
  /** gestures, played once from a quiet stand and back to it: gestures.ts */ SHRUG: 55, NO: 56, NOD: 57, ASK: 58, TELL: 59, SCOLD: 60, PLEAD: 61, VAST: 62, /** over there: to the left, to the right */ THERE: 63, THERE_R: 64, /** get lost! */ FLICK: 65, /** looks at the watch */ WATCH: 66, YAWN: 67, STRETCH: 68, /** bends down for something */ PICK: 69,
  /** hands on the hips */ HIPS: 70, /** talks with the hands on the way, for one round of the clip */ WALK_TELL: 71, WALK_ASK: 72,
  /** posed, not recorded: local.ts */ NAMASTE: 73, /** the head sways from side to side: yes, all right */ WOBBLE: 74,
} as const
export const CLIPS = 75
export const ACT = { STAND: 0, CIRCLE: 1, CHAI: 2, PHONE: 3, CALL: 4, BUS: 5, CAB: 6, GUARD: 7, VENDOR: 8, SIT: 9, SELFIE: 10, LEAN: 11, SWEEP: 12, SHELTER: 13, CUSTOMER: 14, QUEUE: 15, EAT: 16, MILK: 17, /** at the kerb, about to cross with the others */ KERB: 18, /** has met somebody they know */ GREET: 19, /** looks at somebody who has fallen */ GAWK: 20 } as const
/** what a helper is doing, in `act` */ const AID = { COME: 90, BEND: 91, TALK: 92 } as const
/** What is sold at a stall: decides what the vendor's hands do. */
export const SELLS = { GOODS: 0, TEA: 1, FOOD: 2 } as const
export const SAY = { NEAR: 0, HIT: 1, FOOTPATH: 2, HORN: 3, HELP: 4, SPLASH: 5, CHEER: 6, VENDOR: 7, STALL: 8, WHISTLE: 9, CROSS: 10, RAIN: 11, /** to a rider who let them cross */ THANKS: 12, /** to a rider they remember, with anger or without */ AGAIN: 13, KNOWN: 14 } as const
/** Things carried or worn that are drawn apart from the body. */
export const GEAR = { UMBRELLA: 1, PHONE: 2, CUP: 4, BAG: 8, BACKPACK: 16, BROOM: 32, LANYARD: 64, HELMET: 128, /** a milk crate in both hands */ CRATE: 256 } as const
export const ANCHOR = { TEA: 0, BUS: 1, GATE: 2, CART: 3, SEAT: 4, VIEW: 5, SHELTER: 6, CAB: 7, SWEEP: 8, QUEUE: 9, /** crates carried from the kerb to a shop */ MILK: 10, /** a kerb where people gather and cross together */ CROSS: 11 } as const
export interface Anchor {
  kind: number; x: number; y: number; z: number; /** facing of the thing, radians, 0 north, clockwise */ h: number; place: number; cap: number
  /** x, z, facing, act per place to be */ slot: Float32Array; who: Int16Array; on: boolean; /** 0..1: how busy it is at this hour, times its own mood */ full: number; mood?: number; busAt: number; /** a floor above the ground (platform, plinth): whoever stands here belongs here, nobody comes up or goes down */ raised?: boolean; /** people it ought to have now */ need?: number; /** SELLS */ sells?: number; /** a real stall that is open: somebody sells there whatever the hour */ manned?: boolean; /** guards and drivers round a night tea man: how many, whatever the hour */ crew?: number; /** the bus that stands here: front door (outside), direction into the bus, how many still get off and when the next one does */ bus?: { x: number; z: number; ix: number; iz: number; off: number; t: number; look: number }; /** the seller's way out, x, z and flag (2: a narrow door) per point, from the counter outwards */ out?: number[]; owner: string
  /** only people of this ROLE */ ro?: number; /** since when somebody waits here; until when the kerb stays empty */ since?: number; rest?: number
  /** the way across: points x, z, flag as in Net.cross, how many, the strip over there and the distance along it, the node and road of the light */ over?: { way: Float32Array; n: number; to: number; s: number; node: number; edge: number }
}
/** A way in or out of the visible world: gate, metro stairs, mall door. People come out of it and vanish into it. */
export interface Door { x: number; y: number; z: number; place: number; w: number; queue: number; next: number; owner: string; /** a door or stairs one can see: people may step out of it in plain view */ real?: boolean }
export interface SimWorld extends NetWorld {
  /** raised slabs that are not in the ground's data: middle, direction one looks, half width and depth, height */ pads?: { x: number; z: number; h: number; w: number; d: number; up: number }[]
  /** inside a pillar, a hollow wall or a booth: solid all round, though no wall touches a body in the middle */ boxed?(x: number, y: number, z: number): boolean
  /** surface under one's feet, decks included */ under(x: number, y: number, z: number): number
  /** pushes a circle out of walls, posts and stalls; writes the shift to out[0..1] and returns true if anything touched */ push(x: number, y: number, z: number, r: number, out: Float32Array): boolean
  /** what the lights at a node say to people crossing arm `edge`: 1 walk, 2 traffic runs, 0 no light or unknown */ signal(node: number, edge: number): number
  /** how much each kind of place is felt at a point, 0..1, into out[PLACES] */ feel(x: number, z: number, cls: string, bridge: boolean, out: Float32Array): void
}
/** The rider and the camera, copied in once a frame. */
export interface Rider { x: number; y: number; z: number; vx: number; vz: number; speed: number; heading: number; crash: boolean; free: boolean; /** on foot */ foot?: boolean; cx: number; cz: number; fx: number; fz: number; /** where the rider's body is after a fall; the machine without it */ bx?: number; bz?: number }
/** Real bodies for those who are hit: limp.ts, joined on by index.ts. */
export interface Body { fling(i: number, hit: Blow, down: boolean): boolean; thrown(i: number, t: Seated, hit: Blow): boolean; /** moves them; true once they stand */ step(i: number, dt: number): boolean }
/** Same as Thrown in src/traffic/api.ts */ export type Seated = Thrown
export interface SimOpts { max: number; radius: number; seed?: number }

const OUT = [0.8, 1.5, 2.4], EDGE = [0.6], BOTH = [1, -1], ONE = [1] // roundBeds()
/** other places beside and behind the first one of a group that poses, m */
const BESIDE: readonly [number, number][] = [[0.62, 0.1], [-0.62, 0.1], [0.3, 0.85], [-0.3, 0.85], [0.95, 0.75], [-0.95, 0.75], [1.24, 0.2], [-1.24, 0.2], [0, 1.4]]
const TAU = Math.PI * 2, wrap = (a: number) => a - TAU * Math.round(a / TAU), HASH = 1024, HC = 2.5
/** m/s by role: docs/research/street/people.md, men 1.25, women 1.18, over 60 0.95, with a child 0.90, joggers 2.2 to 2.8 */
const speedOf = [1.24, 1.26, 1.22, 0.9, 1.0, 1.35, 2.5, 0.95, 1.0, 1.1, 0.95, 1.05, 1.1, 1.18]
const GAIT_M = [CLIP.WALK, CLIP.STROLL, CLIP.BRISK], GAIT_F = [CLIP.WALK_F, CLIP.STROLL, CLIP.BRISK]
/** How somebody stands who has just stopped walking like this. Who goes slower than the recording is drawn in between the two, with shorter steps. */
const STANDS = new Int8Array(CLIPS).fill(-1); for (const [a, b] of [[CLIP.WALK, CLIP.IDLE], [CLIP.WALK_F, CLIP.IDLE], [CLIP.STROLL, CLIP.IDLE], [CLIP.BRISK, CLIP.IDLE], [CLIP.PHONE_WALK, CLIP.PHONE], [CLIP.CALL_WALK, CLIP.CALL], [CLIP.UMBRELLA_WALK, CLIP.UMBRELLA],
  [CLIP.WALK_OLD, CLIP.IDLE_OLD], [CLIP.WALK_TIRED, CLIP.IDLE_TIRED], [CLIP.WALK_HEAVY, CLIP.IDLE], [CLIP.WALK_SWAGGER, CLIP.IDLE], [CLIP.WALK_PROUD, CLIP.IDLE_PROUD], [CLIP.WALK_FOLD, CLIP.IDLE], [CLIP.WALK_LIMP, CLIP.IDLE], [CLIP.WALK_EASY, CLIP.IDLE], [CLIP.WALK_TELL, CLIP.IDLE], [CLIP.WALK_ASK, CLIP.IDLE]]) STANDS[a] = b
/** Clips that are over after one time, and end as they began: quietly standing. They come in and go out a little softer. */
const ONCE = new Uint8Array(CLIPS); for (let k = CLIP.SHRUG; k <= CLIP.PICK; k++) ONCE[k] = 1; for (const k of [CLIP.LAUGH, CLIP.NAMASTE, CLIP.WOBBLE]) ONCE[k] = 1
/** Does a group stand in a circle for this? Who greets or looks at something has the others beside them. */ const circles = (act: number) => act !== ACT.SELFIE && act !== ACT.LEAN && act !== ACT.PHONE && act < ACT.GREET
/** Walks with free arms that somebody leaves for a while to gesture. */ const CHATTY: number[] = [CLIP.WALK, CLIP.WALK_F, CLIP.STROLL, CLIP.BRISK, CLIP.WALK_SWAGGER, CLIP.WALK_PROUD, CLIP.WALK_EASY]
const told = (c: number) => c === CLIP.WALK_TELL || c === CLIP.WALK_ASK
/** things in the hand with which nobody gestures */ const FULL = GEAR.CUP | GEAR.PHONE | GEAR.CRATE | GEAR.BROOM | GEAR.UMBRELLA | GEAR.BAG
/** The walk and the stand that go with a WAY. */
const OWN = [-1, CLIP.WALK_OLD, CLIP.WALK_TIRED, CLIP.WALK_HEAVY, CLIP.WALK_SWAGGER, CLIP.WALK_PROUD, CLIP.WALK_FOLD, CLIP.WALK_LIMP, CLIP.WALK_EASY], REST = [CLIP.IDLE, CLIP.IDLE_OLD, CLIP.IDLE_TIRED, CLIP.IDLE, CLIP.IDLE, CLIP.IDLE_PROUD, CLIP.IDLE, CLIP.IDLE, CLIP.IDLE]
/** m/s2 with which people set off when nothing drives them; guess: they reach their pace within the first step and a half */ const PUSH = 2.4
/** How fast a walk may change after g steps: hardly while the feet are far apart, or the one that stands would slide; twice as fast while one passes the other. */
const loose = (g: number) => { const s = Math.sin(2 * Math.PI * g); return 0.1 + 1.9 * s * s }
/** How much of a clip is seen at `mix`, and the way back. */
export const seen = (m: number) => m * m * (3 - 2 * m), unseen = (u: number) => 0.5 - Math.sin(Math.asin(1 - 2 * u) / 3)
/** Where an errand leads: kinds of ANCHOR, what is sold there (-1: anything), kinds of place with a door. */
const LEADS: Record<number, { a: number[]; sells?: number; door: number[] }> = {
  [AIM.WORK]: { a: [], door: [PLACE.OFFICE] }, [AIM.TRAIN]: { a: [], door: [PLACE.METRO] }, [AIM.BUS]: { a: [ANCHOR.BUS], door: [] }, [AIM.CAB]: { a: [ANCHOR.CAB], door: [] }, [AIM.TEA]: { a: [ANCHOR.TEA], door: [] },
  [AIM.FOOD]: { a: [ANCHOR.CART], sells: SELLS.FOOD, door: [PLACE.FOOD] }, [AIM.SHOP]: { a: [ANCHOR.CART], sells: SELLS.GOODS, door: [PLACE.MALL, PLACE.SHOP] }, [AIM.REST]: { a: [ANCHOR.SEAT], door: [] }, [AIM.VIEW]: { a: [ANCHOR.VIEW], door: [] }, [AIM.HOME]: { a: [], door: [PLACE.HOME] },
}
export const VEH = 7 // floats per vehicle: x z heading halfLength halfWidth vx vz

export class Crowd {
  net: Net; w: SimWorld; max: number; R: number; n = 0; time = 0; frame = 0; hour = 12; rain = 0; /** 0..1, set by index.ts: fewer people out, and some under an umbrella for shade */ heat = 0; /** 0..1, set by index.ts */ fog = 0
  // --- state, one entry per person
  st = new Uint8Array(MAXP); x = new Float32Array(MAXP); y = new Float32Array(MAXP); z = new Float32Array(MAXP); vx = new Float32Array(MAXP); vz = new Float32Array(MAXP)
  h = new Float32Array(MAXP); face = new Float32Array(MAXP).fill(NaN); pace = new Float32Array(MAXP); gx = new Float32Array(MAXP); gz = new Float32Array(MAXP)
  strip = new Int32Array(MAXP).fill(-1); s = new Float32Array(MAXP); dir = new Int8Array(MAXP); road = new Float32Array(MAXP); roadT = new Float32Array(MAXP); lat = new Float32Array(MAXP); aside = new Float32Array(MAXP); asideT = new Float32Array(MAXP)
  lead = new Int16Array(MAXP); size = new Uint8Array(MAXP); rank = new Uint8Array(MAXP)
  think = new Float32Array(MAXP); t = new Float32Array(MAXP); t2 = new Float32Array(MAXP); prev = new Uint8Array(MAXP); act = new Uint8Array(MAXP); calm = new Float32Array(MAXP); nextDo = new Float32Array(MAXP); mood = new Float32Array(MAXP)
  wp = new Float32Array(MAXP * 18); wn = new Uint8Array(MAXP); wi = new Uint8Array(MAXP); then = new Uint8Array(MAXP); toStrip = new Int32Array(MAXP); toEnd = new Uint8Array(MAXP); toS = new Float32Array(MAXP); hurry = new Float32Array(MAXP); hand = new Float32Array(MAXP)
  hold = new Float32Array(MAXP); anc = new Int16Array(MAXP).fill(-1); slot = new Uint8Array(MAXP); rot = new Float32Array(MAXP)
  fade = new Float32Array(MAXP); fadeTo = new Uint8Array(MAXP); fadeRate = new Float32Array(MAXP); pd = new Float32Array(MAXP)
  // --- looks
  role = new Uint8Array(MAXP); fem = new Uint8Array(MAXP); child = new Uint8Array(MAXP); seed = new Uint32Array(MAXP); tall = new Float32Array(MAXP); gear = new Uint16Array(MAXP); serial = new Uint32Array(MAXP)
  // --- animation: clip a fades in over clip b
  ca = new Uint8Array(MAXP); cb = new Uint8Array(MAXP); pa = new Float32Array(MAXP); pb = new Float32Array(MAXP); mix = new Float32Array(MAXP).fill(1); fadeT = new Float32Array(MAXP).fill(0.25); want = new Uint8Array(MAXP)
  yaw = new Float32Array(MAXP); yawT = new Float32Array(MAXP); lookX = new Float32Array(MAXP); lookZ = new Float32Array(MAXP); lookFor = new Float32Array(MAXP); lookIn = new Float32Array(MAXP); lookMe = new Uint8Array(MAXP)
  /** seconds, ground speed at scale 1 (0 = in place), 1 if it repeats */ clipDur = new Float32Array(CLIPS).fill(2); clipSpeed = new Float32Array(CLIPS); clipLoop = new Uint8Array(CLIPS).fill(1)
  /** metres a loop of each clip covers for each body (0 = in place), and seconds a loop takes; the owner corrects both when it picks a body */ stride = new Float32Array(MAXP * CLIPS); secs = new Float32Array(MAXP * CLIPS)
  /** steps with the left foot in one loop of each clip, and where in them the loop begins (gait.ts); set with the two above */ laps = new Uint8Array(MAXP * CLIPS).fill(1); foot = new Float32Array(MAXP * CLIPS)
  // --- who they are (character.ts)
  /** TRAITS numbers a person, 0..1 */ nature = new Float32Array(MAXP * TRAITS); /** how they walk and stand, WAY */ way = new Uint8Array(MAXP); /** what they are out for, AIM; 1 if they are late for it */ aim = new Uint8Array(MAXP); tardy = new Uint8Array(MAXP)
  /** the place that suits it, once one is near: an anchor (>= 0), a door (-2 - its number) or -1, and where it is */ private toWhat = new Int16Array(MAXP).fill(-1); private toX = new Float32Array(MAXP); private toZ = new Float32Array(MAXP)
  /** what they hold against the player, -1 (likes them) .. 1; how often they have met */ grudge = new Float32Array(MAXP); met = new Uint16Array(MAXP); private metAt = new Float32Array(MAXP); private mindAt = new Float32Array(MAXP); thanked = new Float32Array(MAXP)
  /** who belongs to a place is remembered while they are away: by seed */ readonly regulars = new Map<number, Memory>(); /** 1: such a person */ regular = new Uint8Array(MAXP); /** whom they chat with */ mate = new Int16Array(MAXP).fill(-1)
  trait(i: number, k: number) { return this.nature[i * TRAITS + k] }
  // --- what they say to each other (converse.ts)
  /** the turn in every group, by its first member; two who have met: by the smaller number + MAXP */ readonly turns = new Map<number, Turn>(); /** the last turn somebody took part in, doubled, + 1 once they have shown what they think of it */ private took = new Int32Array(MAXP).fill(-1)
  private duo = new Int16Array(2); private rider: Rider | null = null; /** the last fall near by, and until when it is talked about */ private storyX = 0; private storyZ = 0; private story = -1
  private readonly party: Group = { size: 1, trait: (r, k) => this.trait(this.member(r), k), marvel: at => this.marvel(at) }
  /** eyes, -1 left .. 1 right in their sockets; how far the chest is turned after the look; since when they look there */ eye = new Float32Array(MAXP); twist = new Float32Array(MAXP); private gazed = new Float32Array(MAXP); /** how far the trunk leans forward, radians, less than 0: back; and how fast that changes */ lean = new Float32Array(MAXP); private leanV = new Float32Array(MAXP)
  // --- surroundings
  anchors: Anchor[] = []; doors: Door[] = []; veh = new Float32Array(VEH * 160); nVeh = 0
  /** things said, newest last: person, kind. The owner empties it. */ said = new Int32Array(64); nSaid = 0
  private live: Strip[] = []; private cum = new Float32Array(2048); private total = 0; expected = 0; private seen = new Set<number>(); private listAt = -1; private lx = 1e9; private lz = 1e9
  private head = new Int16Array(HASH); private nextIn = new Int16Array(MAXP); private p: Pt = { x: 0, z: 0, tx: 0, tz: 0, y: 0, kind: 0, half: 0 }; private q: Pt = { x: 0, z: 0, tx: 0, tz: 0, y: 0, kind: 0, half: 0 }; private o2 = new Float32Array(2); private feel = new Float32Array(PLACES); private plan = new Float32Array(18)
  /** seconds for which the time lapse still counts */ private lapse = 0
  private rs: number; private fill = 2; private born = 0; private wantPeople = 0; private rainWas = false; private crashWas = false; private whistle = 0
  /** where one-shots carry the hips (x, z), per clip */ travel: (Float32Array | null)[] = new Array(CLIPS).fill(null)
  hits = 0; dodges = 0; crossings = 0; ms = 0
  constructor(w: SimWorld, o: SimOpts) {
    this.w = w; this.net = new Net(w); this.max = Math.min(MAXP, o.max); this.R = o.radius; this.rs = (o.seed ?? 1) >>> 0 || 1
    const D = this.clipDur, S = this.clipSpeed, L = this.clipLoop, set = (c: number, d: number, s = 0, l = 1) => { D[c] = d; S[c] = s; L[c] = l }
    set(CLIP.WALK, 1.1, 1.3); set(CLIP.WALK_F, 1.05, 1.2); set(CLIP.STROLL, 1.25, 0.9); set(CLIP.JOG, 0.75, 2.5); set(CLIP.RUN, 0.66, 3.6); set(CLIP.PHONE_WALK, 1.2, 1.05); set(CLIP.STOP_HAND, 1.05, 1.35); set(CLIP.CARRY, 1.1, 1.15); set(CLIP.BRISK, 1.05, 1.55); set(CLIP.UMBRELLA_WALK, 1.1, 1.15); set(CLIP.CALL_WALK, 1.25, 0.9)
    for (const k of OWN) if (k >= 0) set(k, 1.2, 1); set(CLIP.WALK_LEAD, 1.1, 1.3); set(CLIP.WALK_HAND, 1.1, 1.05)
    for (let k = 0; k < CLIPS; k++) if (ONCE[k]) set(k, 2.3, 0, 0); set(CLIP.WALK_TELL, 3.3, 1.2); set(CLIP.WALK_ASK, 3.3, 1.2)
    set(CLIP.JUMP_BACK, 0.7, 0, 0); set(CLIP.STUMBLE, 1.1, 0, 0); set(CLIP.FALL, 1.1, 0, 0); set(CLIP.GETUP, 2.2, 0, 0)
  }
  rnd() { let t = this.rs = (this.rs + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  private between(a: number, b: number) { return a + (b - a) * this.rnd() }
  say(i: number, kind: number) { if (this.nSaid < 32) { this.said[this.nSaid * 2] = i; this.said[this.nSaid * 2 + 1] = kind; this.nSaid++ } }

  // ------------------------------------------------------------------ one frame
  update(dt: number, r: Rider, hour: number, rain: number) {
    this.rider = r; this.w.fresh?.()
    // the player turned the clock: other people are about now, and nobody waits until they have walked in from out of sight
    if (this.frame > 0 && this.fill <= 0 && Math.abs(((hour - this.hour + 36) % 24) - 12) > 0.5) this.refill()
    // the clock races, as when one goes on to the evening: a time lapse, in which people fade in and out where they are instead of walking off for minutes. It runs at 1/60 h a second otherwise
    if (dt > 0) this.lapse = this.frame > 0 && Math.abs(((hour - this.hour + 36) % 24) - 12) / dt > 0.08 ? 1.6 : Math.max(0, this.lapse - dt)
    this.time += dt; this.frame++; this.hour = hour; this.rain = rain
    if (Math.hypot(r.x - this.lx, r.z - this.lz) > 60) { this.clear(); this.fill = 2 } this.lx = r.x; this.lz = r.z
    this.hash(); this.population(dt, r); if (dt <= 0) { this.anim(0); return }
    if (rain > 0.2 !== this.rainWas) { this.rainWas = rain > 0.2; if (this.rainWas) this.rained() }
    if (r.crash !== this.crashWas) { this.crashWas = r.crash; if (r.crash) this.fell(r) }
    const T = this.time, near2 = 30 * 30; if (r.speed > 2.5) { this.rode = T; this.gave = 0 } else if (r.speed < 1.2 && this.gave === 0 && T - this.rode < 3) this.gave = 8; else if (this.gave > 0) this.gave = Math.max(-1, this.gave - dt) || -1
    for (let i = 0; i < this.max; i++) {
      if (!this.st[i]) continue
      const dx = this.x[i] - r.x, dz = this.z[i] - r.z, d2 = dx * dx + dz * dz; this.pd[i] = Math.sqrt(d2)
      if (d2 < near2 && !r.free && Math.abs(this.y[i] - r.y) < 2.5) this.threat(i, r, dt)
      if (T >= this.think[i]) { const step = d2 < 900 ? 0.05 : d2 < 4900 ? 0.1 : 0.2, late = Math.min(0.4, T - this.think[i] + step); this.think[i] = T + step * (0.9 + 0.2 * this.rnd()); this.decide(i, late, r) }
      this.move(i, dt)
    }
    this.hands(dt); this.anim(dt)
  }
  private hash() {
    this.head.fill(-1); this.n = 0
    for (let i = 0; i < this.max; i++) { if (!this.st[i]) continue; this.n++; const k = this.key(Math.floor(this.x[i] / HC), Math.floor(this.z[i] / HC)); this.nextIn[i] = this.head[k]; this.head[k] = i }
  }
  private key(a: number, b: number) { return ((Math.imul(a, 73856093) ^ Math.imul(b, 19349663)) >>> 0) & (HASH - 1) }

  // ------------------------------------------------------------------ thinking
  private decide(i: number, dt: number, r: Rider) {
    if (this.rain > 0.15 || this.heat > 0.5 && i % 3 === 0 /* guess: a third of those who have one */ ? !(this.gear[i] & GEAR.UMBRELLA) && this.owns(i) && this.act[i] !== ACT.SIT && this.rnd() < dt * 0.5 : this.gear[i] & GEAR.UMBRELLA && !this.shade(i) && this.rnd() < dt * 0.12) this.gear[i] ^= GEAR.UMBRELLA
    if (this.pd[i] < 14 && !r.free) this.recognise(i, r)
    const st = this.st[i]; let gx = 0, gz = 0, v = this.pace[i] * this.hurryOf(i); if (st === ST.WALK && this.gear[i] & GEAR.PHONE) v = Math.min(v, 1.4 * this.stride[i * CLIPS + CLIP.PHONE_WALK] / this.secs[i * CLIPS + CLIP.PHONE_WALK])
    if (st === ST.WALK) {
      const s = this.net.get(this.strip[i]); if (!s) { this.gone(i, 0.5); return }
      this.asideT[i] -= dt; const asideTo = this.asideT[i] > 0 ? 0.55 : 0; this.aside[i] += (asideTo - this.aside[i]) * Math.min(1, dt * 3); this.road[i] += (this.roadT[i] - this.road[i]) * Math.min(1, dt * 0.9)
      const p = this.net.point(s, this.s[i], this.road[i], this.p); let prog = (this.x[i] - p.x) * p.tx + (this.z[i] - p.z) * p.tz; prog = prog > 1.5 ? 1.5 : prog < -1.5 ? -1.5 : prog; this.s[i] += prog
      const end = this.dir[i] > 0 ? s.s1 - this.s[i] : this.s[i] - s.s0
      if (end < 0.8) { this.turnCorner(i, s); return this.steer(i, this.gx[i], this.gz[i], dt, r) }
      if (this.net.closed(s, this.s[i] + this.dir[i] * Math.min(3, end)) && !this.net.closed(s, this.s[i])) this.dir[i] = -this.dir[i] as 1 | -1 // a wall right across: back again
      const q = this.net.point(s, this.s[i] + this.dir[i] * Math.min(1.8, end), this.road[i], this.q), w = this.lat[i] * q.half * (1 - this.road[i]) + this.aside[i] * (s.side || 1), nx = -q.tz, nz = q.tx, side = s.side || 1
      gx = q.x + nx * w * side - this.x[i]; gz = q.z + nz * w * side - this.z[i]; const L = Math.hypot(gx, gz) || 1; gx *= v / L; gz *= v / L; this.face[i] = NaN
      if (this.lead[i] === i) this.whims(i, s, dt)
    } else if (st === ST.PATH) {
      const o = i * 18 + this.wi[i] * 3; gx = this.wp[o] - this.x[i]; gz = this.wp[o + 1] - this.z[i]; const L = Math.hypot(gx, gz) || 1e-3, last = this.wi[i] === this.wn[i] - 1, crossing = this.wi[i] > 0 && this.wp[o - 1] === 1
      if (L < (last && this.then[i] === 1 ? 0.18 : 0.55)) { this.arrive(i); return this.steer(i, 0, 0, dt, r) }
      if (crossing) { this.thank(i, r); v = Math.max(v, this.pace[i] * 1.12); const g = this.gap(i, this.x[i], this.z[i], this.wp[o], this.wp[o + 1], Math.max(v, 1.2)); if (this.inWay) { v = 3.2; this.hurry[i] = 1 } else if (g < 0.9) { if (L < 4.5 && g > 0) { v = 3; this.hurry[i] = 1 } else { this.hand[i] = 1.2; if (g < 0.15) v = 0 } } }
      if (last && L < 1.2) v = Math.max(0.35, v * L / 1.2); gx *= v / L; gz *= v / L; this.face[i] = NaN
    } else if (st === ST.WAIT) { // at the kerb, looking for a gap
      this.t[i] += dt; const o = i * 18 + this.wi[i] * 3, ax = this.x[i], az = this.z[i], bx = this.wp[o], bz = this.wp[o + 1]; this.face[i] = Math.atan2(bx - ax, -(bz - az))
      const sig = this.then[i] === 0 && this.strip[i] >= 0 ? this.w.signal(this.nodeOf(i), this.strip[i] >> 1) : 0
      const g = this.gap(i, ax, az, bx, bz, this.pace[i] * 1.15), need = sig === 1 ? 0.25 : Math.max(0.35, 2.15 - 0.8 * this.trait(i, TRAIT.NERVE) - this.t[i] * (this.tardy[i] ? 0.2 : 0.13)) + (sig === 2 ? 1.2 : 0) + (this.size[i] > 2 ? 0.3 : 0)
      if (this.t[i] > 0.5 + (i % 5) * 0.15 && g > need) { this.st[i] = ST.PATH; this.crossings++; if (g < 2.6) this.hand[i] = 2.2 }
      else if (this.t[i] > 32) this.backToStrip(i)
      if (this.lookFor[i] <= 0) { const a = this.face[i] + (Math.floor(this.time * 0.6 + i * 0.37) & 1 ? 1.15 : -1.15); this.look(i, this.x[i] + Math.sin(a) * 20, this.z[i] - Math.cos(a) * 20, 1.4, 0) }
    } else if (st === ST.AT) { this.attend(i, dt, r); const a = this.anc[i], j = this.st[i] === ST.AT && this.act[i] === ACT.GREET ? this.mate[i] : -1
      if (j >= 0) { const dx = this.x[j] - this.x[i], dz = this.z[j] - this.z[i], d = Math.hypot(dx, dz) || 1; this.face[i] = Math.atan2(dx, -dz); if (d > 1.35 && !isRoad(this.w.surf(this.x[i] + dx / d * 0.5, this.z[i] + dz / d * 0.5))) { const k = Math.min(0.7, (d - 1.1) * 0.7) / d; gx = dx * k; gz = dz * k } } // up to each other, to shake hands
      if (this.st[i] === ST.AT && a >= 0) { const A = this.anchors[a], k = this.slot[i] * 4; gx = (A.slot[k] - this.x[i]) * 1.6; gz = (A.slot[k + 1] - this.z[i]) * 1.6; const L = Math.hypot(gx, gz); if (L < 0.12) gx = gz = 0; else if (L > 0.7) { gx *= 0.7 / L; gz *= 0.7 / L } } }
    else if (st === ST.FOLLOW) { this.follow(i, dt); return this.steer(i, this.gx[i], this.gz[i], dt, r) }
    else if (st === ST.ROW) { this.gx[i] = this.gz[i] = 0; if (this.rowing) this.rowing(i, dt, r); else this.amble(i); return this.steer(i, this.gx[i], this.gz[i], dt, r) }
    else if (st === ST.HELP) { this.help(i, dt, r); return this.steer(i, this.gx[i], this.gz[i], dt, r) }
    else if (st === ST.SCATTER) { this.t[i] -= dt; gx = this.gx[i]; gz = this.gz[i]; if (this.t[i] <= 0) { this.st[i] = this.prev[i]; this.look(i, r.x, r.z, 2, 1) } return this.steer(i, gx, gz, dt, r, true) }
    else return
    this.steer(i, gx, gz, dt, r)
  }
  private nodeOf(i: number) { const e = this.w.edges[this.strip[i] >> 1]; return e ? (this.s[i] > e.len / 2 ? e.b : e.a) : -1 }
  private hurryOf(i: number) { return (this.hurry[i] > 0 ? 1.9 : this.tardy[i] ? 1.2 : 1) * (this.rain > 0.2 && !(this.gear[i] & GEAR.UMBRELLA) ? 1.75 : 1) }

  /** Turns a wish into a velocity that does not walk through people, bikes, cars or walls. */
  private steer(i: number, gx: number, gz: number, dt: number, r: Rider, rush = false) {
    const x = this.x[i], z = this.z[i], vx = this.vx[i], vz = this.vz[i], g = Math.hypot(gx, gz), cx = Math.floor(x / HC), cz = Math.floor(z / HC), mine = this.lead[i]; let ax = 0, az = 0, slow = 1
    for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) for (let j = this.head[this.key(a, b)]; j >= 0; j = this.nextIn[j]) {
      if (j === i || !this.st[j] || this.held[i] === j || this.held[j] === i) continue
      const dx = x - this.x[j], dz = z - this.z[j], d2 = dx * dx + dz * dz; if (d2 > 14 || d2 < 1e-6) continue; const d = Math.sqrt(d2), friends = this.lead[j] === mine
      const min = friends ? 0.46 : 0.62; if (d < min) { const k = (min - d) / min * 1.6; ax += dx / d * k; az += dz / d * k }
      if (friends || g < 0.05) continue
      const rx = gx - this.vx[j], rz = gz - this.vz[j], rr = rx * rx + rz * rz; if (rr < 0.04) continue; const tc = -(dx * rx + dz * rz) / rr; if (tc <= 0 || tc > 2.6) continue
      const mx = dx + rx * tc, mz = dz + rz * tc, md = Math.hypot(mx, mz), need = 0.72 + 0.22 * (this.size[i] - 1 > 0 ? 1 : 0); if (md > need) continue
      // step to the side one is already on; dead ahead, both go to their left, as the traffic does
      let sx: number, sz: number; if (md > 0.12) { sx = mx / md; sz = mz / md } else { sx = gz / g; sz = -gx / g } const k = (need - md) / need * (1 - tc / 2.6) * 1.9; ax += sx * k; az += sz * k; if (d < 1.1 && dx * gx + dz * gz < 0) slow = Math.min(slow, 0.55)
    }
    if (!r.free && this.pd[i] < 5) { const dx = x - r.x, dz = z - r.z, d = this.pd[i] || 1e-3; if (d < 1.15) { ax += dx / d * (1.15 - d) * 2.2; az += dz / d * (1.15 - d) * 2.2 } }
    const inside = this.st[i] === ST.PATH && (this.wi[i] < this.wn[i] ? this.wp[i * 18 + this.wi[i] * 3 + 2] === 3 : this.then[i] === 3) // getting in or out: the body is no wall then
    if (!inside) for (let k = 0, o = 0; k < this.nVeh; k++, o += VEH) { // cars, parked or moving
      const V = this.veh, dx = x + vx * 0.7 - V[o], dz = z + vz * 0.7 - V[o + 1], hl = V[o + 3] + 0.5, hw = V[o + 4] + 0.45; if (dx > 9 || dx < -9 || dz > 9 || dz < -9) continue
      const s = Math.sin(V[o + 2]), c = -Math.cos(V[o + 2]), al = dx * s + dz * c, si = -dx * c + dz * s; if (al > hl || al < -hl || si > hw || si < -hw) continue
      const px = x - V[o], pz = z - V[o + 1], pa = px * s + pz * c, ps = -px * c + pz * s, m = hw - Math.abs(si) < (hl - Math.abs(al)) * 0.8 || Math.abs(pa) > hl
      if (m || Math.abs(ps) > hw) { const q = Math.sign(ps || si || 1) * 1.3; ax += -c * q; az += s * q } else { const q = Math.sign(pa || 1) * 1.3; ax += s * q; az += c * q }
      if (Math.abs(pa) < hl - 0.2 && Math.abs(ps) < hw - 0.2) { const q = Math.sign(ps || 1) * (hw - 0.2 - Math.abs(ps)); this.x[i] += -c * q; this.z[i] += s * q }
    }
    const y = this.y[i], o = this.o2, door = inside || this.st[i] === ST.PATH && this.wp[i * 18 + this.wi[i] * 3 + 2] === 2 || beyond(x, z) > -2 /* nothing out there holds anybody back */
    if (this.pd[i] < 90 && this.st[i] !== ST.AT && !door) {
      if (this.w.push(x + vx * 0.45, y, z + vz * 0.45, 0.34, o)) { ax += o[0] * 4; az += o[1] * 4 }
      if (this.w.push(this.x[i], y, this.z[i], 0.27, o)) { this.x[i] += o[0]; this.z[i] += o[1] }
    }
    if (this.st[i] === ST.HELP && slow < 0.9) slow = 0.9 // who runs to help does not queue behind strollers
    if (this.st[i] === ST.AT && this.anc[i] < 0 && this.act[i] >= ACT.GREET) { ax *= 0.35; az *= 0.35 } // who talks or looks gives way by a shuffle, the others walk round them
    const lim = rush ? 3.4 : Math.max(g, 0.9) * 1.25; gx = gx * slow + ax; gz = gz * slow + az; if (this.w.soft && !door && this.st[i] !== ST.AT && this.pd[i] < 90 && this.roundBeds(i, x, z, gx, gz)) { gx = this.o3[0]; gz = this.o3[1] } const L = Math.hypot(gx, gz); if (L > lim) { gx *= lim / L; gz *= lim / L }
    if (this.st[i] === ST.AT && this.anc[i] < 0 && this.act[i] >= ACT.GREET && isRoad(this.w.surf(x + gx * 0.5, z + gz * 0.5))) gx = gz = 0 // nobody makes room for a chat by stepping on to the road
    this.gx[i] = gx; this.gz[i] = gz
    // stuck for a while: turn round or give up
    // whoever wants to walk and has not come 0.6 m far in three seconds is stuck, even if walls push them to and fro
    // (the farthest they came counts: who turned round half way and passes the same spot again is not stuck)
    if (g > 0.5 && this.st[i] !== ST.AT && this.time < this.markT[i]) this.far[i] = Math.max(this.far[i], Math.hypot(this.x[i] - this.markX[i], this.z[i] - this.markZ[i]))
    if (g > 0.5 && this.st[i] !== ST.AT && this.time >= this.markT[i]) { const X = this.x[i], Z = this.z[i], far = this.far[i]; this.far[i] = 0; if (this.time < this.markT[i] + 1 && far < 0.6 && Math.hypot(X - this.markX[i], Z - this.markZ[i]) < 0.6) { this.t2[i] = 9; this.jam[i]++ } else this.jam[i] = 0; this.markX[i] = X; this.markZ[i] = Z; this.markT[i] = this.time + 3
      if (this.st[i] === ST.WALK && this.w.between) { const s = this.net.get(this.strip[i]); if (s && !s.elevated) { const p = this.net.point(s, this.s[i], this.road[i], this.p); if (this.w.between(X, Z, p.x, p.z, this.y[i]) & 1) { this.gone(i, 2); return } } } } // a house came up round them: nobody sees them in there
    else if (g <= 0.5 || this.st[i] === ST.AT) this.markT[i] = 0 // who stands on purpose (a greeting, a gap to wait for) is not stuck: the three seconds start again when they walk on
    if (g > 0.5 && (vx * vx + vz * vz < 0.02 || this.t2[i] > 8)) { this.t2[i] += dt; if (this.t2[i] > 3.5) { this.t2[i] = 0; if (this.lead[i] === i && (this.jam[i] > 2 && this.pd[i] > 30 || this.jam[i] !== 1 && this.w.boxed?.(this.x[i], this.y[i], this.z[i]))) this.gone(i, this.pd[i] > 40 ? 1 : 3) /* in a pillar, where nobody sees them, or no way on: a wall came up round them */; else if (this.st[i] === ST.WALK) { this.dir[i] = -this.dir[i] as 1 | -1; this.roadT[i] = 1 - this.roadT[i] } else if (this.st[i] === ST.PATH && !(this.jam[i] < 3 && this.inLine(i))) this.backToStrip(i) } } else this.t2[i] = Math.max(0, this.t2[i] - dt)
  }

  private o3 = new Float32Array(2)
  /** Turns a wish that leads into a flower bed along its edge; who stands in one goes the shortest way out. */
  private roundBeds(i: number, x: number, z: number, gx: number, gz: number) {
    const g = Math.hypot(gx, gz), soft = this.w.soft!; if (g < 0.15) return false; const ux = gx / g, uz = gz / g, inside = soft(x, z); if (!inside && !soft(x + ux * 0.6, z + uz * 0.6)) return false
    const left = ux * this.vz[i] - uz * this.vx[i] >= 0 ? 1 : -1; for (const R of inside ? OUT : EDGE) for (let k = inside ? 0 : 1; k <= 6; k++) for (const s of k ? BOTH : ONE) { const a = k * 0.45 * s * left, c = Math.cos(a), n = Math.sin(a), wx = ux * c - uz * n, wz = ux * n + uz * c; if (soft(x + wx * R, z + wz * R)) continue; this.o3[0] = wx * g; this.o3[1] = wz * g; return true }
    return false
  }
  /** set by gap(): a vehicle is about to pass where this person stands */ private inWay = false
  /** Worst margin in seconds between this walk and any vehicle's path; large = free. */
  gap(i: number, ax: number, az: number, bx: number, bz: number, v: number) {
    const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1e-3, ux = dx / L, uz = dz / L; let best = 9; const V = this.veh; this.inWay = false
    for (let k = 0, o = 0; k < this.nVeh; k++, o += VEH) {
      const sp = Math.hypot(V[o + 5], V[o + 6]); if (sp < 0.6) continue; const rx = V[o] - ax, rz = V[o + 1] - az; if (rx * rx + rz * rz > 6400) continue
      const den = V[o + 5] * -uz + V[o + 6] * ux; if (Math.abs(den) < 0.3) continue // runs along our way
      const tv = -(rx * -uz + rz * ux) / den, along = (rx + V[o + 5] * tv) * ux + (rz + V[o + 6] * tv) * uz, half = V[o + 3] / sp; if (tv < -half || along < -1.6 || along > L + 1.6) continue
      if (Math.abs(along) < V[o + 4] + 0.45 && tv < 3.5) this.inWay = true; const tp = along / v, wide = (V[o + 4] + 0.5) / v, m = Math.abs(tv - tp) - half - wide; if (tv > tp + 3) continue; if (m < best) best = m
    }
    return best
  }

  // ------------------------------------------------------------------ what they are like, what they want, what they remember
  /** Something to do next; `not`: what they have just done. */
  errand(i: number, not = -1) { const a = this.aim[i] = aim(this.role[i], this.hour, this.rnd(), not); this.tardy[i] = !this.child[i] && tardy(a, this.hour, this.trait(i, TRAIT.HASTE), this.rnd()) ? 1 : 0; this.toWhat[i] = -1 }
  /** The nearest place within 140 m that suits the errand; none: they walk on until one comes. */
  private seek(i: number) {
    this.toWhat[i] = -1; const L = LEADS[this.aim[i]]; if (!L || this.strip[i] >= 0 && this.net.get(this.strip[i])?.elevated) return; let best = 140; const x = this.x[i], z = this.z[i], y = this.y[i]
    if (L.a.length) for (let k = 0; k < this.anchors.length; k++) { const A = this.anchors[k]; if (!A.on || A.raised || !L.a.includes(A.kind) || A.crew !== undefined || A.place === PLACE.BRIDGE || A.ro !== undefined && A.ro !== this.role[i] || A.kind === ANCHOR.CART && (this.gear[i] & GEAR.BAG || L.sells !== undefined && (A.sells ?? SELLS.GOODS) !== L.sells) || Math.abs(A.y - y) > 3) continue; const d = Math.hypot(A.x - x, A.z - z); if (d < best) { best = d; this.toWhat[i] = k; this.toX[i] = A.x; this.toZ[i] = A.z } }
    if (L.door.length) for (let k = 0; k < this.doors.length; k++) { const D = this.doors[k]; if (!L.door.includes(D.place) || Math.abs(D.y - y) > 3) continue; const d = Math.hypot(D.x - x, D.z - z); if (d < best) { best = d; this.toWhat[i] = -2 - k; this.toX[i] = D.x; this.toZ[i] = D.z } }
  }
  /** Close to where they want to go: goes there. */
  private reach(i: number) {
    const w = this.toWhat[i]; if (w === -1 || Math.hypot(this.toX[i] - this.x[i], this.toZ[i] - this.z[i]) > 26) return false
    if (w >= 0) { const A = this.anchors[w]; if (A && A.on && Math.hypot(A.x - this.toX[i], A.z - this.toZ[i]) < 1 && this.goAnchor(i, w)) return true; this.errand(i, this.aim[i]); return false } // no room, or it has closed: something else, then
    const D = this.doors[-2 - w]; if (!D || Math.hypot(D.x - this.toX[i], D.z - this.toZ[i]) > 1) { this.toWhat[i] = -1; return false } this.path(i, 2); this.way_(i, D.x, D.z, 0); return true
  }
  /** Of the ways on at a corner the one that comes nearest to where they want to go: 0 the foot way, 1 across, 2 round the corner, 3 back; -1: they do not care. */
  private wiser(i: number, s: Strip) {
    if (this.toWhat[i] === -1) this.seek(i); if (this.toWhat[i] === -1 || this.rnd() < 0.12) return -1; const end = this.dir[i] > 0 ? 1 : 0, l = this.net.link(s.id, end as 0 | 1), X = this.toX[i], Z = this.toZ[i]
    const far = (id: number) => { const t = id >= 0 ? this.net.get(id) : null; if (!t) return 1e9; let b = 1e9; for (let k = 0; k <= 4; k++) { const n = Math.min(t.n - 1, Math.round(k / 4 * (t.n - 1))); b = Math.min(b, Math.hypot(t.x[n] - X, t.z[n] - Z)) } return b }
    let best = far(s.id) + 6, k = 3; const o = [far(l.foot), l.w < 16 && !s.elevated ? far(l.over) : 1e9, far(l.round)]; for (let q = 0; q < 3; q++) if (o[q] < best) { best = o[q]; k = q } return k
  }
  /** Something the player did to them, or for them. */
  minds(i: number, by: number) { this.grudge[i] = Math.max(-1, Math.min(1, this.grudge[i] + (by > 0 ? by * (1.25 - 0.5 * this.trait(i, TRAIT.HEART)) : by))); if (by > 0) this.mindAt[i] = Math.max(this.mindAt[i], this.time + 12) /* "you again" is for the next time they meet */ }
  private remember(i: number) { this.regulars.set(this.seed[i], { grudge: this.grudge[i], met: this.met[i], at: this.time }); this.regular[i] = 0 }
  /** guess: after ten minutes two thirds of a grudge are gone */
  private recall(i: number) { const m = this.regular[i] ? this.regulars.get(this.seed[i]) : undefined; this.grudge[i] = m ? m.grudge * Math.exp(-(this.time - m.at) / 600) : 0; this.met[i] = m ? m.met : 0 }
  /** They see the player come: whoever remembers them shows it, once in a while. */
  private recognise(i: number, r: Rider) {
    const T = this.time, st = this.st[i], G = this.grudge[i]; if (T > this.metAt[i]) this.met[i]++; this.metAt[i] = T + 40; if (T < this.mindAt[i] || st !== ST.WALK && st !== ST.AT || st === ST.AT && this.act[i] === ACT.SIT) return
    if (G > 0.3) { this.mindAt[i] = T + this.between(16, 30); this.look(i, r.x, r.z, this.between(2.5, 5), 1)
      if (this.trait(i, TRAIT.TEMPER) + this.trait(i, TRAIT.NERVE) > 1.02) { if (this.pd[i] < 11) { this.shout(i, 1.8); this.say(i, SAY.AGAIN) } }
      else if (G > 0.75 && this.trait(i, TRAIT.NERVE) < 0.6 && st === ST.WALK && this.floor[i] !== this.floor[i]) this.run(i, r.x, r.z, this.between(1.4, 2.6)); else if (st === ST.WALK) { this.asideT[i] = 5; this.roadT[i] = 0 }
    } else if (st === ST.AT && (this.regular[i] && this.met[i] > 2 && r.speed < 6 || G < -0.15) && this.trait(i, TRAIT.TALK) > 0.45 && this.pd[i] < 9) { this.mindAt[i] = T + this.between(60, 120); this.look(i, r.x, r.z, 3, 1); if (this.act[i] !== ACT.VENDOR || !this.anchors[this.anc[i]]?.sells) { const c = this.want[i] = this.hello(i, -1); this.nextDo[i] = T + (ONCE[c] ? this.clipDur[c] - 0.3 : 2) } this.say(i, SAY.KNOWN) }
  }
  /** Stops, if they walk, and tells the player what they think. */
  private shout(i: number, secs: number) { if (this.st[i] === ST.WALK && this.size[i] === 1) this.stopFor(i, secs, this.cross(i)); else if (this.st[i] === ST.AT && this.act[i] !== ACT.SIT) { this.want[i] = this.cross(i); this.nextDo[i] = this.time + Math.max(secs, this.clipDur[this.want[i]] - 0.3) } }
  /** How somebody shows that they are angry: the hot-tempered wag a finger, others wave the rider away or ask what that was. */
  private cross(i: number) { const u = this.rnd(), e = this.trait(i, TRAIT.TEMPER); return this.gear[i] & (FULL & ~GEAR.BAG) ? CLIP.NO : u < 0.25 ? CLIP.ANGRY : u < 0.25 + 0.4 * e ? CLIP.SCOLD : u < 0.8 ? CLIP.FLICK : CLIP.ASK }
  /** A rider who stops for somebody on the road gets a hand and a look for it, now and then a word. */
  private thank(i: number, r: Rider) {
    if (this.time < this.thanked[i] || this.gave <= 0 || r.free) return; const dx = this.x[i] - r.x, dz = this.z[i] - r.z, d = this.pd[i], ahead = (dx * Math.sin(r.heading) - dz * Math.cos(r.heading)) / (d || 1); if (d > 13 || d < 1.2 || ahead < 0.6) return
    this.thanked[i] = this.time + 20; this.minds(i, -0.3); this.look(i, r.x, r.z, 1.8, 1); if (this.rnd() < 0.3 + 0.7 * this.trait(i, TRAIT.HEART)) { this.hand[i] = 1.4; if (this.rnd() < 0.5) this.say(i, SAY.THANKS) }
  }
  /** seconds for which it still counts that the player has slowed down from a ride to a stop */ private gave = 0; private rode = 0
  /** Two who know each other and come towards each other: a wave in passing, or a talk if both have the time. */
  private greets(i: number) {
    if (this.size[i] > 3 || this.tardy[i] || this.pd[i] > 60 || this.road[i] > 0.4 || this.gear[i] & (GEAR.PHONE | GEAR.BROOM) /* a broom would sweep through the other one */ || this.rain > 0.2 || !this.stands(i)) return false; const cx = Math.floor(this.x[i] / HC), cz = Math.floor(this.z[i] / HC)
    for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) for (let j = this.head[this.key(a, b)]; j >= 0; j = this.nextIn[j]) {
      if (j === i || this.st[j] !== ST.WALK || this.lead[j] !== j || this.size[j] > 3 || this.tardy[j] || this.gear[j] & (GEAR.PHONE | GEAR.BROOM) || this.strip[j] !== this.strip[i] || this.road[j] > 0.4 || this.role[j] === ROLE.JOGGER) continue; const dx = this.x[j] - this.x[i], dz = this.z[j] - this.z[i], d = Math.hypot(dx, dz); if (d < 1 || d > 3.6 || this.dir[i] === this.dir[j] || !this.stands(j)) continue
      if (dx * this.vx[i] + dz * this.vz[i] < 0.3 * d || !known(this.seed[i], this.seed[j], this.trait(i, TRAIT.TALK) + this.trait(j, TRAIT.TALK))) continue
      const long = this.trait(i, TRAIT.TALK) + this.trait(j, TRAIT.TALK) > 1 ? this.between(9, 28) : this.between(2.6, 4); for (const [p, q] of [[i, j], [j, i]]) { const D = this.dir[p]; this.stop(p, ACT.GREET, long); this.dir[p] = D; this.mate[p] = q; const c = this.want[p] = this.hello(p, q); this.nextDo[p] = this.time + (ONCE[c] ? this.clipDur[c] - 0.3 : 1.3) + 0.2 * (p & 1); this.face[p] = Math.atan2(this.x[q] - this.x[p], -(this.z[q] - this.z[p])); this.look(p, this.x[q], this.z[q], long, 0) } this.chats++; return true
    }
    return false
  }
  /** counted for tests and measuring */ chats = 0; onlookers = 0
  /** How i greets j, the same each time (-1: the player): palms together for the old and by the old, and now and then among others; the young wave; whose hands are full sways the head. guess: the shares */
  private hello(i: number, j: number): number {
    if (this.gear[i] & FULL) return CLIP.WOBBLE; const old = (k: number) => k >= 0 && this.role[k] === ROLE.ELDER, young = this.role[i] === ROLE.STUDENT || this.child[i]
    return part(this.seed[i] ^ (j < 0 ? 0 : this.seed[j]), 63) < (old(j) ? 0.8 : old(i) ? 0.6 : young ? 0.06 : 0.3) ? CLIP.NAMASTE : CLIP.WAVE
  }
  /** Yes: here the head sways more often than it nods. guess: six times in ten */
  private yes(i: number, n: number) { return part(this.seed[i] + n, 64) < 0.6 ? CLIP.WOBBLE : CLIP.NOD }
  /** A few of the curious come nearer to whoever has fallen, stop at a distance, never on the carriageway, and look, talk or film. */
  private gather(X: number, Z: number) {
    this.storyX = X; this.storyZ = Z; this.story = this.time + 90; let n = 0; for (let k = 0; k < 40 && n < 6; k++) { let b = -1, best = 26; for (let i = 0; i < this.max; i++) { const st = this.st[i]; if (this.passed[i] || this.lead[i] !== i || this.size[i] > 2 || st !== ST.WALK && !(st === ST.AT && this.anc[i] < 0 && this.act[i] !== ACT.GREET) || this.child[i] || this.tardy[i] || this.trait(i, TRAIT.NOSE) < 0.5) continue; const d = Math.hypot(this.x[i] - X, this.z[i] - Z) * (1.5 - this.trait(i, TRAIT.NOSE)); if (d < best) { best = d; b = i } }
      if (b < 0) return; this.passed[b] = 1; const dx = X - this.x[b], dz = Z - this.z[b], d = Math.hypot(dx, dz) || 1, R = 2.7 + 0.35 * n; let go = 0; for (let q = 0.4; q < d - R; q += 0.4) { const x = this.x[b] + dx / d * q, z = this.z[b] + dz / d * q; if (isRoad(this.w.surf(x, z)) || this.green(x, z) || this.w.push(x, this.y[b], z, 0.25, this.o2)) break; go = q }
      if (d > 14 && go < 2) continue; n++; this.onlookers++; this.face[b] = Math.atan2(dx, -dz); this.atX[b] = X; this.atZ[b] = Z; if (go < 0.8) this.gawk(b); else { this.path(b, 5); this.way_(b, this.x[b] + dx / d * go, this.z[b] + dz / d * go, 0); this.toStrip[b] = this.strip[b] } }
  }
  private atX = new Float32Array(MAXP); private atZ = new Float32Array(MAXP)
  private gawk(i: number) { this.stop(i, ACT.GAWK, this.between(7, 17)); this.face[i] = Math.atan2(this.atX[i] - this.x[i], -(this.atZ[i] - this.z[i])); this.look(i, this.atX[i], this.atZ[i], 9, 0) }

  // ------------------------------------------------------------------ walking about
  private turnCorner(i: number, s: Strip) {
    const end = this.dir[i] > 0 ? 1 : 0, l = this.net.link(s.id, end as 0 | 1), r = this.rnd(), e = this.w.edges[s.edge]
    if (this.walkOff(i, s, end)) return
    const over = l.over >= 0 && l.w < 16 && !s.elevated, round = l.round >= 0, to = this.wiser(i, s)
    if (to === 0 && this.goTo(i, l.foot, l.footEnd) || to === 1 && this.toSide(i, l.over, l.overEnd) || to === 2 && this.goTo(i, l.round, l.roundEnd)) return
    if (to !== 3) {
      if (l.foot >= 0 && r < 0.12 && this.goTo(i, l.foot, l.footEnd)) return
      if (over && (r < 0.62 || !round) && this.toSide(i, l.over, l.overEnd)) return
      if (round && this.goTo(i, l.round, l.roundEnd)) return
    }
    if (to !== 3 && !round && e.cls !== 'foot' && this.rnd() < 0.5 && this.crossHere(i, s)) return
    this.dir[i] = -this.dir[i] as 1 | -1; this.s[i] += this.dir[i] * 0.9; this.lat[i] = -this.lat[i]
  }
  /** Does this end of a road lie on the border of the map? Then the way out goes to `way2`. */
  private outward(e: SimWorld['edges'][number], end: number) {
    if (!((this.w.nodes[end ? e.b : e.a]?.[3] ?? 0) & 8)) return false; const p = e.pts, a = end ? p.length - 1 : 0, d = end ? -1 : 1; let j = a + d; while (j + d >= 0 && j + d < p.length && Math.hypot(p[j][0] - p[a][0], p[j][2] - p[a][2]) < 6) j += d
    const x = p[a][0] - p[j][0], z = p[a][2] - p[j][2], L = Math.hypot(x, z); if (L < 1e-3) return false; this.way2[0] = x / L; this.way2[1] = z / L; return true
  }
  /** The road leaves the map: straight on, over the border. `population` takes them away out there. */
  private walkOff(i: number, s: Strip, end: number) { if (!this.outward(this.w.edges[s.edge], end)) return false; const far = 80 + Math.max(0, -beyond(this.x[i], this.z[i])); this.path(i, 4); this.way_(i, this.x[i] + this.way2[0] * far, this.z[i] + this.way2[1] * far, 0); return true }
  /** Somebody comes in over the border on this road, from 5 to 50 m outside; in plain view only from far out. */
  private walkIn(r: Rider, s: Strip, end: number) {
    const e = this.net.point(s, end ? s.s1 : s.s0, 0, this.p), X = e.x, Z = e.z, Y = e.y, ux = this.way2[0], uz = this.way2[1], out = this.between(5, 50), k = out - beyond(X, Z), x = X + ux * k, z = Z + uz * k; if (!e.kind || beyond(x, z) < 5) return 0
    const dx = x - r.cx, dz = z - r.cz, d = Math.hypot(dx, dz); if (d > this.R || d < 6 || this.fill <= 0 && out < 25 && d < 88 && !(dx * r.fx + dz * r.fz < d * 0.1 && d > 22) || this.crowded(x, z, 1.1)) return 0
    const n = this.group(x, z, Y, this.placeOf(s), s.id, end ? s.s1 : s.s0, this.fill > 0 ? 99 : 1.2), l = this.led; if (!n) return 0; const h = Math.atan2(-ux, uz)
    for (let j = 0; j < this.max; j++) if (this.st[j] && this.lead[j] === l) { this.y[j] = Y; this.h[j] = h; const v = this.pace[j] * 0.9; this.vx[j] = -ux * v; this.vz[j] = -uz * v } this.path(l, 0); this.way_(l, X, Z, 0); this.enter(l, s.id, end); return n
  }
  private led = -1
  private placeOf(s: Strip) { let place = 0, sum = 0; for (let k = 0; k < PLACES; k++) { const w = s.inf![k] * RATE[k] * busy(k, this.hour); sum += w; if (this.rnd() * sum < w) place = k } return place }
  /** Walks round a corner on to the end of another strip. */
  private goTo(i: number, id: number, end: number) {
    const t = this.net.get(id); if (!t) return false; const q = this.net.point(t, end ? t.s1 : t.s0, 0, this.q), d = Math.hypot(q.x - this.x[i], q.z - this.z[i]); if (d > 30) return false
    let road = 0; for (let k = 1; k < 8; k++) if (isRoad(this.w.surf(this.x[i] + (q.x - this.x[i]) * k / 8, this.z[i] + (q.z - this.z[i]) * k / 8))) road += d / 8
    this.path(i, 0); if (road > 2.5) this.way_(i, this.x[i], this.z[i], 1); this.way_(i, q.x, q.z, 0); this.enter(i, id, end); if (road > 2.5) this.arrive(i); return true
  }
  /** Crosses the mouth of this road to its other side. */
  private toSide(i: number, id: number, end: number) {
    const t = this.net.get(id); if (!t) return false; const q = this.net.point(t, end ? t.s1 : t.s0, 0, this.q); if (Math.hypot(q.x - this.x[i], q.z - this.z[i]) > 24) return false
    this.path(i, 0); this.way_(i, this.x[i], this.z[i], 1); this.way_(i, q.x, q.z, 0); this.enter(i, id, end)
    const l = this.net.link(id, end as 0 | 1); if (l.round >= 0 && this.rnd() < 0.85) { const u = this.net.get(l.round); if (u) { const w = this.net.point(u, l.roundEnd ? u.s1 : u.s0, 0, this.q); if (Math.hypot(w.x - q.x, w.z - q.z) < 25) { this.way_(i, w.x, w.z, 0); this.enter(i, l.round, l.roundEnd) } } }
    this.arrive(i); return true
  }
  private crossHere(i: number, s: Strip) {
    if (s.elevated || !s.side) return false; const p = this.net.point(s, this.s[i], 0, this.p), dx = p.tz * s.side, dz = -p.tx * s.side, n = this.net.cross(this.x[i], this.z[i], this.y[i], dx, dz, this.plan, 0); if (n < 2) return false
    const fx = this.plan[(n - 1) * 3], fz = this.plan[(n - 1) * 3 + 1], id = this.stripAt(fx, fz, 7, s.id); if (id < 0) return false
    for (let k = 1; k <= 6; k++) { const q = k / 6; if (this.w.push(this.x[i] + (fx - this.x[i]) * q, this.y[i], this.z[i] + (fz - this.z[i]) * q, 0.3, this.o2) && isRoad(this.w.surf(this.x[i] + (fx - this.x[i]) * q, this.z[i] + (fz - this.z[i]) * q)) === false) return false }
    this.path(i, 0); for (let k = 0; k < n; k++) this.way_(i, this.plan[k * 3], this.plan[k * 3 + 1], this.plan[k * 3 + 2]); this.toStrip[i] = id; this.toS[i] = this.foundS; this.toEnd[i] = 2; this.wi[i] = 0; this.st[i] = ST.PATH; return true
  }
  private foundS = 0
  /** distance along the strip found by the last stripAt */ get foundAt() { return this.foundS }
  /** Nearest built strip to a point within r, or -1. Sets foundS. */
  stripAt(x: number, z: number, r: number, not = -1) {
    let best = r * r, id = -1; for (const s of this.live) { if (s.id === not || this.net.get(s.id) !== s) continue; const m = s.n >> 1, R = s.ds * s.n * 0.5 + r + 8; if (Math.abs(s.x[m] - x) > R || Math.abs(s.z[m] - z) > R) continue; for (let k = 0; k < s.n; k++) { if (!s.kind[k]) continue; const d = (s.x[k] - x) ** 2 + (s.z[k] - z) ** 2; if (d < best) { best = d; id = s.id; this.foundS = k * s.ds } } }
    return id
  }
  private path(i: number, then: number) { this.wn[i] = 0; this.wi[i] = 0; this.then[i] = then; this.st[i] = ST.PATH; this.hurry[i] = 0 }
  private way_(i: number, x: number, z: number, flag: number) { const o = i * 18 + this.wn[i] * 3; if (this.wn[i] >= 6) return; this.wp[o] = x; this.wp[o + 1] = z; this.wp[o + 2] = flag; this.wn[i]++ }
  private enter(i: number, id: number, end: number) { this.toStrip[i] = id; this.toEnd[i] = end }
  private arrive(i: number) {
    const o = i * 18 + this.wi[i] * 3, flag = this.wp[o + 2]; this.hurry[i] = 0; this.wi[i]++
    if (this.wi[i] < this.wn[i]) { if (flag === 1) { this.st[i] = ST.WAIT; this.t[i] = 0 } return }
    if (this.then[i] === 1) { const A = this.anchors[this.anc[i]]; if (!A) return this.backToStrip(i); this.st[i] = ST.AT; const k = this.slot[i] * 4; this.act[i] = A.slot[k + 3]; this.face[i] = A.slot[k + 2]; this.t[i] = this.stay(A, this.act[i]); this.nextDo[i] = 0; if (this.act[i] === ACT.CHAI) this.gear[i] |= GEAR.CUP; return }
    if (this.then[i] === 4) { this.gone(i, 1.5); return } // far outside the map
    if (this.then[i] === 5) { this.gawk(i); return }
    if (this.then[i] >= 2) this.inside[i] = this.serial[i]
    if (this.then[i] === 3) { this.gone(i, 9); return } // inside the bus or the car: its body hides them
    if (this.then[i] === 2) { this.gone(i, 0.45); return }
    const s = this.net.get(this.toStrip[i]); if (!s) { this.gone(i, 0.5); return }
    this.strip[i] = s.id; this.st[i] = ST.WALK; if (this.toEnd[i] === 2) { this.s[i] = this.toS[i]; this.dir[i] = this.rnd() < 0.5 ? 1 : -1 } else { this.s[i] = this.toEnd[i] ? s.s1 : s.s0; this.dir[i] = this.toEnd[i] ? -1 : 1 }
    this.road[i] = 0; this.lane(i, s)
  }
  /** Broken or blocked footpaths: some stretches, and some people, use the edge of the road. */
  private lane(i: number, s: Strip) { const k = (Math.imul(s.id, 0x9E3779B1) ^ Math.floor(this.s[i] / 40) * 0x85EBCA6B) >>> 0, broken = (k >>> 8 & 255) / 255 < (s.paved > 0.7 ? 0.14 : 0.3); this.roadT[i] = s.side && !s.elevated && (broken && this.mood[i] > 0.25 || this.mood[i] > 0.86) ? 1 : 0 }
  /** two steps from a place in a queue: who has to squeeze past the others there does not give it up at once */
  private inLine(i: number) { const A = this.then[i] === 1 ? this.anchors[this.anc[i]] : undefined, k = this.slot[i] * 4; return !!A && A.kind === ANCHOR.QUEUE && Math.hypot(A.slot[k] - this.x[i], A.slot[k + 1] - this.z[i]) < 2.5 }
  private backToStrip(i: number) {
    if (this.floor[i] === this.floor[i]) { this.gone(i, 0.45); return }
    this.leaveSlot(i); let id = this.strip[i]; const s0 = id >= 0 ? this.net.get(id) : null; if (!s0) { id = this.stripAt(this.x[i], this.z[i], 40); if (id < 0) { this.gone(i, 0.5); return } this.s[i] = this.foundS; this.strip[i] = id }
    const s = this.net.get(id)!, p = this.net.point(s, this.s[i], 0, this.q), d = Math.hypot(p.x - this.x[i], p.z - this.z[i]); if (d < 2.5) { this.st[i] = ST.WALK; this.dir[i] = this.rnd() < 0.5 ? 1 : -1; this.lane(i, s); this.face[i] = NaN; return }
    this.path(i, 0); this.way_(i, p.x, p.z, 0); this.toStrip[i] = id; this.toS[i] = this.s[i]; this.toEnd[i] = 2
  }
  /** Things a walker may take into their head. */
  private whims(i: number, s: Strip, dt: number) {
    if (this.time < this.nextDo[i]) return; this.nextDo[i] = this.time + 1; void dt; const u = this.rnd(), ro = this.role[i]; this.lane(i, s)
    if (ro === ROLE.JOGGER) return
    if (this.toWhat[i] === -1 && this.rnd() < 0.35) this.seek(i); if (this.reach(i)) return
    if (this.tardy[i] || this.greets(i)) return // who is late has no whims
    const r = this.aim[i] === AIM.STROLL || u < 0.03 || u >= 0.12 ? u : 0.03 + (u - 0.03) * 2.2 // who has something to do passes by most of the other stalls and doors
    if (r < 0.018 && !s.elevated) { if (this.crossHere(i, s)) return }
    else if (r < 0.030 && this.road[i] < 0.3 && this.rain < 0.2) { if (this.trait(i, TRAIT.HASTE) > 0.72 || !this.stands(i)) return; this.stop(i, s.elevated || (s.inf?.[PLACE.LAKE] ?? 0) > 0.5 ? (this.rnd() < 0.7 ? ACT.SELFIE : ACT.LEAN) : this.size[i] > 1 ? ACT.CIRCLE : this.rnd() < 0.6 ? ACT.PHONE : ACT.CALL, this.between(6, 26)); return }
    else if (r < 0.085) { const a = this.freeAnchor(i, 28); if (a >= 0 && this.goAnchor(i, a)) return }
    else if (r < 0.12) for (let k = 0; k < this.doors.length; k++) { const d = this.doors[k]; if (Math.hypot(d.x - this.x[i], d.z - this.z[i]) < 22 && this.rnd() < d.w) { this.path(i, 2); this.way_(i, d.x, d.z, 0); return } }
    if (this.size[i] === 1 && ro !== ROLE.ELDER) { if (this.gear[i] & GEAR.PHONE) { if (r > 0.9) this.gear[i] &= ~GEAR.PHONE } else if (r > 0.985) this.gear[i] |= GEAR.PHONE }
  }
  /** Stops where one is, off the walking line. */
  private stop(i: number, act: number, secs: number) { this.st[i] = ST.AT; this.act[i] = act; this.t[i] = secs; this.nextDo[i] = 0; this.anc[i] = -1; const s = this.net.get(this.strip[i]); if (s) { const p = this.net.point(s, this.s[i], 0, this.p), out = Math.atan2(-p.tz * (s.side || 1), -(p.tx * (s.side || 1))); this.face[i] = act === ACT.LEAN ? out : act === ACT.SELFIE ? out + Math.PI : act === ACT.CAB || act === ACT.BUS ? out + Math.PI : this.h[i]; if (act === ACT.CIRCLE && this.w.soft) for (let k = 0; k < 4 && this.w.soft(this.x[i] + Math.sin(this.face[i]) * 1.1, this.z[i] - Math.cos(this.face[i]) * 1.1); k++) this.face[i] = wrap(this.face[i] + Math.PI / 2) /* the circle stands on the footpath, not in the bed */ } }

  /** Waves at something for a few seconds. */
  gesture(i: number, secs: number, x: number, z: number) { if (this.st[i] !== ST.AT) return; this.want[i] = CLIP.WAVE; this.nextDo[i] = this.time + secs; this.look(i, x, z, secs, 0) }
  // ------------------------------------------------------------------ standing about
  /** height of the raised floor a person stands on, NaN: on the ground */ floor = new Float32Array(MAXP).fill(NaN)
  private stay(A: Anchor, act = -1) { const k = A.kind; return A.raised || act === ACT.VENDOR ? 1e9 : k === ANCHOR.GATE || k === ANCHOR.CART || k === ANCHOR.SWEEP || k === ANCHOR.MILK ? 1e9 : k === ANCHOR.TEA ? this.between(60, 240) : k === ANCHOR.BUS ? this.between(60, 300) : k === ANCHOR.SHELTER ? 1e8 : k === ANCHOR.QUEUE ? 400 : k === ANCHOR.SEAT ? this.between(60, 260) : this.between(30, 150) }
  private attend(i: number, dt: number, r: Rider) {
    this.t[i] -= dt; const a = this.anc[i], act = this.act[i], A = a >= 0 ? this.anchors[a] : null; if (this.lost[i]) { // what fell is picked up, first of all or once they have let off steam
      if (this.want[i] === CLIP.PICK ? this.ca[i] === CLIP.PICK && this.pa[i] > 0.5 : act === ACT.SIT || act === ACT.LEAN) { this.gear[i] |= this.lost[i]; this.lost[i] = 0 } else if (this.want[i] !== CLIP.PICK && (a >= 0 || this.t[i] <= 0)) { const d = this.clipDur[CLIP.PICK] + 0.3; this.want[i] = CLIP.PICK; this.nextDo[i] = this.time + d; this.t[i] = Math.max(this.t[i], d); this.face[i] = this.h[i] } }
   
    if (act === ACT.CHAI && this.t[i] <= 0 && A?.crew) { this.act[i] = ACT.CUSTOMER; this.gear[i] &= ~GEAR.CUP; this.t[i] = this.between(90, 300); this.nextDo[i] = 0; return } // the night is long: the glass goes back and they stay
    if (act === ACT.GREET) { const j = this.mate[i]; if (this.t[i] <= 0 || j < 0 || this.st[j] !== ST.AT || this.mate[j] !== i || isRoad(this.w.surf(this.x[i], this.z[i])) /* pushed off the kerb: time to go on */) { this.mate[i] = -1; this.st[i] = ST.WALK; this.face[i] = NaN; this.nextDo[i] = this.time + 8; return } const bye = this.hello(i, j), d = ONCE[bye] ? this.clipDur[bye] : 1.5; if (this.t[i] < d) { if (this.want[i] !== bye) { this.want[i] = bye; this.nextDo[i] = 1e9; this.look(i, this.x[j], this.z[j], d, 0) } return } const t = this.turn(i); if (t) { if (this.time >= this.nextDo[i]) this.chat(i, t); if (this.lookFor[i] <= 0) this.regard(i, t, this.between(0.9, 2.2)) } return }
    if (act === ACT.SHELTER ? this.rain < 0.05 && this.t[i] < 1e8 - 4 - (i % 9) : this.t[i] <= 0 || act === ACT.GAWK && isRoad(this.w.surf(this.x[i], this.z[i]))) { if (a >= 0) this.errand(i, this.aim[i]); this.backToStrip(i); return }
    if (A && !A.on) { this.gone(i, 0.3); return }
    if (A && act === ACT.SWEEP) { // a few strokes, then a step further along the kerb; home when the morning is over
      this.hold[i] -= dt; if (this.hold[i] <= 0) { this.hold[i] = this.between(6, 13); if (this.hour > 9.3 || this.hour < 5) { this.leaveSlot(i); this.backToStrip(i); return }
        const S = A.slot, h = A.h, x = S[0] + Math.sin(h) * 1.3, z = S[1] - Math.cos(h) * 1.3; if (Math.hypot(x - A.x, z - A.z) > 22 || !walkable(this.w.surf(x, z)) || this.w.push(x, A.y, z, 0.3, this.o2)) A.h = wrap(h + Math.PI); else if (this.rnd() < 0.85) { S[0] = x; S[1] = z; S[2] = wrap(h + this.between(-0.5, 0.5)); A.who[0] = -1; this.toSlot(i, a, 0); return } }
    }
    if (A && act === ACT.MILK) { // bend down, then on foot to the other end: full one way, empty the other
      this.hold[i] -= dt; const q = 1 - this.slot[i]; if (this.hold[i] < 0.45 * this.clipDur[CLIP.PICK]) { if (q) this.gear[i] |= GEAR.CRATE; else this.gear[i] &= ~GEAR.CRATE } if (this.hold[i] <= 0) { A.who[this.slot[i]] = -1; this.toSlot(i, a, q); this.hold[i] = this.clipDur[CLIP.PICK] - 0.2; return }
    }
    if (A && act === ACT.QUEUE) { // one after the other: the first goes in, the others move up
      const q = this.slot[i], up = this.ahead(A, q); this.hold[i] -= dt; if (up < 0) { if (this.hold[i] <= 0) { let n = 0; for (let e = 0; e < A.cap; e++) if (A.who[e] >= 0) n++; if (n <= (A.need ?? 0) * 0.5 && this.pd[i] < 75) { this.hold[i] = this.between(5, 12); return } /* a short queue moves slowly, so that it does not melt away before one's eyes */ this.leaveSlot(i); this.path(i, 2); this.way_(i, A.slot[A.cap * 4], A.slot[A.cap * 4 + 1], 0); return } } else if (A.who[up] < 0 && this.hold[i] <= 0) { A.who[q] = -1; this.toSlot(i, a, up); this.hold[i] = this.between(3.5, 8); return }
    }
    if (A && A.bus && (act === ACT.BUS || act === ACT.SIT) && A.busAt > 0) { const b = A.bus; if (this.time >= this.nextDo[i]) { this.nextDo[i] = this.time + 1.5; this.look(i, b.x, b.z, 1.6, 0); if (act === ACT.BUS) this.want[i] = CLIP.IDLE } if (b.off < 2 && A.busAt > Math.hypot(b.x - this.x[i], b.z - this.z[i]) / 1.1 + 2.5 && this.rnd() < dt * 0.45) { this.into(i, b.x, b.z, b.ix, b.iz, 0.6); return } }
    if (A) this.face[i] = A.slot[this.slot[i] * 4 + 2]
    if (A && act === ACT.VENDOR && A.sells) this.trade(i, A, dt)
    else if (this.size[i] > 1 && circles(act)) { // a talk while they wait, drink or just stand there
      const t = this.turn(i); if (t) { if (this.time >= this.nextDo[i]) this.chat(i, t); if (this.lookFor[i] <= 0 && this.pd[i] < 60) this.regard(i, t, this.between(0.9, 2.2)) }
    } else if (this.time >= this.nextDo[i]) { const c = this.want[i] = this.pose(i, act); this.nextDo[i] = this.time + (ONCE[c] ? this.clipDur[c] - 0.3 : this.between(3.5, 9)) }
    // eyes: the talker in a circle, the road for those who wait
    if (this.lookFor[i] <= 0 && this.pd[i] < 45) {
      if (act === ACT.BUS || act === ACT.CAB || act === ACT.KERB) { if (this.rnd() < dt * (act === ACT.KERB ? 0.8 : 0.35)) { const s = this.face[i] + (this.rnd() < 0.75 ? 1.1 : -1); this.look(i, this.x[i] + Math.sin(s) * 25, this.z[i] - Math.cos(s) * 25, this.between(1.2, 3.5), 0) } }
      else if (act === ACT.GUARD || act === ACT.VENDOR || act === ACT.STAND) { if (this.pd[i] < 14 && !r.free && this.rnd() < dt * 0.5) this.look(i, r.x, r.z, this.between(1, 3), 1); else if (this.rnd() < dt * 0.2) { const s = this.h[i] + this.between(-1, 1); this.look(i, this.x[i] + Math.sin(s) * 9, this.z[i] - Math.cos(s) * 9, this.between(1, 3), 0) } }
    }
  }
  /** Tea is poured, then a glass goes to somebody who waits; food is packed, then the parcel is handed over and its buyer walks off. `hold` runs until the hand-over. */
  private trade(i: number, A: Anchor, dt: number) {
    if (this.want[i] === CLIP.GIVE && this.hold[i] > 0) { this.hold[i] -= dt; if (this.hold[i] <= 0) this.served(A) }
    if (this.time < this.nextDo[i]) return; const w = this.want[i], tea = A.sells === SELLS.TEA, work = tea ? CLIP.POUR : CLIP.PACK, waits = this.waiting(A) >= 0
    if (w === work && waits) { this.want[i] = CLIP.GIVE; this.hold[i] = this.clipDur[CLIP.GIVE] * 0.58; this.nextDo[i] = this.time + this.clipDur[CLIP.GIVE]; return }
    if (w === CLIP.GIVE && this.yes(i, Math.floor(this.time)) === CLIP.WOBBLE) { this.want[i] = CLIP.WOBBLE; this.nextDo[i] = this.time + this.clipDur[CLIP.WOBBLE] - 0.3; return } // there you are
    const r = this.rnd(), c = waits || r < 0.45 ? work : r < 0.8 ? CLIP.SERVE : CLIP.IDLE; this.want[i] = c; this.nextDo[i] = this.time + (c === work ? this.clipDur[work] * (r < 0.5 ? 1 : 2) : this.between(3, 7))
  }
  /** a customer at the counter who has nothing yet: its place, or -1 */
  private waiting(A: Anchor) { for (let q = 1; q < A.cap; q++) { const j = A.who[q]; if (j >= 0 && this.st[j] === ST.AT && this.act[j] === ACT.CUSTOMER && !(this.gear[j] & GEAR.CUP)) return q } return -1 }
  private served(A: Anchor) {
    const q = this.waiting(A); if (q < 0) return; const j = A.who[q]
    if (A.sells === SELLS.TEA) { this.gear[j] |= GEAR.CUP; this.act[j] = ACT.CHAI; this.t[j] = this.between(35, 90); this.want[j] = CLIP.CHAI; this.nextDo[j] = this.time + this.between(5, 9); return }
    if (this.rnd() < 0.45) { this.act[j] = ACT.EAT; this.t[j] = this.between(50, 140); this.want[j] = CLIP.EAT; this.nextDo[j] = this.time + 6; return }
    this.gear[j] |= GEAR.BAG; this.errand(j, AIM.FOOD); this.backToStrip(j)
  }
  private pose(i: number, act: number): number {
    const f = this.fidget(i, act); if (f >= 0) return f; const r = this.rnd()
    switch (act) {
      case ACT.CIRCLE: case ACT.CUSTOMER: return r < 0.7 ? this.poise(i) : r < 0.85 ? CLIP.IDLE : CLIP.IDLE2
      case ACT.CHAI: return r < 0.55 ? CLIP.CHAI : CLIP.HOLD
      case ACT.PHONE: case ACT.CAB: return r < 0.62 ? CLIP.PHONE : r < 0.8 ? CLIP.LOOK_OUT : r < 0.9 ? CLIP.IDLE : CLIP.CALL
      case ACT.CALL: return CLIP.CALL
      case ACT.KERB: return r < 0.6 ? CLIP.LOOK_OUT : r < 0.75 ? CLIP.PHONE : r < 0.9 ? CLIP.IDLE : CLIP.IDLE2
      case ACT.BUS: return r < 0.4 ? CLIP.PHONE : r < 0.7 ? CLIP.LOOK_OUT : r < 0.88 ? CLIP.IDLE : CLIP.IDLE2
      case ACT.GUARD: return r < 0.8 ? CLIP.GUARD : CLIP.IDLE2
      case ACT.VENDOR: return r < 0.7 ? CLIP.SERVE : CLIP.IDLE
      case ACT.SIT: return CLIP.SIT
      case ACT.SELFIE: return CLIP.SELFIE
      case ACT.LEAN: return CLIP.LEAN
      case ACT.QUEUE: return r < 0.3 ? CLIP.PHONE : r < 0.55 ? CLIP.LOOK_OUT : r < 0.8 ? CLIP.IDLE : CLIP.IDLE2
      case ACT.EAT: return CLIP.EAT
      case ACT.GAWK: return r < 0.42 ? CLIP.LOOK_OUT : r < 0.62 ? CLIP.POINT : r < 0.62 + 0.3 * this.trait(i, TRAIT.NOSE) ? CLIP.PHONE : CLIP.IDLE2
      case ACT.SWEEP: return CLIP.SWEEP
      case ACT.MILK: return CLIP.PICK
      default: return r < 0.5 ? CLIP.IDLE : r < 0.75 ? CLIP.IDLE2 : CLIP.PHONE
    }
  }
  /** Small things people do while they wait: a look at the watch, hands on the hips, a yawn, a stretch. -1: nothing. guess: how often */
  private fidget(i: number, act: number) {
    if (this.gear[i] & FULL || this.child[i]) return -1; const waits = act === ACT.BUS || act === ACT.CAB || act === ACT.QUEUE || act === ACT.STAND || act === ACT.KERB, works = act === ACT.GUARD || act === ACT.VENDOR; if (!waits && !works && act !== ACT.GAWK) return -1
    const u = this.rnd(), haste = this.tardy[i] ? 1 : this.trait(i, TRAIT.HASTE), late = this.hour < 8 || this.hour > 21 ? 2.2 : 1, c = this.want[i]; let e = 0; const is = (p: number) => { const a = u >= e && u < e + p; e += p; return a }
    if (act === ACT.GAWK) return is(0.09) ? CLIP.NO : is(0.06) ? CLIP.SHRUG : is(0.07) ? CLIP.VAST : is(0.1) ? CLIP.HIPS : -1
    if (waits && is(0.05 + 0.2 * haste) && c !== CLIP.WATCH) return CLIP.WATCH; if (waits && is(0.05 + 0.13 * this.trait(i, TRAIT.TEMPER))) return CLIP.HIPS
    return act === ACT.KERB ? -1 : is(0.035 * late) && c !== CLIP.YAWN ? CLIP.YAWN : is((works ? 0.045 : 0.012) * late) && c !== CLIP.STRETCH ? CLIP.STRETCH : -1
  }
  /** whose turn it is to talk in a group */ talks(i: number) { return this.voice(i) > 0 }
  private follow(i: number, dt: number) {
    const l = this.lead[i], x = this.x[i], z = this.z[i]; if (!this.st[l] || this.lead[l] !== l) { this.lead[i] = i; this.size[i] = 1; this.rank[i] = 0; this.strip[i] = -1; this.backToStrip(i); return }
    const ls = this.st[l], n = this.size[l], k = this.rank[i], act = this.act[l]; let tx: number, tz: number
    if (ls === ST.AT && circles(act)) { // a circle in front of the first one; who greets or looks at something has the others beside them
      const R = n < 3 ? 0.45 : 0.36 + n * 0.1, h = this.h[l], cx = this.x[l] + Math.sin(h) * R, cz = this.z[l] - Math.cos(h) * R, a = h + Math.PI + TAU * k / n + (n === 2 ? 0 : 0); tx = cx + Math.sin(a) * R; tz = cz - Math.cos(a) * R; this.face[i] = Math.atan2(cx - x, -(cz - z))
      const t = this.turn(i); if (t) { if (this.time >= this.nextDo[i]) this.chat(i, t); if (this.lookFor[i] <= 0 && this.pd[i] < 60) this.regard(i, t, this.between(0.9, 2.2)) }
    } else {
      const s = this.net.get(this.strip[l]), wide = ls === ST.AT ? 2 : s ? this.net.point(s, this.s[l], 0, this.p).half : 1, h = this.h[l], file = ls !== ST.AT && (wide < 0.42 && ls === ST.WALK && this.road[l] < 0.5 || this.filed(l, h)), row = file ? 1 : wide > 1.1 ? 3 : 2
      const c = k % row, back = Math.floor(k / row), side = file ? (k & 1 ? 0.12 : -0.12) : (c & 1 ? 1 : -1) * Math.ceil(c / 2) * 0.62 * (k & 1 || row < 3 ? 1 : 1), bk = file ? k * 0.95 : back * 0.95 + (c ? 0.08 : 0), si = Math.sin(h), co = -Math.cos(h)
      tx = this.x[l] - co * side - si * bk; tz = this.z[l] + si * side - co * bk; if (!file && this.held[i] === l && this.canLead(i, l)) { this.meet(i, l); tx = this.o5[0]; tz = this.o5[1] }
      if (ls === ST.AT && this.green(tx, tz)) { let ok = false; for (const [a, b] of BESIDE) { tx = this.x[l] - co * a - si * b; tz = this.z[l] + si * a - co * b; if (!this.green(tx, tz) && !this.crowdedBy(tx, tz, i)) { ok = true; break } } if (!ok) { tx = x; tz = z } }
      this.face[i] = ls === ST.AT || ls === ST.WAIT ? this.h[l] : NaN
      if (ls === ST.AT && this.time >= this.nextDo[i]) { this.nextDo[i] = this.time + this.between(3, 7); this.want[i] = act === ACT.LEAN ? CLIP.LEAN : act === ACT.GREET ? this.rnd() < 0.3 ? this.yes(i, Math.floor(this.time)) : this.poise(i) : this.rnd() < 0.3 ? CLIP.WAVE : CLIP.IDLE }
      if (ls === ST.AT && act === ACT.GREET && this.mate[l] >= 0 && this.lookFor[i] <= 0 && this.pd[i] < 60) { const j = this.rnd() < 0.6 ? this.mate[l] : l; this.look(i, this.x[j], this.z[j], this.between(0.9, 2.5), 0) } // listens to the two
      if (ls !== ST.AT && this.pd[i] < 40) for (const q of k === 1 ? [i, l] : [i]) if (this.lookFor[q] <= 0 && this.rnd() < dt * 0.6) { const t = this.turn(q), m = q === l ? 0 : k, j = t && !this.hush(l) ? this.member(t.who === m ? t.to : Math.max(0, t.who)) : q; if (j !== q) this.look(q, this.x[j], this.z[j], this.between(0.8, 2), 0) } // friends look at who speaks, the first one too
    }
    const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz), still = ls === ST.AT || ls === ST.WAIT; if (this.nVeh && !still && d > 0.3) { // on the road everyone minds the cars for themselves
      const o = l * 18 + this.wi[l] * 3, led = ls === ST.PATH && this.wi[l] > 0 && this.wp[o - 1] === 1, ax = led ? this.wp[o] - this.x[l] : dx, az = led ? this.wp[o + 1] - this.z[l] : dz, L = Math.hypot(ax, az) || 1, ux = ax / L, uz = az / L, on = isRoad(this.w.surf(x, z))
      if (on || isRoad(this.w.surf(x + ux * 0.9, z + uz * 0.9))) { const g = this.gap(i, x, z, x + ux * 9, z + uz * 9, 1.5); if (on && this.inWay) { this.gx[i] = ux * 3.3; this.gz[i] = uz * 3.3; this.hurry[i] = 0.6; return } if (g < 0.2) { this.gx[i] = this.gz[i] = 0; if (d > 25) { this.lead[i] = i; this.size[i] = 1; this.rank[i] = 0; this.backToStrip(i) } return } }
    }
    let gx = (still ? 0 : this.vx[l]) + dx * 1.5, gz = (still ? 0 : this.vz[l]) + dz * 1.5; if (still && d < 0.16) gx = gz = 0
    const lim = Math.max(1.1, Math.hypot(this.vx[l], this.vz[l]) * 1.45), L = Math.hypot(gx, gz); if (L > lim) { gx *= lim / L; gz *= lim / L } if (still && d > 0.6) this.face[i] = NaN
    this.gx[i] = gx; this.gz[i] = gz; if (d > 25) { this.lead[i] = i; this.size[i] = 1; this.rank[i] = 0; this.backToStrip(i) }
  }
  /** is this a place to stand and talk, also when somebody squeezes past: not on the carriageway, no flower bed within half a step */
  private stands(i: number) {
    const w = this.w, x = this.x[i], z = this.z[i]; for (let k = 0; k < 5; k++) { const a = x + (k === 1 ? 0.5 : k === 2 ? -0.5 : 0), b = z + (k === 3 ? 0.5 : k === 4 ? -0.5 : 0); if (isRoad(w.surf(a, b)) || w.soft?.(a, b)) return false } return true
  }
  private green(x: number, z: number) { return !!(this.w.soft?.(x, z) || this.w.bush?.(x, z)) }
  /** somebody else already stands there */
  private crowdedBy(x: number, z: number, i: number) { const a = Math.floor(x / HC), b = Math.floor(z / HC); for (let p = a - 1; p <= a + 1; p++) for (let q = b - 1; q <= b + 1; q++) for (let k = this.head[this.key(p, q)]; k >= 0; k = this.nextIn[k]) if (k !== i && (this.x[k] - x) ** 2 + (this.z[k] - z) ** 2 < 0.27) return true; return false }
  /** No room for two abreast beside the first one (a bed, a wall): all walk in file until there has been room again for a while. */
  private filed(l: number, h: number) {
    if (this.time >= this.fileAt[l]) { const c = Math.cos(h), s = Math.sin(h), x = this.x[l], z = this.z[l], no = (q: number) => this.green(x + c * q, z + s * q) || this.pd[l] < 60 && this.w.push(x + c * q, this.y[l], z + s * q, 0.2, this.o2); const tight = no(0.62) || this.size[l] > 2 && no(-0.62) ? 1 : 0; this.fileAt[l] = this.time + (tight ? 2.5 : 0.4); this.inFile[l] = tight }
    return this.inFile[l] > 0
  }
  private fileAt = new Float64Array(MAXP); private inFile = new Uint8Array(MAXP)
  private o4 = new Float32Array(2); private o5 = new Float32Array(2)
  /** Where the clips WALK_LEAD and WALK_HAND hold the hand: metres to the right and back of the feet. Set by the drawing with the body; NaN: no such clip or no small child. */ palm = new Float32Array(MAXP * 2).fill(NaN)
  /** who leads this child, -1: nobody */ held = new Int16Array(MAXP).fill(-1); /** 1 while the hands are joined; for the grown-up too */ grasp = new Uint8Array(MAXP); private late = new Float32Array(MAXP); private offX = new Float32Array(MAXP); private offZ = new Float32Array(MAXP)
  private canLead(i: number, p: number) { const v = Math.hypot(this.vx[p], this.vz[p]), s = this.st[p]; return (s === ST.WALK || s === ST.PATH) && this.st[i] === ST.FOLLOW && v > 0.4 && v < 1.7 && this.palm[i * 2] === this.palm[i * 2] && this.palm[p * 2] === this.palm[p * 2] && !(this.gear[p] & (GEAR.PHONE | GEAR.UMBRELLA | GEAR.CRATE)) && !(this.gear[i] & GEAR.UMBRELLA) && this.hand[p] <= 0 && this.time >= this.late[i] }
  /** Where child i stands when its hand is in the hand of p, in o5. */
  private meet(i: number, p: number) { const C = Math.cos(this.h[p]), S = Math.sin(this.h[p]), a = this.palm[p * 2] - this.palm[i * 2], b = this.palm[p * 2 + 1] - this.palm[i * 2 + 1]; this.o5[0] = this.x[p] + C * a - S * b; this.o5[1] = this.z[p] + S * a + C * b }
  /** Small children walk at the hand of whoever leads them: once beside each other they join hands, and let go when one stops, dodges or finds no room. */
  private hands(dt: number) {
    for (let i = 0; i < this.max; i++) { const p = this.held[i]; if (p < 0) continue; if (!this.st[i] || !this.st[p] || this.lead[i] !== p) { this.held[i] = -1; this.grasp[i] = 0; this.grasp[p] = 0; continue }
      const ok = this.canLead(i, p); if (!ok) { if (this.grasp[i]) this.grasp[i] = this.grasp[p] = 0; continue } this.meet(i, p); const X = this.o5[0], Z = this.o5[1]
      if (!this.grasp[i]) { const dx = this.x[i] - X, dz = this.z[i] - Z; if (dx * dx + dz * dz > 0.05 || Math.abs(wrap(this.h[i] - this.h[p])) > 0.5) continue; this.grasp[i] = this.grasp[p] = 1; this.offX[i] = dx; this.offZ[i] = dz }
      if (this.pd[i] < 60 && this.w.push(X, this.y[i], Z, 0.16, this.o2) || this.green(X, Z)) { this.grasp[i] = this.grasp[p] = 0; this.late[i] = this.time + 4; continue }
      const f = Math.exp(-dt * 5), a = this.x[i], b = this.z[i]; this.offX[i] *= f; this.offZ[i] *= f; this.x[i] = X + this.offX[i]; this.z[i] = Z + this.offZ[i]; this.h[i] = wrap(this.h[i] + wrap(this.h[p] - this.h[i]) * (1 - Math.exp(-dt * 8)))
      if (dt > 0) { const k = 1 - Math.exp(-dt / 0.12); this.vx[i] = this.vx[p] + ((this.x[i] - a) / dt - this.vx[p]) * k * 0.5; this.vz[i] = this.vz[p] + ((this.z[i] - b) / dt - this.vz[p]) * k * 0.5 } }
  }
  /** Bodies are solid to each other: a velocity never carries anybody closer than 0.62 m to a stranger or 0.54 m to a friend, and whoever stands closer is let out softly. Who has stood jammed for a while may squeeze past. */
  private apart(i: number, vx: number, vz: number, dt: number) {
    const x = this.x[i], z = this.z[i], y = this.y[i], cx = Math.floor(x / HC), cz = Math.floor(z / HC), mine = this.lead[i], still = this.st[i] === ST.AT || this.st[i] === ST.HELP && this.act[i] !== AID.COME /* who kneels beside the rider stays there */, v0 = Math.max(1.1, Math.hypot(vx, vz)), tight = Math.min(0.16, this.t2[i] * 0.08)
    for (let pass = 0; pass < 2; pass++) { let any = false
      for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) for (let j = this.head[this.key(a, b)]; j >= 0; j = this.nextIn[j]) {
        if (j === i || !this.st[j] || this.held[i] === j || this.held[j] === i) continue; const dx = x - this.x[j], dz = z - this.z[j], d2 = dx * dx + dz * dz; if (d2 > 0.9 || Math.abs(y - this.y[j]) > 1) continue
        const sj = this.st[j], rest = sj === ST.AT || sj === ST.FALL || sj === ST.HELP && this.act[j] !== AID.COME; if (still && rest) continue /* the places of an activity are laid out apart */
        const d = Math.sqrt(d2), nx = d > 0.01 ? dx / d : i < j ? 1 : -1, nz = d > 0.01 ? dz / d : 0, room = d - (this.lead[j] === mine ? 0.54 : rest && this.anc[i] >= 0 && this.anc[j] === this.anc[i] ? 0.42 /* past the others to one's place at a stall */ : 0.62 - tight), need = room > 0 ? -room / Math.max(0.1, dt) * 0.5 : Math.min(0.7, -room * 4), fix = need - ((vx - this.vx[j]) * nx + (vz - this.vz[j]) * nz)
        if (fix <= 0) continue; const k = fix * (rest ? 1 : still ? (this.st[i] === ST.HELP ? 0 : 0.25) : pass ? 0.5 : 0.6); vx += nx * k; vz += nz * k; any = true
      }
      if (!any) break
    }
    const v = Math.hypot(vx, vz), k = v > v0 ? v0 / v : 1; this.o4[0] = vx * k; this.o4[1] = vz * k
  }
  /** the one with this rank in the group of l */ private of(l: number, k: number) { if (k > 0) for (let j = 0; j < this.max; j++) if (this.st[j] && this.lead[j] === l && this.rank[j] === k) return j; return l }
  private member(k: number) { return this.duo[1] < 0 ? this.of(this.duo[0], k) : this.duo[k ? 1 : 0] }
  /** The turn in the group of i, a new one if the last is over; null for whoever is alone. Sets up `member`. */
  private turn(i: number): Turn | null {
    const m = this.st[i] === ST.AT && this.act[i] === ACT.GREET ? this.mate[i] : -1, l = this.lead[i], G = this.party; if (m < 0 && this.size[l] < 2) return null
    this.duo[0] = m < 0 ? l : Math.min(i, m); this.duo[1] = m < 0 ? -1 : Math.max(i, m); G.size = m < 0 ? this.size[l] : 2; const key = m < 0 ? l : MAXP + this.duo[0], t = this.turns.get(key)
    if (!t) { const n = begin(this.time, G, this.dice); this.turns.set(key, n); return n } return this.time >= t.until || t.who >= G.size || t.to >= G.size ? next(t, this.time, G, this.dice) : t
  }
  private readonly dice = () => this.rnd()
  private place(i: number) { return this.st[i] === ST.AT && this.act[i] === ACT.GREET && this.mate[i] >= 0 ? +(i > this.mate[i]) : this.rank[i] }
  /** Something to point at: the place of a fall, or the player who comes by. */
  private marvel(at: Float32Array) {
    const i = this.duo[0], r = this.rider, X = this.x[i], Z = this.z[i]; if (this.time < this.story && Math.hypot(this.storyX - X, this.storyZ - Z) < 45 && Math.hypot(this.storyX - X, this.storyZ - Z) > 2) { at[0] = this.storyX; at[1] = this.storyZ; return true }
    if (!r || r.free || this.pd[i] < 3 || this.pd[i] > 35 || r.speed < 2 && this.pd[i] > 14) return false; at[0] = r.x; at[1] = r.z; return true
  }
  /** Friends on the way say nothing for three tenths of the time, and while the first of them has a word with somebody else. */
  private hush(l: number) { const s = this.st[l]; return s === ST.AT ? this.act[l] === ACT.GREET : s !== ST.WAIT && (Math.floor(this.time / 9) + l * 7) % 10 >= 7 }
  /** What the mouth of i does in a conversation: 0 shut, 1 talks, 2 laughs; -1: they are in none. */
  voice(i: number) {
    const t = this.turn(i); if (!t) return -1; if (this.turns.get(MAXP + this.duo[0]) !== t && this.hush(this.lead[i])) return 0; if (t.move === MOVE.LAUGH) return 2; return t.who === this.place(i) && this.time >= t.from ? t.move === MOVE.NO || t.move === MOVE.YES ? +(this.time < t.from + 0.9) : 1 : 0
  }
  /** Takes part in the talk: a gesture, once, or the own way of standing until the turn is over. */
  private chat(i: number, t: Turn) {
    const k = this.place(i), mark = t.n * 2, was = this.took[i], T = this.time, idle = this.poise(i)
    if (was !== mark && was !== mark + 1 && k !== t.who) { this.took[i] = mark; this.want[i] = idle; this.nextDo[i] = t.from + (t.move === MOVE.LAUGH ? this.between(0.1, 0.5) : this.between(0.35, 0.75) * (t.until - t.from)); return } // first one listens
    const s = shows(t, k, this.party, this.dice, was === mark + 1), c = this.sign(i, s, t); this.took[i] = mark + 1
    if (c < 0 || c === this.want[i] && ONCE[c]) { this.want[i] = idle; this.nextDo[i] = Math.max(T + 0.4, Math.min(t.until, T + this.between(2.5, 6))); return }
    this.want[i] = c; this.nextDo[i] = ONCE[c] ? T + this.clipDur[c] - 0.3 : Math.max(T + 0.6, Math.min(t.until, T + this.between(2.5, 6)))
  }
  /** The clip for a sign, -1: none. Full hands stay where they are. */
  private sign(i: number, s: number, t: Turn) {
    const full = this.gear[i] & FULL; switch (s) {
      case SIGN.NOD: return this.yes(i, t.n); case SIGN.NO: return CLIP.NO; case SIGN.LAUGH: return full & (GEAR.CUP | GEAR.CRATE) ? -1 : CLIP.LAUGH; case SIGN.SHRUG: return full & ~GEAR.BAG ? CLIP.NO : CLIP.SHRUG
      case SIGN.SHOW: return full & ~GEAR.CUP ? -1 : this.show(i, t.x, t.z); case SIGN.TALK: return full ? -1 : CLIP.TALK; case SIGN.TELL: return full ? -1 : CLIP.TELL; case SIGN.ASK: return full ? -1 : CLIP.ASK
      case SIGN.PLEAD: return full ? -1 : CLIP.PLEAD; case SIGN.VAST: return full ? -1 : CLIP.VAST; case SIGN.SCOLD: return full ? -1 : CLIP.SCOLD; case SIGN.FLICK: return full ? -1 : CLIP.FLICK }
    return -1
  }
  /** Points at a place with the arm on that side; at what is behind them only with a nod of the head. */
  private show(i: number, x: number, z: number) { const a = wrap(Math.atan2(x - this.x[i], -(z - this.z[i])) - this.h[i]); return Math.abs(a) < 0.45 ? this.gear[i] & FULL ? CLIP.NOD : CLIP.POINT : a > 0 && this.gear[i] & FULL ? CLIP.NOD : a < 0 ? CLIP.THERE : CLIP.THERE_R }
  /** How i stands when listening: arms folded, hands in the pockets or on the hips. Now and then another way. guess: the shares */
  private poise(i: number) { const g = this.gear[i]; if (g & GEAR.CUP) return this.rnd() < 0.4 ? CLIP.CHAI : CLIP.HOLD; if (g & FULL) return CLIP.IDLE; const u = part(this.seed[i] + Math.floor(this.time / 45 + i * 0.37), 61); return u < 0.3 ? CLIP.LISTEN : u < 0.52 ? CLIP.IDLE2 : u < 0.52 + 0.3 * this.trait(i, TRAIT.NERVE) ? CLIP.HIPS : CLIP.IDLE }
  /** Where somebody in a talk looks. */
  private regard(i: number, t: Turn, secs: number) { const g = gaze(t, this.time, this.place(i), this.rnd()); if (g === -1) this.look(i, t.x, t.z, secs, 0); else if (g >= 0) { const j = this.member(g); if (j !== i) this.look(i, this.x[j], this.z[j], secs, 0) } else { this.lookFor[i] = 0; const a = this.h[i] + this.between(-0.7, 0.7); this.look(i, this.x[i] + Math.sin(a) * 6, this.z[i] - Math.cos(a) * 6, secs * 0.6, 0) } }

  // ------------------------------------------------------------------ the rider and other surprises
  look(i: number, x: number, z: number, secs: number, me: number) { this.lookX[i] = x; this.lookZ[i] = z; this.lookFor[i] = secs; this.lookMe[i] = me }
  private threat(i: number, r: Rider, dt: number) {
    if (this.lookMe[i] && this.lookFor[i] > 0) { this.lookX[i] = r.x; this.lookZ[i] = r.z }
    this.calm[i] -= dt; const st = this.st[i]; if (st === ST.FALL) return
    const dx = this.x[i] - r.x, dz = this.z[i] - r.z, d = this.pd[i], v = Math.hypot(r.vx, r.vz)
    if (r.foot) { // two people: they bump shoulders, and only somebody who runs into them makes them stumble
      if (d < 0.46 && Math.abs(this.y[i] - r.y) < 1.5) { const k = (0.46 - d) / (d || 1); this.x[i] += dx * k; this.z[i] += dz * k; const rel = ((r.vx - this.vx[i]) * dx + (r.vz - this.vz[i]) * dz) / (d || 1); if (rel > 3.4 && this.calm[i] < 0.6 && !this.child[i]) { this.knock(i, r, 2, 1); return } }
    } else if (d < 0.95 && Math.abs(this.y[i] - r.y) < 1.5) { // touching the bike
      const hx = Math.sin(r.heading), hz = -Math.cos(r.heading), al = dx * hx + dz * hz, si = -dx * hz + dz * hx
      if (Math.abs(al) < 0.98 && Math.abs(si) < 0.52) { const k = Math.sign(si || 1) * (0.52 - Math.abs(si)); this.x[i] += -hz * k; this.z[i] += hx * k; const rel = Math.hypot(r.vx - this.vx[i], r.vz - this.vz[i]); if (rel > 1.4 && this.calm[i] < 0.6) { this.knock(i, r, rel, Math.sign(si || 1)); return } }
    }
    if (v < (r.foot ? 3.2 : 1.4) || this.calm[i] > 0 || st === ST.ROW) return
    const rx = r.vx - this.vx[i], rz = r.vz - this.vz[i], rr = rx * rx + rz * rz, tc = (dx * rx + dz * rz) / rr; if (tc < 0 || tc > 2.2) return
    const mx = dx - rx * tc, mz = dz - rz * tc, miss = Math.hypot(mx, mz), pathRide = this.onPath > 0.3
    if (miss < 0.95 && tc < (pathRide ? 1.5 : 1.05) + (1 - this.trait(i, TRAIT.NERVE)) * 0.4 + Math.max(0, this.grudge[i]) * 0.4) this.dodge(i, r, tc, mx, mz, miss)
    else if (miss < 1.5 && tc < 0.3 && v > 4.5) { this.calm[i] = 5; this.minds(i, 0.22); this.look(i, r.x, r.z, 2.2, 1); if (this.trait(i, TRAIT.NERVE) > 0.8) { if (this.trait(i, TRAIT.TEMPER) > 0.5) this.shout(i, 1.5) } /* does not even flinch */ else if (st !== ST.DODGE && st !== ST.SCATTER) { this.begin(i); this.st[i] = ST.DODGE; this.t[i] = 0.55; const m = miss || 1; this.vx[i] += mx / m * 0.9; this.vz[i] += mz / m * 0.9; this.gx[i] = mx / m * 0.35; this.gz[i] = mz / m * 0.35; this.play(i, CLIP.JUMP_BACK, 0.12, true); this.drop(i); this.dodges++ } if (this.rnd() < 0.9 * this.trait(i, TRAIT.TEMPER)) this.say(i, SAY.NEAR) }
    else if (pathRide && miss < 1.7 && tc < 1 + (1 - this.trait(i, TRAIT.NERVE)) * 1.2 && d < 15) this.scatter(i, r, dx, dz)
    else if (d < 12 && this.rnd() < dt * 0.5 && this.lookFor[i] <= 0) this.look(i, r.x, r.z, this.between(0.8, 2), 1)
  }
  private onPath = 0
  private begin(i: number) { const s = this.st[i]; if (s !== ST.DODGE && s !== ST.SCATTER && s !== ST.FALL) this.prev[i] = s }
  private dodge(i: number, r: Rider, tc: number, mx: number, mz: number, miss: number) {
    this.begin(i); this.dodges++; this.calm[i] = 1.6; this.minds(i, 0.3); const v = Math.hypot(r.vx, r.vz) || 1; let sx: number, sz: number
    if (miss > 0.1) { sx = mx / miss; sz = mz / miss } else { const k = i & 1 ? 1 : -1; sx = -r.vz / v * k; sz = r.vx / v * k }
    if (isRoad(this.w.surf(this.x[i], this.z[i])) && !isRoad(this.w.surf(this.x[i] - sx * 1.6, this.z[i] - sz * 1.6)) && isRoad(this.w.surf(this.x[i] + sx * 1.6, this.z[i] + sz * 1.6)) && tc > 0.6) { sx = -sx; sz = -sz }
    this.look(i, r.x, r.z, 2.6, 1); const need = 1.25 - miss
    if (tc < 0.7) { this.st[i] = ST.DODGE; this.t[i] = 0.75; const k = Math.min(3.2, need / 0.32); this.gx[i] = sx * k; this.gz[i] = sz * k; this.vx[i] = sx * k; this.vz[i] = sz * k; this.face[i] = Math.atan2(-sx - r.vx / v * 0.8, sz + r.vz / v * 0.8); this.play(i, CLIP.JUMP_BACK, 0.09, true); this.drop(i); if (this.rnd() < 0.35 + 0.7 * this.trait(i, TRAIT.TEMPER)) this.say(i, SAY.NEAR) }
    else { this.st[i] = ST.SCATTER; this.t[i] = Math.min(0.9, need / 1.6 + 0.2); const k = Math.min(2.4, need / Math.max(0.35, tc - 0.3)); this.gx[i] = sx * k; this.gz[i] = sz * k; this.face[i] = NaN; if (this.rnd() < 0.2) this.say(i, SAY.NEAR) }
  }
  private scatter(i: number, r: Rider, dx: number, dz: number) { this.begin(i); this.st[i] = ST.SCATTER; this.calm[i] = 2.5; this.minds(i, 0.2); this.t[i] = this.between(0.7, 1.3); const v = Math.hypot(r.vx, r.vz) || 1, ux = r.vx / v, uz = r.vz / v, side = Math.sign(-dx * uz + dz * ux || (i & 1 ? 1 : -1)); this.gx[i] = (-uz * side + ux * 0.25) * 2.4; this.gz[i] = (ux * side + uz * 0.25) * 2.4; this.face[i] = NaN; if (this.rnd() < 0.6 * this.trait(i, TRAIT.TEMPER)) this.say(i, SAY.FOOTPATH) }
  private knock(i: number, r: Rider, rel: number, side: number) {
    if (rel > 5 && !r.foot && this.body) { const vx = r.vx - this.vx[i], vz = r.vz - this.vz[i], hx = Math.sin(r.heading), hz = -Math.cos(r.heading), ax = vx / rel - hz * side * .35, az = vz / rel + hx * side * .35, l = Math.hypot(ax, az) || 1; if (this.fling(i, { x: this.x[i] - ax / l * .15 + hz * side * .1, y: this.y[i] + .62, z: this.z[i] - az / l * .15 - hx * side * .1, dx: ax / l, dy: .12, dz: az / l, power: Math.min(2.4, rel * .19) })) { this.say(i, SAY.HIT); this.struck?.(i, rel); return } }
    this.begin(i); this.hits++; this.minds(i, 1); this.leaveSlot(i); this.calm[i] = 6; const v = rel || 1, k = Math.min(3.2, rel * 0.45), hx = Math.sin(r.heading), hz = -Math.cos(r.heading)
    this.vx[i] = r.vx / v * k - hz * side * 0.9; this.vz[i] = r.vz / v * k + hx * side * 0.9; this.face[i] = Math.atan2(this.vx[i], -this.vz[i]); this.st[i] = ST.FALL; this.t2[i] = 0; this.say(i, SAY.HIT)
    if (rel > 2.6) this.struck?.(i, rel)
    if (rel > 3.6) { this.act[i] = 1; this.t[i] = this.clipDur[CLIP.FALL]; this.play(i, CLIP.FALL, 0.08, true) } else { this.act[i] = 4; this.t[i] = this.clipDur[CLIP.STUMBLE]; this.play(i, CLIP.STUMBLE, 0.1, true) }
  }
  // ---- bodies that go limp (limp.ts). This file knows no bones: index.ts sets `body`, and without it people fall as a clip.
  body: Body | null = null
  /** Person i goes limp from a blow at (x, y, z) along (dx, dy, dz), power 1 = a full swing. One who lies already gets it as well. False: a child, nobody, or no body free. */
  fling(i: number, hit: Blow): boolean {
    const st = this.st[i]; if (!st || !this.body || this.child[i] || this.role[i] === ROLE.CHILD || !this.fadeTo[i]) return false; const down = this.limp(i); if (!this.body.fling(i, hit, down)) return false; this.hits++; this.minds(i, 1); if (!down) this.lie(i); return true
  }
  /** Limp, lying or getting up. */
  limp(i: number) { return this.st[i] === ST.FALL && this.act[i] === 5 }
  private lie(i: number) { this.begin(i); this.leaveSlot(i); this.calm[i] = 6; this.st[i] = ST.FALL; this.act[i] = 5; this.t[i] = 0; this.t2[i] = 0; this.dazed[i] = 1; this.vx[i] = this.vz[i] = 0; this.yaw[i] = 0; this.lookFor[i] = 0; this.ca[i] = this.cb[i] = CLIP.IDLE; this.pa[i] = this.pb[i] = 0; this.mix[i] = 1; this.gear[i] &= ~(GEAR.BAG | GEAR.BROOM | GEAR.UMBRELLA | GEAR.CRATE | GEAR.PHONE | GEAR.CUP) }
  /** Whoever sat on a two-wheeler that was knocked over: a new person with that very body, limp at once. Their number, or -1. */
  thrown(t: Seated, hit: Blow): number {
    if (!this.body) return -1; const i = this.enlist(t.x, t.y, t.z, t.h, ROLE.OFFICE, t.fem ? 1 : 0); if (i < 0) return -1; this.seed[i] = t.seed; traits(t.seed, this.role[i], this.nature, i * TRAITS); this.fade[i] = 1; if (t.lid) this.gear[i] = GEAR.HELMET
    if (!this.body.thrown(i, t, hit)) { this.gone(i, 9); return -1 } this.hits++; this.lie(i); return i
  }
  // ---- the player on foot, with a bat (quarrel.ts)
  /** thinks for people in state ROW; hears when one of them is on their feet again */ rowing: ((i: number, dt: number, r: Rider) => void) | null = null; rowUp: ((i: number) => void) | null = null; /** how badly beaten, 0..1 (quarrel.ts): shown by wounds.ts, and it slows them down */ readonly hurt = new Float32Array(MAXP); /** the player's machine has knocked somebody down at so many m/s */ struck: ((i: number, rel: number) => void) | null = null; private dazed = new Uint8Array(MAXP); /** 1 reels from a punch, 2 holds up a hand */ private reels = new Uint8Array(MAXP); private enrolled = new Uint8Array(MAXP)
  /** Somebody new at a place, in state ROW: a driver who gets out. -1 if there is no room. */
  enlist(x: number, y: number, z: number, h: number, role: number, fem: number) {
    let i = this.slotFree(); if (i < 0) { let far = 30; for (let k = 0; k < this.max; k++) if (this.st[k] === ST.WALK && this.lead[k] === k && this.size[k] === 1 && this.pd[k] > far) { far = this.pd[k]; i = k } if (i < 0) return -1; this.free(i) }
    this.make(i, x, y, z, role, fem, 5); this.gear[i] = 0; this.h[i] = wrap(h); this.st[i] = ST.ROW; this.enrolled[i] = 1; this.dazed[i] = 0; this.pace[i] = 1.5; this.think[i] = 0; this.pd[i] = Math.hypot(x - this.lx, z - this.lz); return i
  }
  /** Back to being one of the crowd. */
  amble(i: number) { this.enrolled[i] = 0; this.strip[i] = this.stripAt(this.x[i], this.z[i], 40); if (this.strip[i] < 0) { this.st[i] = ST.WALK; this.gone(i, 1) } else { this.st[i] = ST.WALK; this.backToStrip(i) } }
  /** Runs from a place for so many seconds. */
  private run(i: number, x: number, z: number, secs: number) { this.begin(i); this.st[i] = ST.SCATTER; this.t[i] = secs; this.calm[i] = secs; const dx = this.x[i] - x, dz = this.z[i] - z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, -dz) + this.between(-0.5, 0.5), v = 3.2 * (1 - .5 * this.hurt[i] ** 2); void d; this.gx[i] = Math.sin(a) * v; this.gz[i] = -Math.cos(a) * v; this.face[i] = NaN }
  /** The bat or a fist meets person i on its way (dx, dz): staggers, or goes down for some seconds. Never a child, and nobody who lies already. */
  strike(i: number, dx: number, dz: number, down: boolean) {
    const st = this.st[i]; if (!st || this.child[i] || this.role[i] === ROLE.CHILD || st === ST.FALL && this.act[i] !== 4) return false; this.begin(i); this.hits++; this.minds(i, 1); this.leaveSlot(i); this.calm[i] = 6; this.reels[i] = 0; const k = down ? 1.9 : 1.3
    this.vx[i] = dx * k; this.vz[i] = dz * k; this.face[i] = Math.atan2(dx, -dz); this.st[i] = ST.FALL; this.t2[i] = 0; this.dazed[i] = 1; if (down) { this.act[i] = 1; this.t[i] = this.clipDur[CLIP.FALL]; this.play(i, CLIP.FALL, 0.07, true) } else { this.act[i] = 4; this.t[i] = this.clipDur[CLIP.STUMBLE]; if (this.ca[i] === CLIP.STUMBLE) this.pa[i] = .06; this.play(i, CLIP.STUMBLE, 0.08, true) } return true
  }
  /** A fist meets them: they reel back facing whoever hit them, `v` m/s at first, hold up a hand, and only then run. */
  reel(i: number, dx: number, dz: number, v: number, clip: number = CLIP.STUMBLE) {
    if (!this.strike(i, dx, dz, false)) return false; this.reels[i] = 1; this.vx[i] = dx * v; this.vz[i] = dz * v; this.face[i] = Math.atan2(-dx, dz); this.h[i] = wrap(this.h[i] + wrap(this.face[i] - this.h[i]) * .6); this.t[i] = .62; if (this.ca[i] !== clip) this.play(i, clip, .07, true); return true
  }
  /** Somebody lashes out: whoever is near runs, whoever is further off looks. */
  scare(x: number, z: number, reach: number, not = -1) { for (let i = 0; i < this.max; i++) { const st = this.st[i]; if (!st || i === not || st === ST.FALL || st === ST.ROW || this.act[i] === ACT.SIT && st === ST.AT) continue; const d = Math.hypot(this.x[i] - x, this.z[i] - z); if (d < reach && d > 3.5 && this.trait(i, TRAIT.NERVE) > 0.76) { this.look(i, x, z, 5, 0); if (this.trait(i, TRAIT.TEMPER) > 0.5) this.shout(i, 2.2) } /* stands their ground */ else if (d < reach && st !== ST.SCATTER && this.floor[i] !== this.floor[i]) this.run(i, x, z, this.between(1.2, 2) + 1.6 * (1 - this.trait(i, TRAIT.NERVE))); else if (d < reach * 3) this.look(i, x, z, this.between(2, 5), 0) } }
  /** Horn or bell: heads turn; those on the road in front move over. */
  horn(x: number, z: number, heading: number, mine: boolean, reach: number) {
    const hx = Math.sin(heading), hz = -Math.cos(heading)
    for (let i = 0; i < this.max; i++) {
      const st = this.st[i]; if (!st || st === ST.FALL) continue; const dx = this.x[i] - x, dz = this.z[i] - z, d = Math.hypot(dx, dz); if (d > reach) continue; const ahead = (dx * hx + dz * hz) / (d || 1)
      if (this.rnd() < (mine ? (ahead > 0.3 ? 0.85 : 0.45) : 0.18)) { this.lookIn[i] = this.between(0.12, 0.5); this.look(i, x, z, this.between(1.4, 3), mine ? 1 : 0) }
      if (!mine || ahead < 0.55 || d > 24) continue
      if (d < 14 && this.calm[i] <= 0 && this.road[i] < 0.3) { this.minds(i, 0.05); if (this.trait(i, TRAIT.TEMPER) > 0.6 && this.rnd() < 0.3) { this.calm[i] = 3; this.look(i, x, z, 2.5, 1); this.shout(i, 1.6); this.say(i, SAY.HORN); continue } } // they are on the footpath: what is he hooting for?
      if (st === ST.WALK) { if (this.trait(i, TRAIT.NERVE) > 0.82 && this.rnd() < 0.6) continue; /* takes their time */ this.asideT[i] = this.between(3, 5); this.roadT[i] = 0; this.nextDo[i] = this.time + 5 } else if (st === ST.PATH && this.wi[i] > 0) this.hurry[i] = 1
      if (d < 9 && this.rnd() < 0.12) this.say(i, SAY.HORN)
    }
  }
  /** The rider lies on the road: the two nearest go and help, others stop and stare. */
  private fell(r: Rider) {
    // a fallen bike slides on: who is near counts from where it will come to rest (about 5 m/s2 of rubbing). guess: the 5
    const V = Math.hypot(r.vx, r.vz), on = Math.min(9, V * V / 10) / (V || 1), X = r.x + r.vx * on, Z = r.z + r.vz * on, L = this.passed; L.fill(0); let a = -1, b = -1
    for (let i = 0; i < this.max; i++) { const st = this.st[i]; if (!st || st === ST.FALL || this.floor[i] === this.floor[i] || this.child[i] || this.role[i] === ROLE.VENDOR && this.pd[i] > 12) { L[i] = 1; continue } if (Math.hypot(this.x[i] - r.x, this.z[i] - r.z) < 25) this.look(i, r.x, r.z, this.between(4, 9), 1) }
    // the two nearest whose way is free of rails and walls; if everybody stands behind one, the two nearest all the same
    for (const strict of [true, false]) for (let k = 0; k < 14 && b < 0; k++) { let c = -1, dc = 32; for (let i = 0; i < this.max; i++) if (!L[i]) { const d = Math.hypot(this.x[i] - X, this.z[i] - Z) * (1.3 - 0.6 * this.trait(i, TRAIT.HEART)) * (this.tardy[i] ? 1.4 : 1); if (d < dc) { dc = d; c = i } } if (c < 0) { if (strict) for (let i = 0; i < this.max; i++) if (L[i] === 2) L[i] = 0; break } if (strict && !this.clearWay(c, X, Z)) { L[c] = 2; continue } L[c] = 1; if (a < 0) a = c; else b = c }
    for (const i of [a, b]) if (i >= 0) { this.leaveSlot(i); if (this.lead[i] === i && this.size[i] > 1) this.handOver(i); this.lead[i] = i; this.size[i] = 1; this.st[i] = ST.HELP; this.t[i] = i === a ? 0.35 : 0.8; this.aidBx[i] = 1e6; this.aidX[i] = this.aidZ[i] = 1e6; this.hold[i] = 0; this.act[i] = AID.COME; this.face[i] = NaN }
    this.gather(X, Z)
  }
  private passed = new Uint8Array(MAXP);
  /** No rail, wall or post on the straight line from a person to a point (the last metre and a half may be the bike itself). */
  private clearWay(i: number, x: number, z: number) { const dx = x - this.x[i], dz = z - this.z[i], d = Math.hypot(dx, dz); for (let q = 0.6; q < d - 1.5; q += 0.6) if (this.w.push(this.x[i] + dx / d * q, this.y[i], this.z[i] + dz / d * q, 0.18, this.way2)) return false; return true }
  private way2 = new Float32Array(2)
  /** Where a helper crouches: 0.7 m clear of the lying rider and of the machine, apart from the other helper, on ground one can stand on, not hidden behind the rider, and near where he comes from. */
  private post(i: number, r: Rider) {
    const bx = r.bx ?? r.x, bz = r.bz ?? r.z, hx = Math.sin(r.heading), hz = -Math.cos(r.heading), y = this.y[i], cx = r.cx - bx, cz = r.cz - bz, C = Math.hypot(cx, cz) || 1; let j = -1; for (let k = 0; k < this.max; k++) if (k !== i && this.st[k] === ST.HELP) j = k
    let best = 1e9; for (const R of [1.4, 1.75, 2.2]) for (let k = 0; k < 16; k++) {
      const a = TAU * k / 16, ux = Math.sin(a), uz = -Math.cos(a), x = bx + ux * R, z = bz + uz * R; if (this.machine(x, z, r, hx, hz) < 1.15 || j >= 0 && Math.hypot(x - this.aidX[j], z - this.aidZ[j]) < 1.25 || this.w.push(x, y, z, 0.3, this.o2) || this.w.soft?.(x, z)) continue
      const dx = x - this.x[i], dz = z - this.z[i], D = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((bx - this.x[i]) * dx + (bz - this.z[i]) * dz) / (D * D || 1))), by = Math.hypot(this.x[i] + dx * t - bx, this.z[i] + dz * t - bz), seen = (ux * cx + uz * cz) / C; let over = 0; for (let q = 1; q < 6; q++) if (this.machine(this.x[i] + dx * q / 6, this.z[i] + dz * q / 6, r, hx, hz) < 0.9) over = 2.5
      const cost = D * 0.7 + over + (R - 1.4) * 1.2 + (by < 1 ? 1.5 : 0) + (seen < -0.8 && C < 12 ? 1 : 0); if (cost < best) { best = cost; this.aidX[i] = x; this.aidZ[i] = z }
    }
    if (best > 1e8) { const a = Math.atan2(this.x[i] - bx, -(this.z[i] - bz)); this.aidX[i] = bx + Math.sin(a) * 2; this.aidZ[i] = bz - Math.cos(a) * 2 } this.aidBx[i] = bx; this.aidBz[i] = bz
    // which way round, once for all, so that nobody dithers in front of the wreck
    const mx = (bx + r.x) / 2 - this.x[i], mz = (bz + r.z) / 2 - this.z[i]; this.aidWay[i] = mx * (this.aidZ[i] - this.z[i]) - mz * (this.aidX[i] - this.x[i]) > 0 ? 1 : -1
  }
  /** distance to the line from wheel to wheel of the rider's machine, which lies about half a metre to one side of it or the other */
  private machine(x: number, z: number, r: Rider, hx: number, hz: number) { const dx = x - r.x, dz = z - r.z, al = Math.max(-0.75, Math.min(0.75, dx * hx + dz * hz)); return Math.hypot(dx - hx * al, dz - hz * al) }
  private aidX = new Float32Array(MAXP); private aidZ = new Float32Array(MAXP); private aidBx = new Float32Array(MAXP); private aidBz = new Float32Array(MAXP); private aidWay = new Int8Array(MAXP)
  /** Who has started to help comes, bends down, says something and only then goes, even if the rider is up by then. Only a rider who rides off is let go. */
  private help(i: number, dt: number, r: Rider) {
    this.t[i] -= dt; this.gx[i] = this.gz[i] = 0; const bx = r.bx ?? r.x, bz = r.bz ?? r.z, dx = bx - this.x[i], dz = bz - this.z[i], d = Math.hypot(dx, dz) || 1e-3, to = Math.atan2(dx, -dz), hx = Math.sin(r.heading), hz = -Math.cos(r.heading), moved = Math.hypot(bx - this.aidBx[i], bz - this.aidBz[i]); this.look(i, bx, bz, 1, 1)
    if (this.act[i] === AID.COME) {
      if (this.t[i] > 0) return; this.hold[i] += dt; if (moved > 0.35) this.post(i, r)
      const px = this.aidX[i] - this.x[i], pz = this.aidZ[i] - this.z[i], D = Math.hypot(px, pz) || 1e-3
      if (D > 0.22) { // round the rider and the machine, never over them
        const v = D > 5 ? 4.2 : D > 2.2 ? 2.8 : 1.4; let gx = px / D * v, gz = pz / D * v; const al = Math.max(-0.75, Math.min(0.75, (this.x[i] - r.x) * hx + (this.z[i] - r.z) * hz))
        for (const [ox, oz, R] of [[bx, bz, 1.3], [r.x + hx * al, r.z + hz * al, 1.05]]) { const ex = this.x[i] - ox, ez = this.z[i] - oz, e = Math.hypot(ex, ez) || 1e-3; if (e > R + 0.5) continue; const into = -(gx * ex + gz * ez) / e; if (into <= 0) continue; const k = Math.min(1, (R + 0.5 - e) / 0.5), side = this.aidWay[i]; gx += ex / e * into * k; gz += ez / e * into * k; gx += -ez / e * side * into * k * 0.9; gz += ex / e * side * into * k * 0.9 }
        this.gx[i] = gx; this.gz[i] = gz; this.face[i] = NaN
      } else { this.act[i] = AID.BEND; this.t[i] = r.crash ? this.between(2.2, 3.2) : 1.4; this.say(i, SAY.HELP) }
      if (this.hold[i] < 18 && !(d > 5 && !r.crash && r.speed > 2.5)) return // a fallen bike still slides: that is not riding off
    } else {
      this.face[i] = to; this.want[i] = this.act[i] === AID.BEND ? CLIP.HELP : CLIP.TALK; if (this.act[i] === AID.BEND && this.t[i] <= 0 && !r.crash) { this.act[i] = AID.TALK; this.t[i] = this.between(1.8, 3) }
      if (r.crash && moved > 0.9 && this.hold[i] < 18) { this.post(i, r); if (Math.hypot(this.aidX[i] - this.x[i], this.aidZ[i] - this.z[i]) > 0.7) { this.act[i] = AID.COME; this.t[i] = 0; return } } // he is thrown on, or gets up and walks to his bike
      if (d < 0.85) { this.gx[i] = -dx / d * 0.9; this.gz[i] = -dz / d * 0.9; this.want[i] = CLIP.IDLE }
      if ((this.act[i] === AID.BEND || this.t[i] > 0) && d < 6) return
    }
    this.act[i] = 0; this.strip[i] = -1; this.backToStrip(i)
  }
  private handOver(i: number) { let l = -1; const n = this.size[i]; for (let j = 0; j < this.max; j++) if (j !== i && this.st[j] && this.lead[j] === i) { if (l < 0) { l = j; this.lead[j] = j; this.size[j] = n - 1; this.rank[j] = 0; this.st[j] = ST.WALK; this.strip[j] = this.strip[i]; this.s[j] = this.s[i]; this.dir[j] = this.dir[i]; if (this.strip[j] < 0 || !this.net.get(this.strip[j])) this.backToStrip(j) } else { this.lead[j] = l; if (this.rank[j] > 1) this.rank[j]-- } } }
  /** A bang: heads turn. */
  stare(x: number, z: number, reach: number) { for (let i = 0; i < this.max; i++) if (this.st[i] && this.st[i] !== ST.FALL && Math.hypot(this.x[i] - x, this.z[i] - z) < reach) this.look(i, x, z, this.between(1.5, 4), 0) }
  /** A stall was hit (its vendor complains, if there is one near) or a puddle, near (x, z). Returns who spoke. */
  upset(x: number, z: number, reach: number, kind: number) {
    let best = reach, who = -1; for (let i = 0; i < this.max; i++) { const st = this.st[i]; if (!st || st === ST.FALL) continue; const d = Math.hypot(this.x[i] - x, this.z[i] - z); if (d < reach * 2.5) this.look(i, x, z, this.between(1.5, 4), 0); if (d < best && (kind !== SAY.STALL || this.role[i] === ROLE.VENDOR)) { best = d; who = i } if (kind === SAY.SPLASH && d < reach && this.calm[i] <= 0) { this.minds(i, 0.45); this.begin(i); this.calm[i] = 3; this.st[i] = ST.DODGE; this.t[i] = 0.7; const k = 2 / (d || 1); this.vx[i] = this.gx[i] = (this.x[i] - x) * k; this.vz[i] = this.gz[i] = (this.z[i] - z) * k; this.face[i] = Math.atan2(x - this.x[i], -(z - this.z[i])); this.play(i, CLIP.JUMP_BACK, 0.1, true) } }
    if (who >= 0) { this.say(who, kind); if (kind === SAY.STALL && this.st[who] === ST.AT) { this.want[who] = CLIP.ANGRY; this.nextDo[who] = this.time + 5; this.look(who, x, z, 5, 1) } } return who
  }
  /** about a third have an umbrella with them (docs/research/street/people.md: 30 % in rain) */
  private owns(i: number) { return !this.child[i] && this.seed[i] % 100 < 32 && this.role[i] !== ROLE.JOGGER && this.role[i] !== ROLE.RIDER && this.role[i] !== ROLE.BUILDER }
  /** a few women hold one against the noon sun (same table, 1 to 2 % of all) */
  private shade(i: number) { return this.fem[i] > 0 && this.hour > 10.5 && this.hour < 15.5 && this.seed[i] % 100 > 95 && this.role[i] !== ROLE.JOGGER && !this.child[i] }
  private rained() {
    for (let i = 0; i < this.max; i++) { if (!this.st[i]) continue; if (this.lead[i] !== i || this.floor[i] === this.floor[i]) continue; const under = this.anc[i] >= 0 && (this.anchors[this.anc[i]]?.kind === ANCHOR.SHELTER || this.anchors[this.anc[i]]?.kind === ANCHOR.CART || this.anchors[this.anc[i]]?.kind === ANCHOR.GATE); if (under || this.owns(i)) continue; if (this.rnd() < 0.7) { const a = this.freeAnchor(i, 70, ANCHOR.SHELTER); if (a >= 0) { this.leaveSlot(i); this.goAnchor(i, a) } else if (this.st[i] === ST.AT) this.backToStrip(i) } if (this.pd[i] < 14 && this.rnd() < 0.1) this.say(i, SAY.RAIN) }
  }

  // ------------------------------------------------------------------ moving and animating
  private q3: Pt = { x: 0, z: 0, tx: 0, tz: 0, y: 0, kind: 0, half: 0 }
  /** On a deck people stay between the rails of their walkway, however many walk abreast. */
  private onDeck(i: number, dt: number) {
    const st = this.st[i], l = st === ST.FOLLOW ? this.lead[i] : i; if (st !== ST.WALK && st !== ST.FOLLOW && st !== ST.DODGE && st !== ST.SCATTER && !(st === ST.AT && this.anc[i] < 0) || this.strip[l] < 0) return
    const s = this.net.get(this.strip[l]); if (!s?.elevated) return; const p = this.net.point(s, this.s[l], 0, this.q3); if (!p.kind || this.w.deck(p.x, p.z, p.y) < 0) return
    const lat = (this.z[i] - p.z) * p.tx - (this.x[i] - p.x) * p.tz, over = Math.abs(lat) - p.half - 0.05; if (over <= 0 || over > 3) return
    const k = -Math.sign(lat) * Math.min(over, dt * 2.5); this.x[i] -= p.tz * k; this.z[i] += p.tx * k
  }
  private move(i: number, dt: number) {
    const st = this.st[i]; let vx = this.vx[i], vz = this.vz[i], tau = 0.22, push = 0
    if (st === ST.FALL && this.act[i] === 5) {
      const X = this.x[i], Z = this.z[i], up = !this.body || this.body.step(i, dt); if (dt > 0) { this.vx[i] = (this.x[i] - X) / dt; this.vz[i] = (this.z[i] - Z) / dt } this.face[i] = this.h[i]; this.rot[i] = 0
      if (this.fade[i] !== this.fadeTo[i]) { const k = dt * this.fadeRate[i]; this.fade[i] = this.fadeTo[i] ? Math.min(1, this.fade[i] + k) : Math.max(0, this.fade[i] - k); if (!this.fade[i] && !this.fadeTo[i]) { this.free(i); return } } if (up) this.risen(i); return
    }
    if (st === ST.FALL) {
      this.t[i] -= dt; this.tumble(i); const c = this.ca[i], P = this.travel[c]
      if (P && this.st[i] === ST.FALL && this.mix[i] > 0 && !this.reels[i]) { // the body goes where the clip carries it
        const n = P.length / 2 - 1, T = this.secs[i * CLIPS + c], a = Math.min(1, this.pa[i]) * n, b = Math.min(n, a + dt / T * n), at = (u: number, k: number) => { const j = Math.min(n - 1, Math.floor(u)), f = u - j; return P[j * 2 + k] * (1 - f) + P[j * 2 + 2 + k] * f }, s = this.tall[i] * 0.988 / Math.max(1e-3, dt), mx = (at(b, 0) - at(a, 0)) * s, mz = (at(b, 1) - at(a, 1)) * s, C = Math.cos(this.h[i]), S = Math.sin(this.h[i]); vx = C * mx - S * mz; vz = S * mx + C * mz
      } else { const f = Math.exp(-dt * 3.2); vx *= f; vz *= f }
    }
    else {
      if (st === ST.DODGE) { this.t[i] -= dt; const f = Math.exp(-dt * 4.5); this.gx[i] *= f; this.gz[i] *= f; tau = 0.06; if (this.t[i] <= 0) { this.st[i] = this.prev[i] || ST.WALK; if (this.lost[i] && this.st[i] !== ST.WALK && this.st[i] !== ST.AT) { this.gear[i] |= this.lost[i]; this.lost[i] = 0 /* no time for it here */ } if (this.pd[i] < 9 && this.rnd() < 1.3 * this.trait(i, TRAIT.TEMPER) - 0.25) { const c = this.want[i] = this.cross(i); if (this.st[i] === ST.WALK) this.stopFor(i, 2.1, c) } else if (this.lost[i] && this.st[i] === ST.WALK) this.pickUp(i); else if (this.st[i] !== ST.AT) this.face[i] = NaN } }
      const k = 1 - Math.exp(-dt / tau), ax = (this.gx[i] - vx) * k, az = (this.gz[i] - vz) * k, a = Math.hypot(ax, az), most = st === ST.DODGE || st === ST.SCATTER || st === ST.ROW || this.hurry[i] > 0 || this.pd[i] < 2.5 || vx * vx + vz * vz > 0.6 || ax * vx + az * vz < 0 ? 1e3 : dt * PUSH, q = a > most ? most / a : 1; vx += ax * q; vz += az * q; if (dt > 0 && st !== ST.DODGE) push = (ax * Math.sin(this.h[i]) - az * Math.cos(this.h[i])) * q / dt
      if (this.pd[i] < 60 && !(st === ST.AT && this.act[i] === ACT.SIT)) { this.apart(i, vx, vz, dt); vx = this.o4[0]; vz = this.o4[1] }
    }
    const v = Math.hypot(vx, vz); this.vx[i] = vx; this.vz[i] = vz; if (v > 0.004) { this.x[i] += vx * dt; this.z[i] += vz * dt; this.onDeck(i, dt) }
    this.sway(i, st === ST.AT && this.act[i] === ACT.SIT ? 0 : push, dt)
    // turn towards where one walks, or towards what one attends to
    const f = this.face[i], aim = f === f && (v < 0.45 || st === ST.DODGE || st === ST.FALL) ? f : v > 0.18 ? Math.atan2(vx, -vz) : this.h[i]
    const d = wrap(aim - this.h[i]), rate = (st === ST.DODGE || st === ST.SCATTER || st === ST.FALL && this.act[i] !== 3 ? 11 : v > 0.18 ? 6 : 2.4 /* a quarter turn takes two steps */) * dt; if (Math.abs(d) > 0.02) this.h[i] = wrap(this.h[i] + Math.max(-rate, Math.min(rate, d * Math.min(1, dt * 9)))); this.rot[i] = d
    // feet on what is there; every frame near by, now and then further off
    if (this.floor[i] === this.floor[i]) this.y[i] = this.floor[i]; else if (beyond(this.x[i], this.z[i]) > 0) { /* over the border: level, there is no ground to ask */ } else if (this.pd[i] < 45 || (this.frame + i) % 5 === 0) { const seat = st === ST.AT && this.act[i] === ACT.SIT && this.anc[i] >= 0 ? this.anchors[this.anc[i]] : null, g = seat && seat.kind === ANCHOR.SEAT ? seat.y /* a bench is level where the ground is not */ : this.w.height(this.x[i], this.z[i], this.rise[i] ? this.y[i] - 0.3 : this.y[i]) + (this.rise[i] ? this.climb(i) : 0), e = g - this.y[i]; this.y[i] = Math.abs(e) > 1.2 ? g : this.y[i] + e * Math.min(1, dt * (this.pd[i] < 45 ? 14 : 70)) }
    // head
    if (this.lookIn[i] > 0) this.lookIn[i] -= dt; else if (this.lookFor[i] > 0) this.lookFor[i] -= dt
    const on = this.lookIn[i] <= 0 && this.lookFor[i] > 0 && st !== ST.FALL; this.turnHead(i, on ? wrap(Math.atan2(this.lookX[i] - this.x[i], -(this.lookZ[i] - this.z[i])) - this.h[i]) : 0, dt)
    if (this.hand[i] > 0) this.hand[i] -= dt
    if (this.fade[i] !== this.fadeTo[i]) { const k = dt * this.fadeRate[i]; this.fade[i] = this.fadeTo[i] ? Math.min(1, this.fade[i] + k) : Math.max(0, this.fade[i] - k); if (!this.fade[i] && !this.fadeTo[i]) this.free(i) }
  }
  /**
   * Who sets off leans into the first step, who brakes leans back a little and swings to rest. People lean forward by 7 degrees on average from the first move of the knee to the first
   * step (Leteneur and others 2013, PMC3559329). guess: that this goes with how hard they push, how far they lean back, and how quickly it passes. `push`: m/s2 forward.
   */
  private sway(i: number, push: number, dt: number) {
    if (this.pd[i] > 60 || dt <= 0) { if (dt > 0) this.lean[i] = this.leanV[i] = 0; return } const a = Math.abs(push) < 0.6 ? 0 : push - Math.sign(push) * 0.6, aim = Math.max(-0.11, Math.min(0.2, a * 0.115)), t = Math.min(dt, 0.05)
    this.leanV[i] += ((aim - this.lean[i]) * 42 - this.leanV[i] * 9.5) * t; this.lean[i] += this.leanV[i] * t
  }
  /**
   * Eyes first, then the head, then the chest. In the recordings of people who look round (ACCAD, LookAround) the chest stays where it is up to 65 degrees, at 100 it has turned by
   * 7 to 23, at 120 by 25 to 31. guess: who keeps looking for more than a second lets the chest come along by a quarter of the way; under 12 degrees mostly the eyes move.
   */
  private turnHead(i: number, y: number, dt: number) {
    const a = this.ca[i], stiff = this.grasp[i] || a === CLIP.LEAN || a === CLIP.SWEEP || a === CLIP.HELP || a === CLIP.PICK || a === CLIP.CARRY || a === CLIP.SERVE || a === CLIP.POUR || a === CLIP.PACK || a === CLIP.GIVE || this.st[i] === ST.FALL, most = stiff ? 1.25 : 2.1; if (Math.abs(y) > 2.5) y = 0; y = Math.max(-most, Math.min(most, y)); const w = Math.abs(y)
    this.gazed[i] = w > 0.4 ? this.gazed[i] + dt : 0; const chest = stiff ? 0 : Math.max((w - 1.13) * 0.55, this.gazed[i] > 1.1 && this.st[i] === ST.AT ? 0.25 * w : 0, 0) * Math.sign(y); this.twist[i] += (chest - this.twist[i]) * Math.min(1, dt * 2.6)
    const head = y - this.twist[i], aim = w < 0.2 ? head * 0.35 : Math.max(-1.25, Math.min(1.25, head)); this.yaw[i] += (aim - this.yaw[i]) * Math.min(1, dt * 6)
    const e = Math.max(-1, Math.min(1, (y - this.twist[i] - this.yaw[i]) / 0.35)); this.eye[i] += (e - this.eye[i]) * Math.min(1, dt * 22)
  }
  /** what somebody has just dropped, GEAR */ private lost = new Uint16Array(MAXP)
  /** The phone falls out of the hand of whoever jumps aside. guess: of one in two */
  private drop(i: number) { if (this.gear[i] & GEAR.PHONE && this.rnd() < 0.5) { this.gear[i] &= ~GEAR.PHONE; this.lost[i] = GEAR.PHONE } }
  /** Bends down for it once the danger is over. */
  private pickUp(i: number) { const d = this.clipDur[CLIP.PICK]; this.stop(i, ACT.STAND, d); this.want[i] = CLIP.PICK; this.nextDo[i] = this.time + d + 1; this.face[i] = this.h[i] }
  private stopFor(i: number, secs: number, clip: number) { this.stop(i, ACT.STAND, secs); this.want[i] = clip; this.nextDo[i] = this.time + secs + 1; this.face[i] = Math.atan2(this.lookX[i] - this.x[i], -(this.lookZ[i] - this.z[i])) }
  private tumble(i: number) {
    if (this.t[i] > 0) return
    if (this.reels[i]) { if (this.reels[i] === 1 && !this.enrolled[i] && this.act[i] === 4) { this.reels[i] = 2; this.t[i] = this.between(.7, 1.3); this.play(i, CLIP.STOP_HAND, .18, true); return } this.reels[i] = 0 }
    if (this.act[i] === 1) { this.act[i] = 2; this.t[i] = this.dazed[i] ? this.between(1.1, 2) : this.between(0.5, 1.4); this.play(i, CLIP.DOWN, 0.15, true) } else if (this.act[i] === 2) { this.act[i] = 3; this.t[i] = this.clipDur[CLIP.GETUP]; this.play(i, CLIP.GETUP, 0.2, true) } else this.risen(i)
  }
  /** On their feet again. */
  private risen(i: number) {
    if (this.enrolled[i]) { this.dazed[i] = 0; this.vx[i] = this.vz[i] = 0; this.st[i] = ST.ROW; this.rowUp?.(i) }
    else { this.vx[i] = this.vz[i] = 0; this.look(i, this.lx, this.lz, 4, 1); this.strip[i] = this.strip[i] >= 0 && this.net.get(this.strip[i]) ? this.strip[i] : this.stripAt(this.x[i], this.z[i], 40); if (this.strip[i] >= 0) { if (this.lead[i] !== i) { this.lead[i] = i; this.size[i] = 1; this.rank[i] = 0 } if (this.dazed[i]) { this.dazed[i] = 0; this.st[i] = ST.WALK; this.run(i, this.lx, this.lz, this.between(3, 5)); return } if (this.trait(i, TRAIT.TEMPER) + this.trait(i, TRAIT.NERVE) < 0.72) { this.st[i] = ST.WALK; this.run(i, this.lx, this.lz, 2.2); return } /* only wants to get away */ this.stopFor(i, 2.4, this.cross(i)); this.say(i, SAY.HIT) } else this.gone(i, 1) }
  }
  /** Starts a clip. Walks and runs keep the same leg in front; an urgent clip may cut into a running blend. */
  play(i: number, c: number, fade = 0.25, urgent = false) {
    const a = this.ca[i], b = this.cb[i], S = this.clipSpeed; if (a === c) return; if (!urgent && (ONCE[c] || ONCE[a])) fade = Math.max(fade, S[c] > 0 ? 0.25 : 0.36)
    if (told(c) && a === this.plain(i) || told(a) && c === this.plain(i)) { const l = this.laps[i * CLIPS + (told(c) ? c : a)], p = told(c) ? this.pa[i] / l : this.pa[i] * l; this.ca[i] = c; this.pa[i] = p - Math.floor(p); return } // the same walk up to there: nothing to fade, also for slow walkers
    if (this.mix[i] < 1 && !urgent) { if (b === c || S[a] > 0 && S[c] <= 0 && this.standOf(i, a) === b) { const p = this.pa[i]; this.pa[i] = this.pb[i]; this.pb[i] = p; this.cb[i] = a; this.ca[i] = b; this.mix[i] = 1 - this.mix[i] } return } // who stops comes to a stand first
    if (this.mix[i] > 0.5) { this.cb[i] = this.ca[i]; this.pb[i] = this.pa[i] } const e = this.cb[i]; this.ca[i] = c; this.mix[i] = 0; this.fadeT[i] = fade
    this.pa[i] = S[c] > 0 ? this.inStep(i, c, S[e] > 0 ? this.count(i, e, this.pb[i]) : this.seed[i] & 1 ? 0.25 : 0.75) : this.clipLoop[c] ? this.seed[i] % 97 / 97 : 0; if (told(c)) { const l = this.laps[i * CLIPS + c]; this.pa[i] -= Math.floor(this.pa[i] * l) / l /* the first round is a plain walk */ }
  }
  /** The walk under the gestures of who talks on the way. */ private plain(i: number) { return this.fem[i] ? CLIP.WALK_F : CLIP.WALK }
  /** How they stand when they stop walking like this: arms stay folded, hands in the pockets. */
  private standOf(i: number, c: number) { return c === CLIP.WALK_FOLD && this.fem[i] || c === CLIP.WALK_EASY && !this.fem[i] ? CLIP.IDLE2 : c === CLIP.WALK_FOLD || STANDS[c] !== CLIP.IDLE ? STANDS[c] : REST[this.way[i]] }
  /** Steps with the left foot since clip c began at a moment when it was far ahead; .25 and .75: one leg passes the other. */
  private count(i: number, c: number, p: number) { const o = i * CLIPS + c; return p * this.laps[o] - this.foot[o] }
  /** Where clip c has the legs as they are after g steps. */
  private inStep(i: number, c: number, g: number) { const o = i * CLIPS + c, p = (g + this.foot[o]) / this.laps[o]; return p - Math.floor(p) }
  private anim(dt: number) {
    const S = this.clipSpeed, L = this.clipLoop
    for (let i = 0; i < this.max; i++) {
      const st = this.st[i]; if (!st) continue; const v = Math.hypot(this.vx[i], this.vz[i]), o = i * CLIPS; let c = this.ca[i]
      if (st !== ST.FALL && st !== ST.DODGE) {
        const cur = this.ca[i], moving = S[cur] > 0
        if (v > (moving ? 0.16 : 0.28)) c = v > (cur === CLIP.RUN ? 3.2 : 3.6) ? CLIP.RUN : v > (cur === CLIP.JOG || cur === CLIP.RUN ? 1.75 : 2.0) ? CLIP.JOG : this.gear[i] & GEAR.CRATE ? CLIP.CARRY : this.gear[i] & GEAR.UMBRELLA ? CLIP.UMBRELLA_WALK : this.hand[i] > 0 ? CLIP.STOP_HAND : this.grasp[i] ? (this.held[i] >= 0 ? CLIP.WALK_HAND : CLIP.WALK_LEAD) : this.gear[i] & GEAR.PHONE && this.pd[i] < 80 && st === ST.WALK ? (this.seed[i] & 3 ? CLIP.PHONE_WALK : CLIP.CALL_WALK) : this.onTheWay(i, v, cur)
        else c = st === ST.AT || st === ST.FOLLOW || st === ST.HELP || st === ST.ROW ? this.want[i] : this.hand[i] > 0 ? CLIP.STOP_HAND : CLIP.IDLE
        if (c !== CLIP.UMBRELLA_WALK && this.gear[i] & GEAR.UMBRELLA && v < 0.34 && this.act[i] !== ACT.SIT) c = CLIP.UMBRELLA
        if (st === ST.FOLLOW && !moving && v < 0.34 && !(this.gear[i] & GEAR.UMBRELLA)) { const ls = this.st[this.lead[i]]; if (ls !== ST.AT) c = CLIP.IDLE }
        if (c === CLIP.IDLE) c = REST[this.way[i]]; this.play(i, c)
      }
      if (dt <= 0) continue; const a = this.ca[i], b = this.cb[i], oa = o + a, ob = o + b; let m = this.mix[i]
      if (S[a] <= 0) { // stands, or comes to a stand: the leg that is on its way is still put down beside the other
        this.pa[i] = this.step(this.pa[i], dt, 0, this.secs[oa], L[a], v)
        if (m < 1) {
          let k = dt / this.fadeT[i]; if (S[b] > 0) {
            const g = this.count(i, b, this.pb[i]), past = g + 0.25 - Math.floor((g + 0.25) * 2) / 2, left = past < 0.1 ? 0 : 0.5 - past, L = this.stride[ob] / this.laps[ob], u = 1 - seen(m), dg = Math.min(left, dt * Math.max(this.laps[ob] / this.secs[ob], v / L / Math.max(0.3, u))); this.pb[i] = this.inStep(i, b, g + dg); k *= loose(g + dg)
            if (this.anc[i] < 0 && st !== ST.FALL) { const s = Math.max(0, dg * L * u - v * dt); this.x[i] += Math.sin(this.h[i]) * s; this.z[i] -= Math.cos(this.h[i]) * s } // the last step carries the body along
          } else this.pb[i] = this.step(this.pb[i], dt, 0, this.secs[ob], L[b], v); this.mix[i] = Math.min(1, m + k)
        }
        continue
      }
      const la = this.stride[oa] / this.laps[oa] || 1, own = this.standOf(i, a)
      if (S[b] > 0 && m < 1) { // from one walk to another: one step for both legs, as long as what is drawn
        const u = seen(m), dg = dt * v / (la * u + (this.stride[ob] / this.laps[ob] || 1) * (1 - u)), g = this.count(i, a, this.pa[i]) + dg; this.pa[i] = this.inStep(i, a, g); this.pb[i] = this.inStep(i, b, this.count(i, b, this.pb[i]) + dg); this.mix[i] = Math.min(1, m + dt / this.fadeT[i] * loose(g)); continue
      }
      // slower than the recording: people take shorter steps and fewer of them, both by the root of the speed
      const quick = this.laps[oa] / this.secs[oa], w = own < 0 || c !== a && S[c] > 0 ? 1 : Math.sqrt(v / (la * quick)), goal = w > 0.97 || m < 1 && b !== own ? 1 : unseen(Math.max(0.12, w))
      if (m >= 1 && goal < 1) { this.cb[i] = own; this.pb[i] = this.seed[i] % 97 / 97 } const k = dt / this.fadeT[i] * loose(this.count(i, a, this.pa[i])); m = this.mix[i] = m + Math.max(-k, Math.min(k, goal - m))
      if (m < 1) this.pb[i] = this.step(this.pb[i], dt, 0, this.secs[o + this.cb[i]], 1, v)
      this.pa[i] = this.inStep(i, a, this.count(i, a, this.pa[i]) + dt * Math.min(v / la / Math.max(0.3, seen(m)), m < 1 ? quick * 1.6 : 9))
    }
  }
  private went = new Uint8Array(MAXP)
  /** Who walks with friends and has something to say says it with their hands: one round of a clip that begins and ends as their plain walk. */
  private onTheWay(i: number, v: number, cur: number) {
    if (told(cur)) { const q = this.stride[i * CLIPS + cur] / this.secs[i * CLIPS + cur]; return this.pa[i] < 0.94 && v > 0.6 * q && v < 1.5 * q ? cur : this.gait(i, v, this.went[i]) } const c = this.gait(i, v, cur)
    if (this.size[i] < 2 || this.pd[i] > 50 || this.child[i] || c !== cur || c !== this.plain(i) && (this.mix[i] < 1 || !CHATTY.includes(c)) || this.gear[i] & FULL || this.hush(this.lead[i])) return c
    const t = this.turn(i); if (!t || t.who !== this.rank[i] || this.time < t.from || t.until - this.time < 2 || this.took[i] === t.n * 2 + 1) return c
    this.took[i] = t.n * 2 + 1; if (this.rnd() > 0.25 + 0.7 * this.trait(i, TRAIT.TALK)) return c; this.went[i] = c; return t.move === MOVE.JOKE || t.move === MOVE.ASK || t.move === MOVE.MOAN && this.rnd() < 0.5 ? CLIP.WALK_ASK : CLIP.WALK_TELL
  }
  /** The walk somebody keeps: the one that suits how fast they mean to go. They change it only when their speed is far out of its range, not with every person they pass. */
  private gait(i: number, v: number, cur: number) {
    const o = i * CLIPS, w = this.hurt[i] > 0.3 ? WAY.LIMP : this.way[i]; let own = OWN[w]; if (own >= 0 && this.gear[i] & (GEAR.BAG | GEAR.BROOM | GEAR.CUP | GEAR.PHONE) && (w === WAY.FOLD || w === WAY.EASY && !this.fem[i])) own = -1 // no hand free for it
    if (own >= 0) { const q = this.stride[o + own] / this.secs[o + own], fast = this.tardy[i] && w !== WAY.OLD && w !== WAY.LIMP && w !== WAY.PROUD, r = q > 0 ? v / q : 9; if (r < (cur === own ? 1.55 : cur !== CLIP.BRISK ? 1.4 : this.pace[i] * this.hurryOf(i) > 1.4 * q ? 0 /* means to go faster than that and has only given way to somebody */ : 1.2) && !fast || w === WAY.OLD || w === WAY.LIMP) return own }
    const G = this.fem[i] ? GAIT_F : GAIT_M, pace = (c: number) => this.stride[o + c] / this.secs[o + c], has = cur === G[0] || cur === G[1] || cur === G[2]; if (this.tardy[i] && v > 0.75 * pace(CLIP.BRISK)) return CLIP.BRISK
    if (has) { const r = v / pace(cur); if (r < 1.5 && (cur !== CLIP.BRISK || r > 0.3)) return cur }
    const aim = has ? v : Math.max(v, Math.min(2, Math.hypot(this.gx[i], this.gz[i]))); let best: number = G[0], bs = 1e9
    for (let k = 0; k < 3; k++) { const q = pace(G[k]); if (!(q > 0)) continue; const e = Math.log(aim / q), d = e > 0 ? e * 1.25 : -e; if (d < bs) { bs = d; best = G[k] } } return best
  }
  private step(p: number, dt: number, stride: number, d: number, loop: number, v: number) { p += stride > 0 ? dt * v / stride : dt / d; return loop ? p - Math.floor(p) : Math.min(1, p) }

  // ------------------------------------------------------------------ who is about
  private population(dt: number, r: Rider) {
    const T = this.time; if (T >= this.listAt || this.fill > 0) { this.listAt = T + 0.4; this.list(r) } else if (this.toMake.length && this.frame & 1) { const e = this.toMake[this.toMake.length - 1]; if (!this.net.build(e, true)) this.toMake.pop(); else if (this.net.has(e)) { this.toMake.pop(); this.made++ } } else this.round()
    this.onPath += ((r.speed > 1.5 && !r.free && !r.foot && pathSurf(this.w.under(r.x, r.y, r.z)) ? 1 : 0) - this.onPath) * Math.min(1, dt * 5); this.whistle -= dt
    if (this.onPath > 0.5 && this.whistle <= 0) for (let i = 0; i < this.max; i++) if (this.st[i] === ST.AT && this.act[i] === ACT.GUARD && this.pd[i] < 30) { this.whistle = 9; this.say(i, SAY.WHISTLE); this.look(i, r.x, r.z, 4, 1); this.want[i] = CLIP.ANGRY; this.nextDo[i] = T + 2.5; break }
    const tries = this.fill > 0 ? 1600 : this.lapse > 0 ? 24 : 6; if (this.fill > 0) { for (let k = 0; k < this.anchors.length; k++) this.man(k, r, true); }
    else if (this.anchors.length) this.man(this.frame % this.anchors.length, r, false)
    this.buses(r)
    for (let k = 0; k < this.doors.length; k++) { const d = this.doors[k]; if (d.queue > 0 && T > d.next && this.n < this.max - 4) { if (this.bare(d, r)) { if (T > d.next + 45) d.queue = 0; continue } d.next = T + this.between(0.5, 1.8); d.queue--; const D = Math.hypot(d.x - r.x, d.z - r.z); if (D < this.R && D > 5) this.fromDoor(k) } }
    let walkers = 0; for (let i = 0; i < this.max; i++) if (this.st[i] && this.anc[i] < 0) walkers++
    // the places come first, the pavements get what is left
    let held = 0; for (const A of this.anchors) if (A.on) held += A.need ?? 0; const cap = Math.min(this.max * 0.8, Math.max(this.max * 0.5, this.max - 8 - held)); this.wantPeople = Math.min(cap, this.expected, Math.max(this.total * 2.4, this.expected * 0.4)) // the way ahead is up to 2.4 times as full as the survey says, places nobody sees are emptier
    for (let k = 0; k < tries && walkers < this.wantPeople && this.n < this.max - 5; k++) { const n = !this.fill && this.doors.length && this.rnd() < 0.4 ? this.someDoor(r) : this.birth(r); walkers += n; this.n += n }
    if (this.lapse > 0) for (let over = walkers - this.wantPeople, k = 0; over > 0 && k < 8 && this.rnd() < over * dt * 3; k++) { const i = Math.floor(this.rnd() * this.max); if (!this.st[i] || this.lead[i] !== i || this.anc[i] >= 0 || !this.fadeTo[i] || this.st[i] === ST.HELP) continue; this.gone(i, this.between(0.9, 1.6)); over -= this.size[i]; walkers -= this.size[i] }
    if (this.fill > 0) this.fill--
    // people who are far away leave; if there are too many, those out of sight go first
    const far = this.R + 25; for (let q = 0; q < 24; q++) { const i = this.born = (this.born + 1) % this.max; if (!this.st[i] || this.lead[i] !== i || !this.fadeTo[i]) continue; const dx = this.x[i] - r.cx, dz = this.z[i] - r.cz, d = Math.hypot(dx, dz), back = dx * r.fx + dz * r.fz < -d * 0.2, out = beyond(this.x[i], this.z[i]); if (out > 0 && (out > 60 || this.st[i] === ST.PATH && this.then[i] === 4 && (d > 88 || back && d > 22))) { this.gone(i, back ? 20 : 1.5); walkers -= this.size[i]; continue } if (d > far || back && d > 60 && walkers > this.wantPeople * 0.9 && this.anc[i] < 0) { this.gone(i, back ? 20 : 2.5); walkers-- } else if (walkers > this.wantPeople * 1.12 + 2 && d > 70 && this.anc[i] < 0) { this.gone(i, 1.5); walkers-- } }
  }
  /** How much a person at a place is worth to the rider: all of it close by and along the way ahead, little behind and round the corner. */
  private worth(x: number, z: number, r: Rider) {
    const dx = x - r.cx, dz = z - r.cz, d = Math.hypot(dx, dz); if (d < 28) return 1; const al = dx * r.fx + dz * r.fz, lat = Math.abs(dx * r.fz - dz * r.fx) / (al > 0 ? 18 + 0.28 * al : 14); return Math.max(0.05, (al > 0 ? 1 : 0.4) / (1 + lat * lat))
  }
  /** Footpaths that have come near and are not worked out yet: one side of one street every other frame, which takes about a millisecond. */ private toMake: number[] = []; private made = 0
  /** Leads the footpaths nearby round walls that came or went, a dozen samples a frame. */
  private round() { const L = this.live; if (!this.w.walls) return; for (let k = 0; k < Math.min(L.length, 6); k++) { const s = L[this.roundAt % L.length]; if (this.net.get(s.id) === s && this.net.stale(s)) { if (this.net.fit(s, 12)) this.roundAt++; return } this.roundAt++ } }
  private roundAt = 0
  private list(r: Rider) {
    const N = this.net, R = this.R, all = this.fill > 0; let made = this.made; this.made = 0; this.toMake.length = 0; this.live.length = 0; let acc = 0, n = 0; this.expected = 0
    for (const e of N.near(r.x, r.z, R + 20, this.seen)) {
      const E = this.w.edges[e]; if (E.cls === 'trunk' && E.bridge) continue
      if (!N.has(e)) { if (!all) { this.toMake.push(e); continue } if (!N.build(e)) continue; made++; for (const id of E.cls === 'foot' ? [e * 2] : [e * 2, e * 2 + 1]) { const s = N.get(id); if (s) N.fit(s) } }
      for (const id of E.cls === 'foot' ? [e * 2] : [e * 2, e * 2 + 1]) {
        const s = N.get(id); if (!s) continue; const m = s.n >> 1; if (!s.inf) { s.inf = new Float32Array(PLACES); this.w.feel(s.x[m], s.z[m], E.cls, s.elevated, this.feel); s.inf.set(this.feel) }
        let rho = 0; for (let k = 0; k < PLACES; k++) if (s.inf[k] > 0) rho += s.inf[k] * RATE[k] * busy(k, this.hour); rho *= (this.rain > 0.2 ? 0.55 : 1) * (1 - 0.45 * this.heat) * (1 - 0.3 * this.fog) /* guess: heat and fog */
        // the part of the strip inside the window
        let len = 0, good = 0; for (let k = 0; k < s.n; k += 2) if (s.kind[k] && (s.x[k] - r.x) ** 2 + (s.z[k] - r.z) ** 2 < R * R) { len += s.ds * 2; good += s.ds * 2 * this.worth(s.x[k], s.z[k], r) } if (!len) continue
        this.expected += len * rho; acc += good * rho; if (n < 2048) { this.live.push(s); this.cum[n++] = acc }
      }
    }
    this.total = acc; if (made) N.forget()
  }
  private pick() { let lo = 0, hi = this.live.length - 1; const v = this.rnd() * this.total; while (lo < hi) { const m = (lo + hi) >> 1; if (this.cum[m] < v) lo = m + 1; else hi = m } return this.live[lo] }
  private birth(r: Rider) {
    if (!this.live.length || this.total <= 0) return 0; let s = this.pick(), q = this.between(s.s0, s.s1), p = this.net.point(s, q, 0, this.p)
    if (this.hire && this.fill <= 0) for (let t = 0; t < 12; t++) { const A = this.anchors[this.hireFor]; if (!A) break; const D = Math.hypot(p.x - A.x, p.z - A.z); if (p.kind && D > 9 && D < 55 && !s.elevated) break; s = this.pick(); q = this.between(s.s0, s.s1); p = this.net.point(s, q, 0, this.p) } // a seller turns up near the stall
    if (!this.hire) { const E = this.w.edges[s.edge], end = this.outward(E, 1) ? 1 : this.outward(E, 0) ? 0 : -1; if (end >= 0 && this.rnd() < 0.3) return this.walkIn(r, s, end) }
    if (!p.kind || this.net.closed(s, q)) return 0
    const dx = p.x - r.cx, dz = p.z - r.cz, d = Math.hypot(dx, dz); if (d > this.R) return 0
    if (this.fill > 0) { if (Math.hypot(p.x - r.x, p.z - r.z) < 4) return 0 } else if (this.lapse > 0) { if (d < 6) return 0 } else { const back = (dx * r.fx + dz * r.fz) / (d || 1); if (d < 88 && !(back < 0.1 && d > 22)) return 0 }
    if (this.rnd() > this.worth(p.x, p.z, r) || this.crowded(p.x, p.z, 1.1) || this.w.push(p.x, this.w.height(p.x, p.z, p.y), p.z, 0.24, this.o2) || this.w.boxed?.(p.x, p.y, p.z)) return 0
    return this.group(p.x, p.z, p.y, this.placeOf(s), s.id, q, this.fill > 0 ? 99 : 1.6)
  }
  private crowded(x: number, z: number, d: number) { const a = Math.floor(x / HC), b = Math.floor(z / HC); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (let k = this.head[this.key(i, j)]; k >= 0; k = this.nextIn[k]) if ((this.x[k] - x) ** 2 + (this.z[k] - z) ** 2 < d * d) return true; return false }
  private slotFree() { for (let i = 0; i < this.max; i++) if (!this.st[i]) return i; return -1 }
  /** Makes one to five people who belong together. */
  /** a stall in view wants its seller: the next one to turn up out of view is a seller */ private hire = false; private hireFor = 0
  private group(x: number, z: number, y: number, place: number, strip: number, q: number, fade: number) {
    const boss = this.hire && strip >= 0, ro = boss ? ROLE.VENDOR : role(place, this.hour, this.rnd()), n = boss ? 1 : party(ro, place, this.hour, this.rnd()); if (boss) this.hire = false
    let first = -1, child = -1, dir: 1 | -1 = this.rnd() < 0.5 ? 1 : -1; const her = ro === ROLE.FAMILY && this.rnd() < 0.6 ? 1 : 0; const pace = this.between(0.9, 1.12), alone = this.rnd()
    for (let k = 0; k < n; k++) {
      const i = this.slotFree(); if (i < 0) break; const fam = ro === ROLE.FAMILY, kid = fam && k >= 2 && this.rnd() < 0.75
      let X = x, Z = z; if (k) { X += this.between(-0.5, 0.5); Z += this.between(-0.5, 0.5); if (this.w.push(x + (X - x) * 0.6, y, z + (Z - z) * 0.6, 0.3, this.o2)) { X = x; Z = z } } // nobody starts on the other side of a wall
      this.make(i, X, y, Z, kid ? ROLE.CHILD : ro, fam ? (k === 0 ? her : k === 1 ? 1 - her : this.rnd() < 0.5 ? 1 : 0) : this.rnd() < women(ro, this.hour) ? 1 : 0, fade)
      if (first < 0) { first = i; this.st[i] = ST.WALK; this.strip[i] = strip; this.s[i] = q; this.dir[i] = dir; const s = strip >= 0 ? this.net.get(strip) : null; if (s) { this.lane(i, s); this.road[i] = this.roadT[i]; const p = this.net.point(s, q, this.road[i], this.q); this.h[i] = Math.atan2(p.tx * dir, -p.tz * dir) } if (n > 1) this.pace[i] = Math.min(this.pace[i], speedOf[ro] * pace * 0.94); else if (alone < 0.13 && ro !== ROLE.JOGGER) this.gear[i] |= GEAR.PHONE }
      else { this.st[i] = ST.FOLLOW; this.lead[i] = first; this.rank[i] = k; this.h[i] = this.h[first]; this.pace[i] = this.pace[first] * 1.1; this.tardy[i] = 0 } this.size[i] = n; if (kid && child < 0) { child = i; this.held[i] = first }
      const sp = this.pace[i] * 0.9; if (strip >= 0) { this.vx[i] = Math.sin(this.h[i]) * sp; this.vz[i] = -Math.cos(this.h[i]) * sp; const w = this.fem[i] ? CLIP.WALK_F : CLIP.WALK; this.ca[i] = ro === ROLE.JOGGER ? CLIP.JOG : OWN[this.way[i]] >= 0 ? this.gait(i, sp, OWN[this.way[i]]) : w; this.pa[i] = this.rnd() }
    }
    this.led = first; if (first >= 0) { if (n > 1) this.tardy[first] = 0; let c = 0; for (let i = 0; i < this.max; i++) if (this.st[i] && this.lead[i] === first) c++; this.size[first] = c; return c } return 0
  }
  private make(i: number, x: number, y: number, z: number, ro: number, fem: number, fade: number, seed = -1) {
    if (this.regular[i]) this.remember(i)
    this.x[i] = x; this.z[i] = z; this.y[i] = this.w.height(x, z, y); this.vx[i] = this.vz[i] = this.gx[i] = this.gz[i] = 0; this.h[i] = this.between(-3, 3); this.face[i] = NaN; this.lead[i] = i; this.size[i] = 1; this.rank[i] = 0; this.held[i] = -1; this.grasp[i] = 0; this.palm[i * 2] = NaN; this.floor[i] = NaN; this.rise[i] = 0; this.anc[i] = -1; this.strip[i] = -1; this.think[i] = this.time + this.rnd() * 0.1; this.t[i] = this.t2[i] = 0; this.nextDo[i] = this.time + this.between(1, 4); this.calm[i] = 0; this.prev[i] = ST.WALK
    this.role[i] = ro; this.fem[i] = fem; this.child[i] = ro === ROLE.CHILD ? 1 : 0; this.seed[i] = seed >= 0 ? seed : (this.rnd() * 4294967296) >>> 0; this.serial[i]++; const S = this.seed[i]; this.hurt[i] = 0; this.enrolled[i] = this.dazed[i] = this.reels[i] = 0; this.mood[i] = part(S, MOOD); this.lat[i] = this.between(-0.9, 0.9); this.road[i] = this.roadT[i] = this.aside[i] = this.asideT[i] = this.hand[i] = this.hurry[i] = 0; traits(S, ro, this.nature, i * TRAITS); this.way[i] = way(S, ro, fem, this.nature, this.hour, i * TRAITS)
    this.pace[i] = speedOf[ro] * (1.01 + (this.trait(i, TRAIT.HASTE) - meanHaste(ro)) * 0.3) * WAY_PACE[this.way[i]]; this.regular[i] = seed >= 0 ? 1 : 0; this.mate[i] = -1; this.toWhat[i] = -1; this.aim[i] = AIM.STROLL; this.tardy[i] = 0; this.recall(i); this.metAt[i] = this.mindAt[i] = this.thanked[i] = 0; if (seed < 0) this.errand(i)
    { const b = part(S, 50) + part(S, 51) + part(S, 52) - 1.5; this.tall[i] = (ro === ROLE.CHILD ? 1.02 + 0.38 * part(S, 53) : fem ? 1.53 + b * 0.115 : 1.66 + b * 0.135) / 1.7 } this.pace[i] *= fem ? 0.945 : 1; for (let k = 0; k < CLIPS; k++) { this.stride[i * CLIPS + k] = this.clipSpeed[k] * this.clipDur[k] * this.tall[i]; this.secs[i * CLIPS + k] = this.clipDur[k] }; const u = this.rnd(); this.gear[i] = (ro === ROLE.OFFICE ? (u < 0.6 ? GEAR.LANYARD : 0) | (u > 0.45 && u < 0.85 ? GEAR.BACKPACK : 0) : ro === ROLE.STUDENT ? (u < 0.6 ? GEAR.BACKPACK : 0) : ro === ROLE.SHOPPER ? (u < 0.7 ? GEAR.BAG : 0) : ro === ROLE.SWEEPER ? GEAR.BROOM : ro === ROLE.RIDER ? (u < 0.15 ? GEAR.HELMET : u < 0.75 ? GEAR.BAG : 0) /* most leave the helmet on the bike; guess */ : u < 0.15 ? GEAR.BAG : 0) | (this.rain > 0.15 && this.owns(i) || this.shade(i) ? GEAR.UMBRELLA : 0)
    this.ca[i] = this.cb[i] = CLIP.IDLE; this.pa[i] = this.rnd(); this.pb[i] = 0; this.mix[i] = 1; this.want[i] = CLIP.IDLE; this.yaw[i] = this.twist[i] = this.eye[i] = this.lost[i] = this.lean[i] = this.leanV[i] = 0; this.took[i] = -1; this.lookFor[i] = this.lookIn[i] = 0; this.fade[i] = fade > 20 ? 1 : 0; this.fadeTo[i] = 1; this.fadeRate[i] = fade; this.pd[i] = 1e3
  }
  /** Sends a person and their company away. */
  gone(i: number, rate: number) { this.leaveSlot(i); this.fadeTo[i] = 0; this.fadeRate[i] = rate; if (this.lead[i] === i && this.size[i] > 1) for (let j = 0; j < this.max; j++) if (this.st[j] && this.lead[j] === i) { this.fadeTo[j] = 0; this.fadeRate[j] = rate } }
  private free(i: number) { this.turns.delete(i); this.turns.delete(MAXP + i); if (this.regular[i]) this.remember(i); this.leaveSlot(i); this.st[i] = ST.OFF; this.size[i] = 0; if (this.lead[i] === i) for (let j = 0; j < this.max; j++) if (this.st[j] && this.lead[j] === i && j !== i) { this.lead[j] = j; this.size[j] = 1; this.rank[j] = 0; this.strip[j] = -1; this.backToStrip(j) } }
  /** until then places in plain view may be filled at once: the picture has only just begun */ settled = 4
  clear() { for (let i = 0; i < this.max; i++) if (this.st[i] && this.regular[i]) this.remember(i); this.settled = this.time + 4; this.st.fill(0); for (const a of this.anchors) a.who.fill(-1); this.anc.fill(-1); this.turns.clear(); this.took.fill(-1); this.n = 0; this.listAt = -1 }
  refill() { this.clear(); this.fill = 2 }
  /** The ground has to be looked at anew. The list of strips about goes with the strips, and the next frame builds all of them again. */
  renew() { this.net.renew(); this.live.length = 0; this.total = 0; this.refill() }

  // ------------------------------------------------------------------ anchors and doors
  private leaveSlot(i: number) { const a = this.anc[i]; if (a >= 0) { const A = this.anchors[a]; if (A && A.who[this.slot[i]] === i) A.who[this.slot[i]] = -1; this.anc[i] = -1 } this.gear[i] &= ~(GEAR.CUP | GEAR.CRATE) }
  private freeAnchor(i: number, r: number, kind = -1) {
    let best = r, id = -1; const fam = this.role[i], own = this.strip[i] >= 0 ? this.net.get(this.strip[i]) : null, up = own?.elevated ? this.net.point(own, this.s[i], 0, this.q3) : null
    for (let k = 0; k < this.anchors.length; k++) { const A = this.anchors[k]; if (!A.on || A.raised || A.ro !== undefined && A.ro !== fam || kind < 0 && A.need === 0 || (kind >= 0 ? A.kind !== kind : A.kind === ANCHOR.GATE || A.kind === ANCHOR.SWEEP || A.kind === ANCHOR.MILK || A.crew !== undefined || A.kind === ANCHOR.SHELTER || (A.kind === ANCHOR.TEA || A.kind === ANCHOR.CAB) && (fam === ROLE.FAMILY || fam === ROLE.CHILD) || A.kind === ANCHOR.CART && this.gear[i] & GEAR.BAG)) continue; if (Math.abs(A.y - this.y[i]) > 3 || (up ? Math.abs((A.z - up.z) * up.tx - (A.x - up.x) * up.tz) > up.half + 1 : A.place === PLACE.BRIDGE)) continue /* on a bridge only what is on one's own walkway */; const d = Math.hypot(A.x - this.x[i], A.z - this.z[i]); if (d < best) { let f = 0; for (let q = kind < 0 && A.kind === ANCHOR.CART ? 1 : 0; q < A.cap; q++) if (A.who[q] < 0 && !this.shut(A, q)) f++; if (f >= 1) { best = d; id = k } } }
    return id
  }
  private goAnchor(i: number, k: number) {
    const A = this.anchors[k]; let q = -1; for (let s = A.kind === ANCHOR.CART || A.kind === ANCHOR.TEA ? 1 : 0; s < A.cap; s++) if (A.who[s] < 0 && !this.shut(A, s)) { q = s; break } if (q < 0) return false
    if (this.size[i] > 1) for (let j = 0; j < this.max; j++) if (this.st[j] && this.lead[j] === i && j !== i) { this.lead[j] = j; this.size[j] = 1; this.rank[j] = 0; let s = -1; for (let e = q + 1; e < A.cap; e++) if (A.who[e] < 0 && !this.shut(A, e)) { s = e; break } this.strip[j] = this.strip[i]; this.s[j] = this.s[i]; if (s >= 0) this.toSlot(j, k, s); else this.backToStrip(j) }
    this.size[i] = 1; this.toSlot(i, k, q); return true
  }
  private toSlot(i: number, k: number, q: number) { const A = this.anchors[k], O = A.out; A.who[q] = i; this.anc[i] = k; this.slot[i] = q; this.path(i, 1); if (O && A.slot[q * 4 + 3] === ACT.VENDOR) for (let e = O.length - 3; e >= 0; e -= 3) this.way_(i, O[e], O[e + 1], e + 3 < O.length ? O[e + 5] : 0); this.way_(i, A.slot[q * 4], A.slot[q * 4 + 1], O && A.slot[q * 4 + 3] === ACT.VENDOR ? O[2] : 0) }
  /** the next place towards the head of a queue that is not given up, or -1 for who stands at the head */
  private ahead(A: Anchor, q: number) { do q--; while (q >= 0 && A.slot[q * 4 + 2] !== A.slot[q * 4 + 2]); return q }
  /** A queue in plain view grows only by people who walk up to it: the nearest single walker with a free way. */
  private join(k: number) {
    const A = this.anchors[k]; if (A.raised) return; let q = A.cap - 1; if (A.kind === ANCHOR.QUEUE) { while (q >= 0 && A.who[q] < 0) q--; do q++; while (q < A.cap && this.shut(A, q)); if (q >= A.cap) return /* behind the last one, on the next place that is free */ } else { for (q = A.kind === ANCHOR.CROSS ? 0 : 1; q < A.cap && (A.who[q] >= 0 || this.shut(A, q)); q++); if (q >= A.cap) return } const x = A.slot[q * 4], z = A.slot[q * 4 + 1]; let b = -1, best = 40
    for (let i = 0; i < this.max; i++) if (this.st[i] === ST.WALK && this.size[i] === 1 && (A.ro === undefined || this.role[i] === A.ro) && this.role[i] !== ROLE.JOGGER && this.role[i] !== ROLE.BUILDER && this.role[i] !== ROLE.SWEEPER && !(A.kind === ANCHOR.CART && this.gear[i] & GEAR.BAG)) { const d = Math.hypot(this.x[i] - x, this.z[i] - z); if (d < best) { best = d; b = i } }
    if (b >= 0 && this.clearWay(b, x, z)) this.toSlot(b, k, q)
  }
  /**
   * An auto or cab waits with its rear left door at x, z: whoever waits for a cab close by gets in, else now and then one of the walkers (a pair at most).
   * Returns who goes, or -1. The way must be free and not through a bed, and short enough that they are there before it leaves.
   */
  board(x: number, z: number, secs: number): number {
    let b = -1, best = Math.min(16, secs * 1.1); for (let i = 0; i < this.max; i++) { const st = this.st[i], cab = st === ST.AT && this.act[i] === ACT.CAB && this.floor[i] !== this.floor[i]; if (!cab && !(st === ST.WALK && this.lead[i] === i && this.size[i] <= 2) || this.fadeTo[i] < 1 || this.child[i] || this.role[i] >= ROLE.VENDOR || this.role[i] === ROLE.JOGGER || this.role[i] === ROLE.RIDER) continue; const d = Math.hypot(this.x[i] - x, this.z[i] - z) * (cab ? 0.4 : 1); if (d < best && this.clearWay(i, x, z) && !this.through(this.x[i], this.z[i], x, z)) { best = d; b = i } }
    if (b >= 0) { const o = this.inward(x, z); if (o) this.into(b, x, z, this.inDir[0], this.inDir[1]); else { this.leaveSlot(b); this.path(b, 2); this.way_(b, x, z, 0) } } return b
  }
  private inside = new Int32Array(MAXP).fill(-1)
  /** Whoever was sent through a door: 1 has got in, 0 is on the way, -1 will not come. `n` is their `serial`. */
  entered(i: number, n: number): 1 | 0 | -1 { return this.inside[i] === n ? 1 : this.serial[i] === n && this.st[i] === ST.PATH && this.then[i] >= 2 && this.fadeTo[i] > 0 ? 0 : -1 }
  /** Through the door of a vehicle: up to it, then in; the body hides who has arrived inside. */
  private into(i: number, x: number, z: number, ix: number, iz: number, rise = 0.3) { this.leaveSlot(i); this.rise[i] = rise; this.path(i, 3); this.way_(i, x - ix * 0.45, z - iz * 0.45, 0); this.way_(i, x + ix * 1.35, z + iz * 1.35, 3) }
  /** where somebody was at the last look three seconds ago, and how many looks they have been stuck */ private markX = new Float32Array(MAXP); private markZ = new Float32Array(MAXP); private markT = new Float32Array(MAXP); /** how far they came from there since */ private far = new Float32Array(MAXP); private jam = new Uint8Array(MAXP)
  private inDir = new Float32Array(2); /** height of the floor of the vehicle one gets into or out of */ rise = new Float32Array(MAXP)
  /** The steps at the door: how far above the road somebody is who gets in or out. The side of the body is 0.35 m behind the door point, 1 m before the end of the way in. */
  private climb(i: number) { const k = i * 18 + this.wi[i] * 3, inn = this.then[i] === 3; if (this.st[i] !== ST.PATH || !inn && this.wi[i] > 0) { this.rise[i] = 0; return 0 } if (this.wi[i] >= this.wn[i]) return this.rise[i]; if (this.wp[k + 2] !== 3) return 0
    const L = Math.hypot(this.wp[k] - this.x[i], this.wp[k + 1] - this.z[i]), t = inn ? 1 - (L - 0.7) / 0.8 : (L - 0.7) / 0.8; return this.rise[i] * (t < 0 ? 0 : t > 1 ? 1 : t) }
  /** The direction from a door at x, z into the standing vehicle it belongs to, in inDir. */
  private inward(x: number, z: number): boolean { const V = this.veh; for (let k = 0, o = 0; k < this.nVeh; k++, o += VEH) { const dx = x - V[o], dz = z - V[o + 1], s = Math.sin(V[o + 2]), c = -Math.cos(V[o + 2]), al = dx * s + dz * c, si = -dx * c + dz * s; if (Math.abs(al) > V[o + 3] || Math.abs(Math.abs(si) - V[o + 4]) > 0.7 || Math.hypot(V[o + 5], V[o + 6]) > 0.5) continue; const q = Math.sign(si) || 1; this.inDir[0] = c * q; this.inDir[1] = -s * q; return true } return false }
  /** Seconds until the bus with its door near x, z leaves, 0 when none stands there with its doors open; from the traffic. Without it any bus that stands is taken. */
  busLeft: ((x: number, z: number) => number) | null = null
  /** Buses at the stops: the first passengers get off, one after the other, then those who wait get on. */
  private buses(r: Rider) {
    for (let k = 0; k < this.anchors.length; k++) { const A = this.anchors[k]; if (A.kind !== ANCHOR.BUS || !A.on) continue; const b = A.bus ??= { x: 0, z: 0, ix: 0, iz: 0, off: 0, t: 0, look: 0 }
      if (this.time >= b.look) { b.look = this.time + 0.3; const V = this.veh; let left = 0; for (let v = 0, o = 0; v < this.nVeh; v++, o += VEH) if (V[o + 3] > 4.4 && Math.hypot(V[o + 5], V[o + 6]) < 0.4 && Math.hypot(V[o] - A.x, V[o + 1] - A.z) < 12) { // its front door is on the left, 1.2 m behind the front, as busesAt() of the traffic has it
          const s = Math.sin(V[o + 2]), c = -Math.cos(V[o + 2]), f = V[o + 3] - 1.2, w = V[o + 4] + 0.35, x = V[o] + s * f + c * w, z = V[o + 1] + c * f - s * w; left = this.busLeft ? this.busLeft(x, z) : 8; if (left <= 0) continue; b.x = x; b.z = z; b.ix = -c; b.iz = s; break }
        if (left > 0 && A.busAt <= 0) { b.off = 1 + Math.floor(this.rnd() * 4 * busy(A.place, this.hour)); b.t = this.time + this.between(0.8, 1.6) } A.busAt = left }
      if (A.busAt > 2 && b.off > 0 && this.time >= b.t) { b.off--; b.t = this.time + this.between(0.9, 1.7); this.alight(b, A, r) } }
  }
  /** One passenger gets off: from inside the bus through the door, then to the footpath. */
  private alight(b: { x: number; z: number; ix: number; iz: number }, A: Anchor, r: Rider) {
    const id = this.stripAt(b.x, b.z, 30); if (id < 0 || this.n > this.max - 6 || Math.hypot(b.x - r.x, b.z - r.z) > this.R) return; const q = this.foundS, i = this.slotFree(), s = this.net.get(id); if (i < 0 || !s) return; const ro = role(A.place, this.hour, this.rnd())
    this.make(i, b.x + b.ix * 1.35, A.y, b.z + b.iz * 1.35, ro === ROLE.FAMILY || ro === ROLE.VENDOR || ro === ROLE.GUARD || ro === ROLE.CHILD || ro === ROLE.SWEEPER || ro === ROLE.JOGGER ? ROLE.OFFICE : ro, this.rnd() < women(ROLE.OFFICE, this.hour) ? 1 : 0, 9); this.rise[i] = 0.6; this.y[i] += 0.6; this.h[i] = Math.atan2(-b.ix, b.iz); this.n++
    this.path(i, 0); this.way_(i, b.x - b.ix * 0.5, b.z - b.iz * 0.5, 3); const p = this.net.point(s, q, 0, this.q), side = this.rnd() < 0.5 ? 1 : -1; this.way_(i, p.x + p.tx * side * 1.2, p.z + p.tz * side * 1.2, 0); this.strip[i] = id; this.s[i] = q; this.toStrip[i] = id; this.toS[i] = q; this.toEnd[i] = 2
  }
  /** Does the straight way lead through a bed or over a planted strip? */
  private through(x0: number, z0: number, x1: number, z1: number) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 0.5); for (let k = 1; k < n; k++) if (this.green(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n)) return true; return false }
  /** Keeps an anchor staffed and as busy as the hour asks. */
  /** People at a crossing place gather, look left and right, and go over together as soon as the road, or the light, lets them. guess: how long they wait and how many are enough */
  private bunch(A: Anchor) {
    let m = 0, first = -1; for (let q = 0; q < A.cap; q++) { const i = A.who[q]; if (i >= 0 && this.st[i] === ST.AT) { m++; if (first < 0) first = i } }
    if (!m) { A.since = this.time; return } const O = A.over!, W = O.way, wait = this.time - (A.since ?? this.time); if (wait < 4 || m < Math.max(3, (A.need ?? 0) * 0.7) && wait < 22) return
    const sig = this.w.signal(O.node, O.edge); if (sig === 2 && wait < 60 || this.gap(first, W[0], W[1], W[3], W[4], this.pace[first] * 1.05) < (sig === 1 ? 0.3 : wait > 35 ? 0.7 : 1.9)) return
    const c = Math.cos(A.h), s = Math.sin(A.h); let hands = 0
    for (let q = 0; q < A.cap; q++) { const i = A.who[q]; if (i < 0 || this.st[i] !== ST.AT) continue; const si = (this.x[i] - W[0]) * c + (this.z[i] - W[1]) * s
      this.leaveSlot(i); this.path(i, 0); this.way_(i, this.x[i], this.z[i], 1); for (let k = 1; k < O.n; k++) this.way_(i, W[k * 3] + c * si, W[k * 3 + 1] + s * si, W[k * 3 + 2]); this.wi[i] = 1; this.toStrip[i] = O.to; this.toS[i] = O.s; this.toEnd[i] = 2; this.crossings++; this.nextDo[i] = this.time + 12; if (hands++ < 2) this.hand[i] = 2.4 }
    A.since = this.time; A.rest = this.time + this.between(14, 34) / Math.max(0.4, A.full)
  }
  private man(k: number, r: Rider, fill: boolean) {
    const A = this.anchors[k], d = Math.hypot(A.x - r.x, A.z - r.z), on = d < this.R; if (on !== A.on) { A.on = on; A.mood = this.between(0.55, 1) } if (A.mood !== undefined) A.full = busy(A.place, this.hour) * A.mood; if (!on) { A.need = 0; return }
    this.vet(A, k); if (A.over) this.bunch(A); const seen = !fill && this.lapse <= 0 && this.time > this.settled && d < 75 && (A.x - r.cx) * r.fx + (A.z - r.cz) * r.fz > 0
    const staff = A.kind === ANCHOR.CART || A.kind === ANCHOR.TEA || A.kind === ANCHOR.MILK ? 1 : A.kind === ANCHOR.GATE || A.kind === ANCHOR.SWEEP ? A.cap : 0; let have = 0; for (let q = staff; q < A.cap; q++) if (A.who[q] >= 0) have++
    const goal = A.kind === ANCHOR.MILK || A.kind === ANCHOR.SHELTER && this.rain < 0.2 || A.over && (A.rest ?? 0) > this.time && !fill ? 0 : A.crew !== undefined ? A.crew : A.kind === ANCHOR.SHELTER ? Math.round(A.cap * Math.min(1, 0.35 + this.rain * 0.8)) : Math.round((A.cap - staff) * A.full * Math.min(1, 0.3 + this.worth(A.x, A.z, r)) * (this.rain > 0.2 && A.kind !== ANCHOR.SHELTER ? 0.35 : 1)); A.need = goal + staff
    // Opening before one's eyes: in a kiosk he stands behind the shutter already, to a cart he comes along the street.
    const inside = A.out?.[2] === 2 && A.manned && A.who[0] < 0
    if (staff === 1 && A.manned && A.who[0] < 0 && seen && !inside && this.rnd() < 0.2) { let b = -1, best = 45; for (let i = 0; i < this.max; i++) { const ro = this.role[i]; if (this.st[i] !== ST.WALK || this.size[i] > 1 || this.child[i] || ro !== ROLE.VENDOR && ro !== ROLE.WORKER) continue; const far = Math.hypot(this.x[i] - A.x, this.z[i] - A.z), D = far * (ro === ROLE.VENDOR ? 0.3 : 1); if (far < 60 && D < best && this.clearWay(i, A.out ? A.out[0] : A.x, A.out ? A.out[1] : A.z)) { best = D; b = i } } if (b >= 0) this.toSlot(b, k, 0); else { let sent = 0; for (let i = 0; i < this.max; i++) if (this.st[i] === ST.WALK && this.role[i] === ROLE.VENDOR) sent++; if (sent < 3) { this.hire = true; this.hireFor = k } } }
    if (this.lapse > 0 && have > goal) for (let q = A.cap - 1; q >= staff && have > goal; q--) { const i = A.who[q]; if (i >= 0 && this.st[i] === ST.AT && this.fadeTo[i]) { this.gone(i, this.between(0.9, 1.6)); have-- } }
    if (seen) { if (have < goal && (A.kind === ANCHOR.QUEUE || A.kind === ANCHOR.CROSS || staff === 1 && this.rnd() < 0.5)) this.join(k); if (!inside) return } const b = busy(A.place, this.hour), night = this.hour < 5 || this.hour > 23
    for (let q = 0; q < A.cap && this.n < this.max - (q < staff ? 2 : 6) /* a full street does not leave a stall without its seller */; q++) {
      if (A.who[q] >= 0 || this.shut(A, q)) continue; if (seen && q > 0) break; if (q < staff) { if (A.kind === ANCHOR.SWEEP ? !(this.hour > 5 && this.hour < 9) : A.kind === ANCHOR.GATE ? night && q > 0 : b < 0.08 && !A.manned) continue } else { if (have >= goal) break; if (this.rnd() < 0.35) continue }
      const i = this.slotFree(); if (i < 0) return; const act = A.slot[q * 4 + 3], ro = A.ro !== undefined ? A.ro : act === ACT.KERB && A.place === PLACE.OFFICE && this.rnd() < 0.7 ? ROLE.OFFICE : act === ACT.GUARD ? ROLE.GUARD : act === ACT.VENDOR ? ROLE.VENDOR : act === ACT.SWEEP ? ROLE.SWEEPER : act === ACT.MILK ? ROLE.WORKER : A.crew ? (q % 3 ? ROLE.GUARD : ROLE.WORKER) : act === ACT.SHELTER && this.rnd() < 0.25 ? ROLE.RIDER /* couriers; guess: a quarter of those who stopped here with their two-wheelers */ : role(A.place, this.hour, this.rnd()); if (ro === ROLE.JOGGER || ro === ROLE.CHILD && act === ACT.CHAI || act === ACT.QUEUE && (ro === ROLE.BUILDER || ro === ROLE.RIDER || ro === ROLE.VENDOR || ro === ROLE.SWEEPER)) continue // who queues for the mall comes to shop
      const belongs = act === ACT.VENDOR || act === ACT.GUARD && A.crew === undefined ? this.fixed(A, q, act === ACT.GUARD) : -1 // the same person every day
      this.make(i, A.slot[q * 4], A.y, A.slot[q * 4 + 1], ro, act === ACT.GUARD ? 0 : act === ACT.VENDOR ? (part(belongs, 60) < 0.25 ? 1 : 0) : act === ACT.SWEEP ? (this.rnd() < 0.75 ? 1 : 0) : act === ACT.MILK || A.crew || ro === ROLE.RIDER ? 0 : this.rnd() < 0.35 ? 1 : 0, fill || seen ? 99 : 1.5, belongs)
      if (A.raised) this.y[i] = this.floor[i] = A.y; A.who[q] = i; this.anc[i] = k; this.slot[i] = q; this.st[i] = ST.AT; this.act[i] = act; this.h[i] = this.face[i] = A.slot[q * 4 + 2]; this.t[i] = this.stay(A, act) * this.between(0.2, 1); this.want[i] = this.ca[i] = this.pose(i, act); this.nextDo[i] = this.time + this.between(1, 8); if (act === ACT.CHAI) this.gear[i] |= GEAR.CUP; if (act === ACT.SHELTER && ro !== ROLE.CHILD && ro !== ROLE.SWEEPER && ro !== ROLE.GUARD && ro !== ROLE.VENDOR && this.rnd() < 0.5) this.gear[i] |= GEAR.HELMET; if (q >= staff) have++; this.n++
    }
  }
  /** The seed of whoever belongs to a place; guards change at two in the afternoon and at ten at night. */
  private fixed(A: Anchor, q: number, shift: boolean) { const h = this.hour; return (Math.imul(Math.round(A.x), 0x9E3779B1) ^ Math.imul(Math.round(A.z), 0x85EBCA6B) ^ Math.imul(q * 3 + (shift ? h < 6 || h >= 22 ? 2 : h < 14 ? 0 : 1 : 0) + 1, 0xC2B2AE35)) >>> 0 }
  /** Walls, pillars and landmarks may arrive after a place was chosen: a place to stand inside something solid is given up for good, and whoever stands there walks off. A seller behind the counter and who sits or leans belongs to the thing. */
  private shut(A: Anchor, q: number) { const o = q * 4, act = A.slot[o + 3]; if (A.slot[o + 2] !== A.slot[o + 2]) return true; if (act === ACT.VENDOR || act === ACT.SIT || act === ACT.LEAN) return false; if (!this.w.push(A.slot[o], A.y, A.slot[o + 1], 0.2, this.o2) && !(act !== ACT.GUARD && this.w.boxed?.(A.slot[o], A.y, A.slot[o + 1]))) return false; A.slot[o + 2] = NaN; return true }
  private vet(A: Anchor, k: number) { for (let q = 0; q < A.cap; q++) { const i = A.who[q]; if (i < 0 || this.anc[i] !== k || !this.shut(A, q)) continue; if (this.st[i] === ST.AT) { this.leaveSlot(i); this.backToStrip(i) } else if (this.st[i] === ST.PATH && this.then[i] === 1) { this.leaveSlot(i); if (!this.goAnchor(i, k)) this.backToStrip(i) } /* still on the way there: takes another place */ } }
  private stepOut(x: number, z: number, y: number, place: number) { const id = this.stripAt(x, z, 30); if (id < 0 || this.n > this.max - 6) return 0; const q = this.foundS, before = this.slotFree(), n = this.group(x, z, y, place, -1, 0, 2.5); if (n && before >= 0) { const s = this.net.get(id)!, p = this.net.point(s, q, 0, this.q); this.strip[before] = id; this.s[before] = q; this.path(before, 0); this.way_(before, p.x, p.z, 0); this.toStrip[before] = id; this.toS[before] = q; this.toEnd[before] = 2 } return n }
  /** An invented way out (no door or stairs stand there) that the rider can see now: nobody may appear there. */
  private bare(d: Door, r: Rider) { if (d.real || d.place !== PLACE.METRO && d.place !== PLACE.MALL) return false; const dx = d.x - r.cx, dz = d.z - r.cz, D = Math.hypot(dx, dz); return D < 14 || D < 120 && dx * r.fx + dz * r.fz > D * 0.2 }
  /** A train has opened its doors at a station: some of its people come out over the next half minute. */
  trainload(x: number, z: number) {
    const real = this.doors.some(d => d.real && d.place === PLACE.METRO && Math.hypot(d.x - x, d.z - z) < 130), l = this.doors.filter(d => d.place === PLACE.METRO && !!d.real === real && Math.hypot(d.x - x, d.z - z) < 130); let n = Math.round(busy(PLACE.METRO, this.hour) * this.between(8, 22))
    for (const d of l) if (!d.queue) d.next = this.time; while (n-- > 0 && l.length) l[Math.floor(this.rnd() * l.length)].queue++
  }
  private fromDoor(k: number) { const d = this.doors[k]; return this.crowded(d.x, d.z, 0.7) ? 0 : this.stepOut(d.x, d.z, d.y, d.place) }
  private someDoor(r: Rider) { const k = Math.floor(this.rnd() * this.doors.length), d = this.doors[k], D = Math.hypot(d.x - r.x, d.z - r.z); if (d.place === PLACE.METRO || this.bare(d, r) || D > this.R || D < 9 || this.rnd() > d.w * busy(d.place, this.hour)) return 0; return this.fromDoor(k) }
  /** A place that shuts for the night: its people walk away, the seller by the way he came in. */
  close(owner: string) {
    for (let k = 0; k < this.anchors.length; k++) { const A = this.anchors[k]; if (A.owner !== owner) continue
      for (let i = 0; i < this.max; i++) if (this.anc[i] === k && this.st[i]) { const at = this.st[i] === ST.AT && this.act[i] === ACT.VENDOR && A.out; this.backToStrip(i); if (!at || !A.out) continue
        const id = this.stripAt(A.out[A.out.length - 3], A.out[A.out.length - 2], 40), s = id >= 0 ? this.net.get(id) : null; if (!s) continue; const p = this.net.point(s, this.foundS, 0, this.q); this.strip[i] = id; this.s[i] = this.foundS; this.path(i, 0); for (let e = 0; e < A.out.length; e += 3) this.way_(i, A.out[e], A.out[e + 1], A.out[e + 2]); this.way_(i, p.x, p.z, 0); this.toStrip[i] = id; this.toS[i] = this.foundS; this.toEnd[i] = 2 } }
    this.removeOwner(owner)
  }
  /** Where dogs are at home: middle, how many, whose mark */ kennels: { x: number; y: number; z: number; n: number; owner: string }[] = []
  removeOwner(owner: string) {
    for (let k = this.kennels.length - 1; k >= 0; k--) if (this.kennels[k].owner === owner) this.kennels.splice(k, 1)
    for (let k = this.anchors.length - 1; k >= 0; k--) if (this.anchors[k].owner === owner) { for (let i = 0; i < this.max; i++) if (this.anc[i] === k) { this.anc[i] = -1; if (this.st[i]) this.gone(i, 3) } const last = this.anchors.length - 1; if (k !== last) { this.anchors[k] = this.anchors[last]; for (let i = 0; i < this.max; i++) if (this.anc[i] === last) this.anc[i] = k } this.anchors.pop() }
    for (let k = this.doors.length - 1; k >= 0; k--) if (this.doors[k].owner === owner) this.doors.splice(k, 1)
  }
  /** Counts by state, for tests and the debug page. */
  tally() { const c = new Array(11).fill(0); for (let i = 0; i < this.max; i++) c[this.st[i]]++; return c }
  get wanted() { return this.wantPeople }
  /** strips in the window now */ get strips(): readonly Strip[] { return this.live }
}
const pathSurf = (s: number) => s === 6 || s === 7 || s === 10 || s === 12
/** Builds an anchor of a kind with its places round (x, z). `h` is the way the thing faces (radians, 0 north, clockwise). */
export function anchor(kind: number, x: number, y: number, z: number, h: number, place: number, rnd: () => number, owner = '', n = 0): Anchor {
  const f = (al: number, si: number) => [x + Math.sin(h) * al + Math.cos(h) * si, z - Math.cos(h) * al + Math.sin(h) * si] as const, S: number[] = [], put = (al: number, si: number, face: number, act: number) => { const p = f(al, si); S.push(p[0], p[1], face, act) }
  if (kind === ANCHOR.TEA) { put(-0.55, 0, h, ACT.VENDOR); const rings = n || 2 + Math.floor(rnd() * 2); for (let q = 0; q < rings; q++) { const m = 2 + Math.floor(rnd() * 3), si = (q - (rings - 1) / 2) * 2.1 + (rnd() - 0.5) * 0.5, al = 1.7 + rnd() * 1.1, R = 0.3 + m * 0.1, a0 = rnd() * TAU; for (let k = 0; k < m; k++) { const a = a0 + TAU * k / m + (rnd() - 0.5) * 0.3; put(al + Math.cos(a) * R, si + Math.sin(a) * R, h + a + Math.PI, ACT.CHAI) } } }
  else if (kind === ANCHOR.CART) { put(-0.7, 0, h, ACT.VENDOR); const m = n || 1 + Math.floor(rnd() * 3); for (let k = 0; k < m; k++) put(0.95 + rnd() * 0.25, (k - (m - 1) / 2) * 0.75, h + Math.PI + (rnd() - 0.5) * 0.5, ACT.CUSTOMER) }
  else if (kind === ANCHOR.BUS) { const m = n || 8; for (let k = 0; k < m; k++) put((rnd() - 0.4) * 0.9, (k - (m - 1) / 2) * 0.85 + (rnd() - 0.5) * 0.4, h + (rnd() - 0.5) * 0.7, ACT.BUS) }
  else if (kind === ANCHOR.GATE) { const m = n || 1 + (rnd() < 0.4 ? 1 : 0); for (let k = 0; k < m; k++) put(0.4, (k ? 1 : -1) * 1.1, h + (k ? 0.4 : -0.3), ACT.GUARD) }
  else if (kind === ANCHOR.SEAT) { const m = n || 2; for (let k = 0; k < m; k++) put(0, (k - (m - 1) / 2) * 0.62, h, ACT.SIT) }
  else if (kind === ANCHOR.VIEW) { const m = n || 3; for (let k = 0; k < m; k++) put(0, (k - (m - 1) / 2) * 1.3, rnd() < 0.55 ? h : h + Math.PI, rnd() < 0.55 ? ACT.LEAN : ACT.SELFIE) }
  else if (kind === ANCHOR.SHELTER) { const m = n || 10; for (let k = 0; k < m; k++) put((k >> 2) * 0.8 + rnd() * 0.3, ((k & 3) - 1.5) * 0.85 + rnd() * 0.3, h + (rnd() - 0.5) * 1.6, ACT.SHELTER) }
  else if (kind === ANCHOR.CAB) { const m = n || 5; for (let k = 0; k < m; k++) put((rnd() - 0.5) * 0.5, (k - (m - 1) / 2) * 1.35 + (rnd() - 0.5) * 0.5, h + (rnd() - 0.5) * 0.8, ACT.CAB) }
  else if (kind === ANCHOR.QUEUE) { const m = n || 6; for (let k = 0; k < m; k++) put(-k * 0.72, (rnd() - 0.5) * 0.16, h + (rnd() - 0.5) * 0.3, ACT.QUEUE) }
  else put(0, 0, h, ACT.SWEEP)
  const cap = S.length / 4; { const p = f(2.2, 0); S.push(p[0], p[1], 0, 0) } return { kind, x, y, z, h, place, cap, slot: new Float32Array(S), who: new Int16Array(cap).fill(-1), on: false, full: 0.7, busAt: 0, sells: kind === ANCHOR.TEA ? SELLS.TEA : SELLS.GOODS, owner }
}
export { walkable }
