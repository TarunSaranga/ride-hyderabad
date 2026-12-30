// What goes on in a group that stands or walks together: one speaks, the others answer. Nobody hears it, but one sees it: a question is put to somebody, that one
// nods, shakes their head or shrugs, a joke makes all of them laugh, something is pointed out and all look there. Here is who speaks and what kind of thing it is;
// `part` says what that looks like for each of them. sim.ts asks and picks the clips. Pure numbers.
//
// Sources: the next speaker begins about 0.2 s after the last one ends (Stivers and others 2009, PNAS 106, 10587). Speakers look at the others for about 40 % of the
// time and away as they begin, listeners look at the speaker for about 75 % (Kendon 1967, Acta Psychologica 26, 22; Argyle and Cook 1976).
// guess: every other number in this file.
import { TRAIT } from './character.ts'

/** Kinds of things said. LAUGH: nobody speaks. */
export const MOVE = { TELL: 0, ASK: 1, YES: 2, NO: 3, DUNNO: 4, JOKE: 5, MOAN: 6, SHOW: 7, LAUGH: 8 } as const
/** What one sees somebody do; sim.ts knows the clips. REST: their own way of standing. */
export const SIGN = { REST: 0, TALK: 1, TELL: 2, ASK: 3, PLEAD: 4, VAST: 5, SCOLD: 6, FLICK: 7, NOD: 8, NO: 9, SHRUG: 10, LAUGH: 11, SHOW: 12, CHUCKLE: 13 } as const
export interface Turn { /** rank of who speaks, -1: nobody; whom they mean */ who: number; to: number; move: number; from: number; until: number; /** counts turns */ n: number; /** what is shown, if anything is */ x: number; z: number }
/** What a group is like: the k-th trait of the member with that rank, and something worth showing, written to `at`. */
export interface Group { size: number; trait(rank: number, k: number): number; marvel?(at: Float32Array): boolean }
type Rnd = () => number
const between = (r: Rnd, a: number, b: number) => a + (b - a) * r()
const draw = (r: Rnd, w: number[]) => { let t = 0; for (const v of w) t += v; let u = r() * t; for (let k = 0; k < w.length; k++) if ((u -= w[k]) < 0) return k; return 0 }
const at = new Float32Array(2)

