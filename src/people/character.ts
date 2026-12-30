// Who somebody is: six traits, a walk of their own and what they are out for. All of it comes out of the person's seed, so the same seed is always the same
// person, and whoever belongs to a place (a seller, a guard) is there again when one comes back. Pure; sim.ts acts on it.
// guess: every mean and every share in this file. They are chosen so that a street shows all kinds, and so that nobody is a caricature.
import { ROLE } from './day.ts'
export const TRAIT = {
  /** stays calm, steps aside late, crosses in small gaps */ NERVE: 0, /** answers back */ TEMPER: 1, /** helps, thanks, lets things go */ HEART: 2, /** stops to look */ NOSE: 3, /** greets, chats */ TALK: 4, /** has no time */ HASTE: 5,
} as const
export const TRAITS = 6
/** Means by role: nerve, temper, heart, nose, talk, haste. */
const MEAN: Record<number, number[]> = {
  [ROLE.OFFICE]: [.5, .45, .45, .4, .45, .65], [ROLE.STUDENT]: [.65, .4, .5, .7, .75, .5], [ROLE.WORKER]: [.65, .5, .55, .5, .5, .5], [ROLE.FAMILY]: [.35, .45, .65, .5, .6, .35], [ROLE.SHOPPER]: [.45, .45, .5, .6, .55, .35],
  [ROLE.RIDER]: [.75, .5, .45, .4, .4, .85], [ROLE.JOGGER]: [.6, .4, .5, .25, .2, .8], [ROLE.ELDER]: [.35, .55, .65, .55, .65, .2], [ROLE.VENDOR]: [.6, .5, .6, .6, .8, .4], [ROLE.GUARD]: [.7, .55, .55, .6, .5, .3],
  [ROLE.SWEEPER]: [.5, .45, .55, .4, .45, .4], [ROLE.CHILD]: [.35, .3, .6, .9, .7, .6], [ROLE.POLICE]: [.85, .6, .55, .6, .45, .4], [ROLE.BUILDER]: [.7, .45, .55, .5, .5, .45],
}
/** The k-th number of a person, 0..1, always the same. */
export function part(seed: number, k: number) { let t = (seed ^ Math.imul(k + 1, 0x9E3779B1)) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
/** Writes the six traits, 0..1 each, to out[o]. */
export function traits(seed: number, role: number, out: Float32Array, o = 0) {
  const m = MEAN[role] ?? MEAN[ROLE.OFFICE]; for (let k = 0; k < TRAITS; k++) out[o + k] = Math.max(.02, Math.min(.98, m[k] + (part(seed, k ? k * 2 : MOOD) + part(seed, k * 2 + 1) - 1) * .62))
}
/** number of the draw that decides who walks on the road beside a good footpath: the same people have strong nerves */ export const MOOD = 40
export const meanHaste = (role: number) => (MEAN[role] ?? MEAN[ROLE.OFFICE])[TRAIT.HASTE]

/** How somebody walks. PLAIN: like the recording for their sex and speed. EASY: men with their hands in their pockets, women with light arms. */
export const WAY = { PLAIN: 0, OLD: 1, TIRED: 2, HEAVY: 3, SWAGGER: 4, PROUD: 5, FOLD: 6, LIMP: 7, EASY: 8 } as const
export const WAY_NAMES = ['plain walk', 'bent walk', 'tired walk', 'heavy walk', 'swagger', 'upright walk', 'arms folded', 'limp', 'easy walk']
/** Their pace against others in the same role. */ export const WAY_PACE = [1, .86, .9, .94, .97, 1.05, .9, .68, .95]
export function way(seed: number, role: number, fem: number, t: ArrayLike<number>, hour: number, o = 0): number {
  if (role === ROLE.CHILD || role === ROLE.JOGGER) return WAY.PLAIN; const u = part(seed, 20), late = hour > 17 || hour < 4, nerve = t[o + TRAIT.NERVE], temper = t[o + TRAIT.TEMPER]; let list: [number, number][]
  if (role === ROLE.ELDER) list = [[WAY.OLD, .38], [WAY.TIRED, .16], [WAY.LIMP, .1], [WAY.HEAVY, .1]]
  else if (role === ROLE.GUARD || role === ROLE.POLICE) list = [[WAY.PROUD, .42], [WAY.SWAGGER, .16], [WAY.TIRED, late ? .25 : .1]]
  else if (role === ROLE.SWEEPER) list = [[WAY.TIRED, .32], [WAY.OLD, .12], [WAY.HEAVY, .1]]
  else { // the bold swagger, the calm walk upright, the end of the day shows
    const day = role === ROLE.OFFICE || role === ROLE.WORKER || role === ROLE.BUILDER ? late ? .32 : .08 : .06
    list = [[WAY.TIRED, day], [WAY.SWAGGER, fem ? .04 + .1 * nerve : .06 + .28 * nerve * temper * 2 * (role === ROLE.STUDENT ? 1.3 : .8)], [WAY.PROUD, .04 + .2 * nerve], [WAY.EASY, fem ? .24 : .17], [WAY.FOLD, fem ? .1 : .05], [WAY.LIMP, .012]]
  }
  let r = u; for (const [w, k] of list) { r -= k; if (r < 0) return w } return WAY.PLAIN
}

/** What somebody is out for. HOME: they walk on, out of the picture. */
export const AIM = { STROLL: 0, WORK: 1, TRAIN: 2, BUS: 3, CAB: 4, TEA: 5, FOOD: 6, SHOP: 7, REST: 8, VIEW: 9, HOME: 10 } as const
export const AIM_NAMES = ['out for a stroll', 'on the way to work', 'to the metro', 'to the bus', 'looks for a cab', 'wants tea', 'wants to eat', 'goes shopping', 'wants to sit down', 'goes to see the view', 'on the way home']
const at = (h: number, a: number, b: number) => h >= a && h < b ? 1 : 0
/** guess: after the hours of docs/research/street/people.md: to work until ten, lunch at one, tea at four, home from half past five. `not`: what they have just done. */
export function aim(role: number, hour: number, u: number, not = -1): number {
  const h = ((hour % 24) + 24) % 24, am = at(h, 6, 10.6), noon = at(h, 12.2, 14.6), tea = at(h, 15.3, 17.4) + at(h, 10.6, 11.8), pm = at(h, 17.4, 21.5), night = at(h, 21.5, 24) + at(h, 0, 5), w = new Array(11).fill(0) as number[]
  switch (role) {
    case ROLE.JOGGER: case ROLE.SWEEPER: case ROLE.CHILD: return AIM.STROLL
    case ROLE.OFFICE: w[AIM.WORK] = 6 * am + 2 * noon + 2 * tea + 1; w[AIM.FOOD] = 5 * noon + 1.2 * pm + .5 * am; w[AIM.TEA] = 4 * tea + 1 * am + 1.5 * pm; w[AIM.TRAIN] = .8 + 4 * pm; w[AIM.BUS] = .4 + 2 * pm; w[AIM.CAB] = .3 + 1.6 * pm + 3 * night; w[AIM.HOME] = 2 * pm + 4 * night; w[AIM.STROLL] = .6 + noon; break
    case ROLE.STUDENT: w[AIM.WORK] = 2 * am; w[AIM.FOOD] = 2 + 2 * pm; w[AIM.TEA] = 2; w[AIM.BUS] = 2 * am + 1.5 * pm; w[AIM.TRAIN] = 1.5; w[AIM.VIEW] = .5 + pm; w[AIM.STROLL] = 1.5; w[AIM.SHOP] = pm; break
    case ROLE.WORKER: case ROLE.BUILDER: w[AIM.WORK] = 5 * am + 1; w[AIM.TEA] = 2.5; w[AIM.BUS] = am + 3 * pm; w[AIM.FOOD] = 1 + 3 * noon; w[AIM.HOME] = 1 + 3 * pm + 4 * night; break
    case ROLE.RIDER: w[AIM.FOOD] = 5; w[AIM.SHOP] = 2; w[AIM.TEA] = 1.5; w[AIM.WORK] = 1; break
    case ROLE.FAMILY: w[AIM.SHOP] = 3; w[AIM.VIEW] = 1.5 + pm; w[AIM.STROLL] = 2 + pm; w[AIM.FOOD] = .6 + 1.5 * pm; w[AIM.REST] = 1; w[AIM.HOME] = 1 + night * 4; w[AIM.TRAIN] = 1; break
    case ROLE.SHOPPER: w[AIM.SHOP] = 5; w[AIM.FOOD] = 1; w[AIM.BUS] = 1; w[AIM.TRAIN] = 1; w[AIM.HOME] = 1.5; w[AIM.STROLL] = 1; break
    case ROLE.ELDER: w[AIM.STROLL] = 4; w[AIM.REST] = 3; w[AIM.TEA] = 1.2; w[AIM.HOME] = 1.5; w[AIM.BUS] = .8; break
    default: w[AIM.TEA] = 1; w[AIM.HOME] = 1; w[AIM.STROLL] = 1
  }
  if (not > 0) w[not] = 0; let t = 0; for (const e of w) t += e; let r = u * t; for (let k = 0; k < w.length; k++) { r -= w[k]; if (r < 0) return k } return AIM.STROLL
}
/** Are they late? Only where there is something to be late for. */
export function tardy(goal: number, hour: number, haste: number, u: number) { return u < (goal === AIM.WORK ? at(hour, 8.6, 10.6) ? .42 : at(hour, 13.6, 14.6) ? .4 : .12 : goal === AIM.TRAIN || goal === AIM.BUS ? .28 : goal === AIM.HOME ? .1 : 0) * (.3 + 1.4 * haste) }
/** Do these two know each other? guess: one pair in fourteen; those who like to talk know more people. */
export function known(a: number, b: number, talk: number) { return part((a ^ b) >>> 0, 9) < .02 + .1 * talk }

/** What someone who belongs to a place remembers of the player while they are out of sight. */
export interface Memory { grudge: number; met: number; at: number }
