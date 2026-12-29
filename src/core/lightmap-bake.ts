// Bakes how much of the sky each spot of the city sees past the houses, and in which colour the walls round it throw light back. The sun is not in it: the hour, the clouds and the rain
// change while riding, so what is baked is only what stands still. src/core/lightmap.ts multiplies it with the light of the moment. Pure code: runs in node (tools/bake-lightmap.mjs and tests/lightmap.test.ts).
// The city itself comes from CityPlan (citymap.ts), the same houses, heights and wall colours that glass mirrors.
import { type CityPlan, DIST, HIGH, LOOKS, STEP } from './citymap.ts'
import { type Baked, BLOCK, COARSE as LCOARSE, FINE, GROUND, HEIGHTS, LAYERS, WALLS } from './lightmap-file.ts'

/** Houses further away than this are left out, metres; one 40 m high then takes less than 1 % of the light. */ export const REACH = 224
/** Directions the horizon is measured in. */ const TURNS = 32
/** guess: what a wall seen from a street gives back where its look is unknown */ const PLAIN = [0.42, 0.4, 0.36]
const RIM = REACH / STEP, NONE = -99
/** Steps along a ray, in texels of the city map: every one near by, wider further out, but never wide enough to pass over a house. */
const STRIDES = (() => { const l: number[] = []; for (let s = 1; s <= RIM - 1; s += s < 16 ? 1 : s < 48 ? 2 : 4) l.push(s); return l })()
const RAYS = Array.from({ length: TURNS }, (_, k) => { const a = (k + 0.5) / TURNS * 2 * Math.PI; return { x: Math.cos(a), z: Math.sin(a) } })
/** Which share of its light a wall gets from the sky above a horizon `t` (tangent), for a sky that is even all round. */
const above = (t: number) => { const a = Math.atan(t); return 1 - (a + Math.sin(2 * a) / 2) * 2 / Math.PI }

interface Seen { /** share of the sky that level ground sees */ ground: number; /** by height, then direction */ side: Float32Array; rgb: number[] }
/** A block, in the order of lightmap-file.ts. */
export function bake(plan: Pick<CityPlan, 'piece' | 'looks'>, i: number, j: number): Baked {
  const n = BLOCK / STEP, W = n + 2 * RIM, m = plan.piece(i * n - RIM, j * n - RIM, W, W).map, L = plan.looks, nH = HEIGHTS.length
  const roof = new Float32Array(W * W), land = new Float32Array(W * W); for (let k = 0; k < W * W; k++) { land[k] = m[k * 4 + 1] / HIGH.per + HIGH.lo; roof[k] = m[k * 4] < -DIST.lo * DIST.per ? m[k * 4 + 2] / HIGH.per + HIGH.lo : NONE }
  // Mean colour of a look: wall and glass by their shares of the facade. guess: half of what is let through glass comes out again.
  const hue = Array.from({ length: LOOKS }, (_, k) => { if (!k) return PLAIN; const o = (LOOKS * 2 + k) * 4, share = L[o] * L[o + 1] / 65025; return [0, 1, 2].map(c => (L[k * 4 + c] / 255) ** 2 * (1 - share) + (L[(LOOKS + k) * 4 + c] / 255) ** 2 * share * 0.5) })
  const top = new Float32Array(nH), full = [0, 0, 0, 0], at: Seen = { ground: 0, side: new Float32Array(nH * 4), rgb: [0, 0, 0] }
  for (const r of RAYS) [r.x, r.z, -r.x, -r.z].forEach((c, q) => { full[q] += Math.max(0, c) })
  const look = (x: number, z: number, level: boolean) => {
    const k0 = (z | 0) * W + (x | 0), foot = land[k0], own = roof[k0]; let shut = 0; at.ground = 0; at.side.fill(0); at.rgb.fill(0)
    for (const r of RAYS) {
      top.fill(0); let hit = 0, inside = own > NONE
      for (const s of STRIDES) {
        const k = ((z + r.z * s) | 0) * W + ((x + r.x * s) | 0), h = roof[k]
        // A spot inside a house stands for the wall on that side: its own house does not shade it, one of another height that touches it does.
        if (inside) { if (h > NONE && Math.abs(h - own) < 1) continue; inside = false }
        if (h === NONE) continue
        for (let l = 0; l < nH; l++) { const t = (h - foot - (level ? 0 : HEIGHTS[l])) / (s * STEP); if (t > top[l]) { top[l] = t; if (!l) hit = m[k * 4 + 3] } }
      }
      const c = 1 / (1 + top[0] * top[0]), w = 1 - c, h = hue[hit]; at.ground += c / TURNS; if (level) continue
      shut += w; for (let q = 0; q < 3; q++) at.rgb[q] += h[q] * w
      for (let l = 0; l < nH; l++) { const v = above(top[l]); at.side[l * 4] += Math.max(0, r.x) * v / full[0]; at.side[l * 4 + 1] += Math.max(0, r.z) * v / full[1]; at.side[l * 4 + 2] += Math.max(0, -r.x) * v / full[2]; at.side[l * 4 + 3] += Math.max(0, -r.z) * v / full[3] }
    }
    for (let q = 0; q < 3; q++) at.rgb[q] = shut > 0.01 ? at.rgb[q] / shut : PLAIN[q]
  }
  const ground = new Uint8Array(GROUND * GROUND), walls = new Uint8Array(WALLS * WALLS * 4 * LAYERS), N = WALLS * WALLS * 4, g = FINE / STEP, w = LCOARSE / STEP
  for (let b = 0, o = 0; b < GROUND; b++) for (let a = 0; a < GROUND; a++, o++) { look(RIM + (a + 0.5) * g, RIM + (b + 0.5) * g, true); ground[o] = Math.round(at.ground * 255) }
  for (let b = 0, o = 0; b < WALLS; b++) for (let a = 0; a < WALLS; a++, o += 4) { look(RIM + (a + 0.5) * w, RIM + (b + 0.5) * w, false); for (let q = 0; q < nH * 4; q++) walls[(q >> 2) * N + o + (q & 3)] = Math.round(at.side[q] * 255); for (let q = 0; q < 3; q++) walls[nH * N + o + q] = Math.round(Math.sqrt(at.rgb[q]) * 255); walls[nH * N + o + 3] = 255 }
  return { ground, walls }
}
