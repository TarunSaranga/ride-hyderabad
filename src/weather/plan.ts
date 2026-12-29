// What the weather is at any hour of any day: a pure function of month, day and hour, so a clock that jumps or runs fast always finds the
// right sky, and the same day is the same for everybody. Rain is drawn as millimetres and then spread over its hours, which is why the
// totals of a month come out as measured (tests/weather.test.ts).
import { clamp, smooth } from '../core/geo'
import { rainOf } from '../core/env'
import { CLIMATE, DAYLIGHT, LENGTH } from './climate'
/** The state of the sky and the air. Wind in m/s at head height, blowing towards +x (east) and +z (south). */
export interface Sky { cloud: number; rain: number; mist: number; fog: number; dust: number; hail: number; storm: number; gloom: number; heat: number; /** degrees */ temp: number; windX: number; windZ: number; /** 0..1 how unsteady the wind is */ gusty: number }
export const sky = (): Sky => ({ cloud: 0, rain: 0, mist: 0, fog: 0, dust: 0, hail: 0, storm: 0, gloom: 0, heat: 0, temp: 27, windX: 0, windZ: 0, gusty: 0 })
/** A spell of rain. `at` in hours from the midnight the day begins with, `long` in hours, `peak` in mm an hour. */
export interface Spell { kind: 'storm' | 'shower' | 'drizzle'; at: number; long: number; peak: number; mm: number; hail: boolean; /** m/s of the squall ahead of it, at head height */ squall: number; /** bearing it comes from */ from: number; dust: number }
export interface Day { spells: Spell[]; fog: number; warm: number; mm: number }
const hash = (a: number, b: number, c: number) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 }
/** Wind at head height between houses against wind at 10 m in the open. guess: */
const LOW = 0.6
/** Rises fast, falls slowly; x 0..1. Its mean is `MEAN`. */
const burst = (x: number) => x <= 0 || x >= 1 ? 0 : smooth(0, 0.16, x) * (1 - x) ** 1.3
const steady = (x: number) => x <= 0 || x >= 1 ? 0 : smooth(0, 0.2, x) * smooth(1, 0.7, x) * (0.72 + 0.28 * Math.sin(x * 19))
const mean = (f: (x: number) => number) => { let s = 0; for (let i = 0; i < 400; i++) s += f((i + 0.5) / 400); return s / 400 }
const MEAN = { storm: mean(burst), shower: mean(steady), drizzle: mean(steady) }
/** Everything drawn for one day. */
export function dayOf(month: number, day: number): Day {
  const C = CLIMATE[month], r = (k: number) => hash(month + 1, day, k), wet = r(1) < C.days / LENGTH[month], spells: Spell[] = [], fogs = r(2) < C.fog, warm = (r(3) + r(4) + r(5) - 1.5) * 4
  let mm = 0
  if (wet) {
    // 2.5 mm makes a rainy day; above that small amounts are common and large ones rare (exponential), with the mean of the month.
    mm = 2.5 + -Math.log(1 - r(6) * 0.995) * Math.max(0.5, C.mm / C.days - 2.5) * 1.03
    if (r(7) < C.storm) {
      // The heat of the day sets them off: most break between 15 and 21 h, as on 18 April 2025 at 17.45 h.
      const at = 17.6 + (r(8) + r(9) + r(10) - 1.5) * 4.4, dry = month >= 2 && month <= 5; let long = 0.5 + 0.7 * r(11), peak = mm / long / MEAN.storm
      if (peak > 100) { peak = 100; long = mm / peak / MEAN.storm } if (peak < 18) { peak = 18; long = mm / peak / MEAN.storm }
      spells.push({ kind: 'storm', at, long, peak, mm, hail: r(12) < C.hail, squall: (30 + 32 * r(13)) / 3.6 * LOW * (dry ? 1 : 0.75), from: (dry ? 300 : C.from) + (r(14) - 0.5) * 80, dust: dry ? 0.45 + 0.55 * r(15) : 0 })
    } else {
      // The monsoon comes in showers with grey pauses, most from afternoon to night.
      const n = 2 + Math.floor(r(16) * 3), w = [0, 1, 2, 3].map(k => k < n ? 0.4 + r(17 + k) : 0), all = w[0] + w[1] + w[2] + w[3]; let at = 8 + 5 * r(21)
      for (let k = 0; k < n; k++) { const part = mm * w[k] / all, long = clamp(0.7 + 1.6 * r(22 + k), 0.5, Math.max(0.5, part / 2 / MEAN.shower)); spells.push({ kind: 'shower', at, long, peak: part / long / MEAN.shower, mm: part, hail: false, squall: 0, from: C.from, dust: 0 }); at += long + 0.8 + 2.2 * r(26 + k) }
    }
  } else if (r(6) < 0.55 * C.days / LENGTH[month]) { mm = 0.3 + 1.8 * r(8); const long = 0.7 + 1.5 * r(9); spells.push({ kind: 'drizzle', at: 9 + 11 * r(10), long, peak: mm / long / MEAN.drizzle, mm, hail: false, squall: 0, from: C.from, dust: 0 }) } // 77 days a year have 0.3 mm, 50 have 2.5
  return { spells, fog: fogs && !wet ? 0.35 + 0.65 * r(28) : 0, warm, mm }
}
const kept = new Map<number, Day>()
const day = (month: number, d: number) => { const k = month * 1e6 + d + 5e5; let v = kept.get(k); if (!v) { if (kept.size > 40) kept.clear(); kept.set(k, v = dayOf(month, d)) } return v }
/** Smooth noise 0..1 over time, one draw every `every` hours. */
const wave = (month: number, t: number, every: number, k: number) => { const q = t / every, i = Math.floor(q), f = q - i, a = hash(month + 31, i, k), b = hash(month + 31, i + 1, k); return a + (b - a) * smooth(0.15, 0.85, f) }
/** Cover from a draw u: up to the share of sunshine small clouds, beyond it a closed sky. */
const cover = (u: number, f: number) => u < f ? 0.07 + 0.45 * (u / f) : u < f + 0.06 ? 0.52 + 0.16 * (u - f) / 0.06 : 0.68 + 0.2 * (u - f - 0.06) / Math.max(0.05, 0.94 - f)
/** Mean temperature through the day: coldest at 6, warmest at 14.30. */
export const tempAt = (month: number, hour: number) => { const { hi, lo } = CLIMATE[month], h = ((hour % 24) + 24) % 24; return lo + (hi - lo) * (h >= 6 && h < 14.5 ? smooth(4.6, 14.6, h) : h >= 14.5 ? 1 - 0.78 * smooth(14.5, 25, h) : 0.22 * (1 - smooth(-2, 6, h))) }
const add = (o: Sky, from: number, v: number) => { const a = from * Math.PI / 180; o.windX -= Math.sin(a) * v; o.windZ += Math.cos(a) * v }
/** The weather at `hour` of day `d` in `month` (0..11). Writes into `o`. */
export function weatherAt(month: number, d: number, hour: number, o: Sky): Sky {
  const C = CLIMATE[month], T = day(month, d), t = d * 24 + hour, sunny = clamp(C.sun / LENGTH[month] / DAYLIGHT[month], 0.1, 0.92), u = wave(month, t, 5, 1)
  o.cloud = cover(u, sunny); o.rain = o.dust = o.hail = o.storm = o.gloom = 0; o.mist = C.haze + 0.05 * (wave(month, t, 9, 2) - 0.5); o.temp = tempAt(month, hour) + day(month, d - 1).warm * (1 - smooth(0, 7, hour)) + T.warm * smooth(0, 7, hour) - 1.5 * smooth(0.5, 0.75, o.cloud) * smooth(7, 9, hour) * smooth(19, 17, hour)
  const speed = C.wind / 3.6 * LOW * (0.65 + 0.7 * smooth(7, 14, hour) * smooth(22, 17, hour)) * (0.6 + 0.8 * wave(month, t, 3, 3)); o.windX = o.windZ = 0; add(o, C.from + 50 * (wave(month, t, 11, 4) - 0.5), speed); o.gusty = 0.25
  o.fog = T.fog * smooth(2.5, 5.2, hour) * smooth(9.4, 7.2, hour)
  // Yesterday's spells may run past midnight.
  for (let back = 0; back < 2; back++) for (const s of day(month, d - back).spells) spell(s, hour + back * 24 - s.at, o)
  if (o.rain > 0.02) { o.fog = 0; o.cloud = Math.max(o.cloud, 0.86 + 0.1 * Math.min(1, o.rain * 1.4)) }
  o.heat = smooth(34, 42, o.temp) * (1 - o.gloom) * smooth(0.95, 0.6, o.cloud); return o
}
/** Adds what one spell does, `h` hours after its first drop. */
export function spell(s: Spell, h: number, o: Sky) {
  if (h < -4 || h > s.long + 5) return; const x = h / s.long
  if (s.kind === 'storm') {
    // Towers of cloud for two hours, the sky goes dark, a cold squall with dust and leaves arrives some minutes ahead of the rain, then it pours; the anvil drifts off slowly.
    o.cloud = Math.max(o.cloud, 0.97 * smooth(-1.4, -0.3, h) * smooth(s.long + 1.6, s.long + 0.2, h)); o.gloom = Math.max(o.gloom, smooth(-0.8, -0.12, h) * smooth(s.long + 0.3, s.long * 0.45, h)); o.storm = Math.max(o.storm, (0.35 * smooth(-0.9, -0.3, h) + 0.65 * smooth(-0.1, 0.05, h)) * smooth(s.long + 0.9, s.long * 0.6, h))
    o.rain = Math.max(o.rain, rainOf(s.peak * burst(x))); const front = smooth(-0.32, -0.2, h) * smooth(s.long * 0.7, 0.02, h); o.dust = Math.max(o.dust, s.dust * smooth(-0.32, -0.2, h) * smooth(0.1, -0.02, h)); const calm = 1 - front; o.windX *= calm; o.windZ *= calm; add(o, s.from, s.squall * front); o.gusty = Math.max(o.gusty, front)
    if (s.hail) o.hail = Math.max(o.hail, smooth(0.02, 0.06, h) * smooth(0.3, 0.16, h)); o.temp -= 7 * smooth(-0.3, 0.3, h) * smooth(s.long + 5, s.long + 1, h)
  } else { o.cloud = Math.max(o.cloud, 0.88 * smooth(-1.2, -0.15, h) * smooth(s.long + 1.4, s.long + 0.1, h)); o.rain = Math.max(o.rain, rainOf(s.peak * steady(x))); o.temp -= 2.5 * smooth(-0.2, 0.5, h) * smooth(s.long + 2, s.long, h); o.gusty = Math.max(o.gusty, 0.4 * smooth(-0.2, 0, h) * smooth(s.long, s.long - 0.2, h)) }
}
// ---- one weather held for as long as the player likes
export const KINDS = [['live', 'As it comes'], ['clear', 'Clear'], ['haze', 'Hazy'], ['cloud', 'Cloudy'], ['drizzle', 'Drizzle'], ['rain', 'Monsoon rain'], ['storm', 'Thunderstorm'], ['hail', 'Hailstorm'], ['dust', 'Dust squall'], ['heat', 'Heatwave'], ['fog', 'Winter fog']] as const
export type Kind = typeof KINDS[number][0]
const HELD: Record<Exclude<Kind, 'live'>, Partial<Sky> & { from: number; speed: number }> = {
  clear: { cloud: 0.12, mist: 0.08, temp: 27, from: 294, speed: 1.75, gusty: 0.25 }, haze: { cloud: 0.36, mist: 0.4, temp: 29, from: 294, speed: 1.2, gusty: 0.2 }, cloud: { cloud: 0.85, mist: 0.2, temp: 27, from: 270, speed: 2.2, gusty: 0.35 },
  drizzle: { cloud: 0.88, rain: 0.3, mist: 0.2, temp: 24, from: 268, speed: 2.2, gusty: 0.35 }, rain: { cloud: 0.94, rain: 0.68, mist: 0.2, temp: 23, from: 268, speed: 3, gusty: 0.5 },
  storm: { cloud: 0.97, rain: 0.95, mist: 0.2, storm: 1, gloom: 0.9, temp: 22, from: 285, speed: 6.5, gusty: 1 }, hail: { cloud: 0.97, rain: 0.72, hail: 1, mist: 0.15, storm: 1, gloom: 1, temp: 20, from: 300, speed: 6, gusty: 1 },
  dust: { cloud: 0.8, dust: 1, mist: 0.3, storm: 0.35, gloom: 0.55, temp: 34, from: 300, speed: 8.5, gusty: 1 }, heat: { cloud: 0.1, mist: 0.24, heat: 1, temp: 43, from: 300, speed: 2, gusty: 0.4 }, fog: { cloud: 0.2, mist: 0.4, fog: 1, temp: 13, from: 110, speed: 0.5, gusty: 0.1 },
}
export function held(kind: Exclude<Kind, 'live'>, o: Sky): Sky { const H = HELD[kind]; Object.assign(o, { cloud: 0, rain: 0, mist: 0, fog: 0, dust: 0, hail: 0, storm: 0, gloom: 0, heat: 0, windX: 0, windZ: 0 }, H); add(o, H.from, H.speed); return o }
/** A few words for the menu. */
export function words(o: Sky) {
  const w = o.hail > 0.2 ? 'hail' : o.rain > 0.8 ? 'a downpour' : o.rain > 0.5 ? 'rain' : o.rain > 0.05 ? 'a drizzle' : o.dust > 0.25 ? 'dust on the wind' : o.fog > 0.3 ? 'fog' : o.gloom > 0.3 ? 'a storm on its way' : o.heat > 0.5 ? 'fierce sun' : o.cloud > 0.62 ? 'grey sky' : o.cloud > 0.4 ? 'some clouds' : o.mist > 0.25 ? 'hazy' : 'clear'
  return `${Math.round(o.temp)}°, ${w}${o.storm > 0.3 && o.rain > 0.05 ? ' and thunder' : ''}`
}