export const begin = (now: number, g: Group, r: Rnd): Turn => next({ who: -1, to: 0, move: MOVE.LAUGH, from: now, until: now, n: Math.floor(r() * 1000), x: NaN, z: NaN }, now, g, r)
/** The turn after this one. Writes into `t`. */
export function next(t: Turn, now: number, g: Group, r: Rnd): Turn {
  const n = Math.max(1, g.size), was = t.move, last = t.who, other = (k: number) => n < 2 ? 0 : (k + 1 + Math.floor(r() * (n - 1))) % n, T = (k: number, q: number) => g.trait(k, q); let who: number, move: number = MOVE.TELL
  if (was === MOVE.JOKE && r() < .8) { t.who = -1; t.move = MOVE.LAUGH; t.from = now; t.until = now + between(r, 1.7, 2.6); t.to = last; t.n++; return t }
  if (was === MOVE.ASK && t.to < n) { who = t.to; move = [MOVE.TELL, MOVE.YES, MOVE.NO, MOVE.DUNNO][draw(r, [.34, .26, .2, .2])] } // who is asked answers
  else {
    // more often somebody else, and sooner those who like to talk
    who = draw(r, Array.from({ length: n }, (_, k) => (.15 + T(k, TRAIT.TALK)) * (k === last ? .35 : 1)))
    if ((was === MOVE.SHOW || was === MOVE.MOAN) && who !== last && r() < .5) move = was === MOVE.SHOW ? [MOVE.YES, MOVE.DUNNO, MOVE.TELL][draw(r, [.4, .25, .35])] : [MOVE.YES, MOVE.NO, MOVE.MOAN][draw(r, [.4, .3, .3])]
    else move = [MOVE.TELL, MOVE.ASK, MOVE.MOAN, MOVE.JOKE, MOVE.SHOW][draw(r, [1.5, n > 1 ? .9 : 0, .15 + .7 * T(who, TRAIT.TEMPER), n > 1 ? .1 + .5 * T(who, TRAIT.TALK) : 0, .5 * T(who, TRAIT.NOSE)])]
  }
  if (move === MOVE.SHOW) { if (g.marvel?.(at)) { t.x = at[0]; t.z = at[1] } else move = MOVE.TELL }
  const long = .65 + .7 * T(who, TRAIT.TALK), secs = move === MOVE.TELL ? between(r, 2.4, 5) * long : move === MOVE.ASK ? between(r, 1.7, 2.7) : move === MOVE.JOKE ? between(r, 3, 4.6) : move === MOVE.MOAN ? between(r, 2.8, 4.6) * long : move === MOVE.SHOW ? between(r, 2.6, 3.8) : between(r, 1.5, 2.3)
  t.to = move === MOVE.YES || move === MOVE.NO || move === MOVE.DUNNO ? Math.max(0, last) : other(who); t.who = who; t.move = move; t.from = now + Math.max(0, .2 + .5 * (r() + r() - 1)); t.until = t.from + secs; t.n++; return t
}
/** What the member with this rank does during the turn; asked once a turn and again when that is over. `again`: they have done something in this turn already. */
export function part(t: Turn, rank: number, g: Group, r: Rnd, again = false): number {
  const T = (k: number) => g.trait(rank, k), lively = .6 + .45 * T(TRAIT.TALK)
  if (t.move === MOVE.LAUGH) return again ? SIGN.CHUCKLE : r() < .3 + .3 * T(TRAIT.TALK) ? SIGN.LAUGH : SIGN.CHUCKLE
  if (rank === t.who) {
    if (again) return t.move === MOVE.TELL || t.move === MOVE.MOAN || t.move === MOVE.JOKE ? r() < lively ? SIGN.TALK : SIGN.REST : SIGN.REST
    switch (t.move) {
      case MOVE.ASK: return r() < lively ? SIGN.ASK : r() < .5 ? SIGN.TALK : SIGN.REST
      case MOVE.YES: return SIGN.NOD
      case MOVE.NO: return r() < .2 * lively + .3 * T(TRAIT.TEMPER) ? SIGN.FLICK : SIGN.NO
      case MOVE.DUNNO: return SIGN.SHRUG
      case MOVE.SHOW: return SIGN.SHOW
      case MOVE.JOKE: return r() < lively ? SIGN.VAST : SIGN.TALK
      case MOVE.MOAN: return [SIGN.SCOLD, SIGN.FLICK, SIGN.PLEAD, SIGN.TALK][draw(r, [.4 * T(TRAIT.TEMPER), .4 * T(TRAIT.TEMPER), .4, .2])]
      default: return r() < lively + .1 ? [SIGN.TALK, SIGN.TELL, SIGN.PLEAD, SIGN.VAST][draw(r, [.35, .3, .2, .15])] : SIGN.REST
    }
  }
  if (again) return SIGN.REST; const u = r(), kind = T(TRAIT.HEART) // those who listen: most nod now and then
  if (t.move === MOVE.TELL || t.move === MOVE.MOAN) return u < .16 + .34 * kind ? SIGN.NOD : u > (t.move === MOVE.MOAN ? .86 : .95) ? SIGN.NO : SIGN.REST
  return SIGN.REST
}
/** Whom or what somebody looks at now: a rank, -1 for what is shown, -2 for nothing in particular. `u`: a number of their own that changes every one or two seconds. */
export function gaze(t: Turn, now: number, rank: number, u: number): number {
  if (now < t.from - .1 && t.who === rank) return -2
  if (t.move === MOVE.SHOW && now > t.from + (rank === t.who ? 0 : .45) && u < .8) return -1
  if (rank === t.who) return now < t.from + 1 && (t.move === MOVE.TELL || t.move === MOVE.DUNNO) ? u < .4 ? t.to : -2 : u < (t.move === MOVE.TELL ? .5 : .85) ? t.to : -2
  return u < .78 ? t.who < 0 ? t.to : t.who : -2
}
