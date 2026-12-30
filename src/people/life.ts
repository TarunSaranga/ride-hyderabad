// Small movements that make people look alive: clothes stir in the wind, eyes blink, lips move when somebody talks.
// Nothing is baked for it. `enliven` works out three things from the bodies as they are loaded and puts them where the pack leaves room:
//   zones 1 to 3 (cloth)  fourth byte of the normal    how loosely the cloth hangs there, 0 tight .. 255 a free end
//   zone 7 on an eyeball  fourth byte of the normal    height in the opening between the lids, 0 = no eyeball (glasses, badges)
//   head, finest level    lowest 3 bits of x and of y  how far the point goes down with the jaw, 0..63; the point itself moves by 0.2 mm at most
// The finest level also gets teeth and a dark mouth, 36 triangles behind the lips (zone 23: 7, and 16 for a plain colour).
// The fourth byte on skin (zone 0) belongs to bend.ts and is left alone.
// Lids and mouth of one person travel in one number, float 19 of the row in CrowdDraw.data, see `face()`.
import { Fn, If, abs, cos, dot, float, floor, length, max, mix, normalize, select, sin, smoothstep, vec2, vec3 } from 'three/tsl'
import type { MeshInfo, PackData } from './pack.ts'
type N = any
const mid = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, clamp = (v: number) => Math.max(0, Math.min(1, v))

// ---- once, while loading -------------------------------------------------------------------------------------------------------------
/** Heights in the eye opening that fit in the byte: 0 = edge of the lower lid, 1 = edge of the upper one. */ const LOW = -1.5, SPAN = 4
/** A copy of the pack with looseness, lids and jaw in the vertices of every body, and teeth and a dark mouth behind the lips. Bags, helmets and other pieces stay as they are. */
export function enliven(from: PackData): PackData {
  const copy = (m: MeshInfo): MeshInfo => ({ ...m, lods: m.lods.map(l => ({ ...l })) }), p: PackData = { ...from, verts: from.verts.slice(), meshes: from.meshes.map(copy), pieces: from.pieces.map(copy) }, more = new Map<Lod, number[]>()
  for (const m of p.meshes) { const rest = p.skels[m.skel].rest; m.lods.forEach((l, k) => { drapes(p, m, l, rest); if (!k) { const g = holes(p, m, l); if (g) more.set(l, g) } }) }
  const verts = new Uint32Array(p.verts.length + more.size * GUM.verts * 6), index = new Uint16Array(p.index.length + more.size * GUM.index.length); let v = 0, i = 0
  for (const m of [...p.meshes, ...p.pieces]) for (const l of m.lods) {
    verts.set(p.verts.subarray(l.v0 * 6, (l.v0 + l.nv) * 6), v * 6); index.set(p.index.subarray(l.i0, l.i0 + l.ni), i); l.v0 = v; l.i0 = i
    const g = more.get(l); if (g) { verts.set(g, (v + l.nv) * 6); index.set(GUM.index.map(k => k + l.nv), i + l.ni); l.nv += GUM.verts; l.ni += GUM.index.length } v += l.nv; i += l.ni
  }
  return { ...p, verts: verts.subarray(0, v * 6), index: index.subarray(0, i) }
}
/** What one sees between open lips, a small curtain behind them: seven columns, four rows. The upper three rows are teeth down to `edge`, higher towards the corners; the last one goes down with the jaw. guess: sizes, metres */
const GUM = { x: [-0.019, -0.013, -0.0065, 0, 0.0065, 0.013, 0.019], y: [0.007, -0.001, -0.0055, -0.0065], edge: (x: number) => -0.0026 + 18 * x * x, verts: 28, index: [0, 1, 2].flatMap(r => [0, 1, 2, 3, 4, 5].flatMap(c => { const a = r * 7 + c; return c < 3 ? [a, a + 7, a + 8, a, a + 8, a + 1] : [a, a + 7, a + 1, a + 1, a + 7, a + 8] })) }
type Lod = MeshInfo['lods'][number]

/** How loosely cloth hangs. Every piece of cloth that hangs together is looked at by itself: where it begins and ends, and whether it has sleeves.
 * guess: all shares, by eye; how far that moves is in `stir`. */
function drapes(p: PackData, m: MeshInfo, l: Lod, rest: Float32Array) {
  const V = p.verts, n = l.nv, up = new Int32Array(n).fill(-1), at = new Map<number, number>(), Y = (v: number) => (V[(l.v0 + v) * 6] >>> 16) / 65535 * m.bsize[1] + m.bmin[1], X = (v: number) => (V[(l.v0 + v) * 6] & 65535) / 65535 * m.bsize[0] + m.bmin[0], Z = (v: number) => (V[(l.v0 + v) * 6 + 1] & 65535) / 65535 * m.bsize[2] + m.bmin[2]
  const find = (v: number) => { while (up[v] !== v) v = up[v] = up[up[v]]; return v }
  // the same point stands there twice where two parts of the picture meet
  for (let v = 0; v < n; v++) { const o = (l.v0 + v) * 6, zone = V[o + 1] >>> 16 & 255; if (zone < 1 || zone > 3) continue; const key = ((V[o] & 65535) >> 3) * 2 ** 28 + (V[o] >>> 19) * 2 ** 15 + ((V[o + 1] & 65535) >> 3) * 4 + zone, q = at.get(key); if (q === undefined) { at.set(key, v); up[v] = v } else up[v] = q }
  for (let t = 0; t < l.ni; t += 3) { const a = p.index[l.i0 + t], b = p.index[l.i0 + t + 1], c = p.index[l.i0 + t + 2]; if (up[a] < 0 || up[b] < 0 || up[c] < 0) continue; const r = find(a); up[find(b)] = r; up[find(c)] = r }
  const hip = rest[1], chest = rest[10], knee = rest[64], tall = chest / 1.27, S = new Map<number, { lo: number; hi: number; arms: number; skirt: number; n: number; ends: number[] }>(), arms = new Float32Array(n)
  for (let v = 0; v < n; v++) {
    if (up[v] < 0) continue; const r = find(v), y = Y(v), J = V[(l.v0 + v) * 6 + 4], W = V[(l.v0 + v) * 6 + 5]; let s = S.get(r), skirt = 0; if (!s) S.set(r, s = { lo: 9, hi: -9, arms: 0, skirt: 0, n: 0, ends: [] })
    for (let k = 0; k < 32; k += 8) { const b = J >>> k & 255, w = (W >>> k & 255) / 255; if (b > 6 && b < 20 && b !== 13) arms[v] += w; else if (b > 27) skirt += w } s.n++; if (skirt > 0.3) s.skirt++; if (arms[v] > 0.4) s.arms++; else { s.lo = Math.min(s.lo, y); s.hi = Math.max(s.hi, y) }
  }
  for (let v = 0; v < n; v++) { if (up[v] < 0) continue; const s = S.get(find(v))!; if (Y(v) < s.lo + 0.09) s.ends.push(X(v)) }
  for (let v = 0; v < n; v++) {
    if (up[v] < 0) continue; const o = (l.v0 + v) * 6, s = S.get(find(v))!, J = V[o + 4], W = V[o + 5], y = Y(v), long = hip - s.lo; let head = 0, loose = 0; for (let k = 0; k < 32; k += 8) if ((J >>> k & 255) === 5) head += (W >>> k & 255) / 255
    if (arms[v] > 0.4) { const e = (X(v) < 0 ? 7 : 14) * 3; loose = 0.04 + 0.14 * mid(0.08 * tall, 0.3 * tall, Math.hypot(X(v) - rest[e], y - rest[e + 1], Z(v) - rest[e + 2])) } // sleeves, more towards the hand
    else if (s.hi < chest && !s.skirt) loose = 0.04 + 0.16 * mid(knee * 1.15, s.lo, y) // legs of trousers
    else if (s.hi > chest * 1.03 && !s.arms && long > 0.12 * tall) { // laid over the shoulder, free at its ends on the back: dupatta, pallu
      let near = 9; for (const e of s.ends) near = Math.min(near, Math.abs(e - X(v))); const down = clamp((s.hi - y) / (s.hi - s.lo)); loose = Math.max(0.08 * down, mid(0.12 * tall, 0.03 * tall, near) * mid(-0.02, 0.05, Z(v)) * down ** 1.3)
    } else if (long > 0.12 * tall) loose = 0.68 * clamp(long / (0.6 * tall)) ** 0.7 * clamp((hip * 1.03 - y) / (hip * 1.03 - s.lo)) ** 1.35 // skirts, sarees, lungis, kurtas, gowns
    else if (s.hi > chest) loose = s.lo < hip + 0.035 * tall ? 0.26 * clamp((chest - y) / (chest - s.lo)) ** 2 /* shirts worn outside, vests */ : 0.08 * mid(chest, (chest + hip) / 2, y) * mid(s.lo, s.lo + 0.08, y) // tucked in: it only fills a little
    V[o + 3] = (V[o + 3] & 0xffffff | Math.round(255 * clamp(loose * (1 - head))) << 24) >>> 0
  }
}

/** Lids and jaw; returns the vertices of the curtain behind the lips. The skin of the head has real openings for eyes and mouth: edges that belong to one triangle only. */
function holes(p: PackData, m: MeshInfo, l: Lod): number[] | null {
  const V = p.verts, at = (v: number, k: number) => (k === 1 ? V[(l.v0 + v) * 6] >>> 16 : V[(l.v0 + v) * 6 + (k >> 1)] & 65535) / 65535 * m.bsize[k] + m.bmin[k], skin = (v: number) => (V[(l.v0 + v) * 6 + 1] >>> 16 & 255) === 0 && (V[(l.v0 + v) * 6 + 4] & 255) === 5
  for (let v = 0; v < l.nv; v++) V[(l.v0 + v) * 6] = (V[(l.v0 + v) * 6] & ~0x70007) >>> 0
  let ny = 0, nz = 9; for (let v = 0; v < l.nv; v++) if (skin(v) && Math.abs(at(v, 0)) < 0.012 && at(v, 2) < nz) { nz = at(v, 2); ny = at(v, 1) } if (nz > 8) return null
  const front = (v: number) => skin(v) && at(v, 2) < nz + 0.06 && Math.abs(at(v, 0)) < 0.05 && Math.abs(at(v, 1) - ny) < 0.07, edge = new Map<number, number>()
  for (let t = 0; t < l.ni; t += 3) { const q = [0, 1, 2].map(k => p.index[l.i0 + t + k]); if (!q.some(front) || !q.every(skin)) continue; for (let k = 0; k < 3; k++) { const a = q[k], b = q[(k + 1) % 3], e = Math.min(a, b) * 65536 + Math.max(a, b); edge.set(e, (edge.get(e) ?? 0) + 1) } }
  const rim = new Set<number>(); for (const [e, c] of edge) if (c === 1) { const a = Math.floor(e / 65536), b = e % 65536; if (front(a) && front(b)) { rim.add(a); rim.add(b) } }
  // eyes
  for (const s of [-1, 1]) {
    let lo = 9, hi = -9, x0 = 9, x1 = -9, z0 = 9; for (const v of rim) { const x = at(v, 0) * s, y = at(v, 1) - ny; if (x < 0.012 || y < 0.012) continue; lo = Math.min(lo, y); hi = Math.max(hi, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, at(v, 2)) } if (!(hi - lo > 0.003 && hi - lo < 0.02)) continue
    for (let v = 0; v < l.nv; v++) { const o = (l.v0 + v) * 6; if ((V[o + 1] >>> 16 & 255) !== 7 || (V[o + 4] & 255) !== 5) continue; const x = at(v, 0) * s, y = at(v, 1) - ny; if (Math.hypot(x - (x0 + x1) / 2, y - (lo + hi) / 2) > 0.016 || at(v, 2) < z0 - 0.002) continue; V[o + 3] = (V[o + 3] & 0xffffff | Math.round(1 + 254 * clamp(((y - lo) / (hi - lo) - LOW) / SPAN)) << 24) >>> 0 }
  }
  // mouth: the line between the lips, and what is below it
  const lips = [...rim].filter(v => { const y = at(v, 1) - ny; return y < -0.015 && y > -0.046 && Math.abs(at(v, 0)) < 0.03 }); if (lips.length < 6) return null
  let line = 0, zl = 9, zc = 0, nc = 0; for (const v of lips) { line += at(v, 1) / lips.length; zl = Math.min(zl, at(v, 2)); if (Math.abs(at(v, 0)) < 0.012) { zc += at(v, 2); nc++ } } zc = nc ? zc / nc : zl
  // Upper and lower lip touch, and in places the lower one reaches above the line. They only hang together at the corners, so the shorter way over the skin tells which lip a point belongs to.
  const near = Array.from({ length: l.nv }, (_, v) => v).filter(v => front(v) && Math.abs(at(v, 1) - line) < 0.022 && Math.abs(at(v, 0)) < 0.036), way = new Map<number, [number, number]>(), walk: [number, number, number][] = [], nor = (v: number, k: number) => ((V[(l.v0 + v) * 6 + 3] >>> k * 8 & 255) << 24 >> 24) / 127
  for (const v of near) { const d = line - at(v, 1); way.set(v, [d < -0.007 ? 0 : 9, d > 0.007 ? 0 : 9]) }
  for (const e of edge.keys()) { const a = Math.floor(e / 65536), b = e % 65536; if (way.has(a) && way.has(b)) walk.push([a, b, Math.hypot(at(a, 0) - at(b, 0), at(a, 1) - at(b, 1), at(a, 2) - at(b, 2))]) }
  near.forEach((a, i) => { for (let k = i + 1; k < near.length; k++) { const b = near[k]; if (Math.hypot(at(a, 0) - at(b, 0), at(a, 1) - at(b, 1), at(a, 2) - at(b, 2)) < 0.0002 && nor(a, 0) * nor(b, 0) + nor(a, 1) * nor(b, 1) + nor(a, 2) * nor(b, 2) > 0.8) walk.push([a, b, 0]) } })
  for (let more = true, r = 0; more && r < 40; r++) { more = false; for (const [a, b, d] of walk) { const p = way.get(a)!, q = way.get(b)!; for (const k of [0, 1]) if (p[k] > q[k] + d + 1e-7) { p[k] = q[k] + d; more = true } else if (q[k] > p[k] + d + 1e-7) { q[k] = p[k] + d; more = true } } }
  for (let v = 0; v < l.nv; v++) {
    if (!skin(v)) continue; const x = Math.abs(at(v, 0)), below = line - at(v, 1), w0 = way.get(v), under = w0 && Math.abs(below) <= 0.007 ? w0[1] < w0[0] : below > 0; if (!under || below > 0.08) continue
    const w = clamp((zl + 0.08 - at(v, 2)) / 0.08) * between(mid(0.024, 0.012, x), 1, mid(0.004, 0.018, below)) * (1 - mid(0.045, 0.078, below)); jaw((l.v0 + v) * 6, w)
  }
  function jaw(o: number, w: number) { const q = Math.round(63 * w); V[o] = (V[o] | q & 7 | (q >> 3) << 16) >>> 0 }
  const u = (v: number, k: number) => Math.round(clamp((v - m.bmin[k]) / m.bsize[k]) * 8191) << 3, out: number[] = []
  GUM.y.forEach((y, r) => { for (const x of GUM.x) { const q = r === 3 ? 63 : 0, f = Math.round(1 + 254 * clamp(0.5 + (GUM.y[Math.min(r, 2)] - GUM.edge(x)) / 0.02)); out.push((u(x, 0) | q & 7 | (u(line + y, 1) | q >> 3) << 16) >>> 0, (u(zc + 0.005 + 30 * x * x, 2) | 23 << 16 | 70 << 24) >>> 0, 0, (0x810000 | f << 24) >>> 0, 5, 255) } })
  return out
}
const between = (a: number, b: number, t: number) => a + (b - a) * t

// ---- each frame: who blinks, who talks -----------------------------------------------------------------------------------------------
/** What the mouth does. */ export const MOUTH = { SHUT: 0, TALK: 1, LAUGH: 2, SHOUT: 3 } as const
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15 | 0, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h ^= h >>> 13; return (h >>> 0) / 4294967296 }
/** Blinks a minute: women 19, men 11 (Sforza and others 2008, pubmed 18565090). guess: half as many again while talking. */ export const BLINKS = { f: 19, m: 11, talk: 1.5 }
const DOWN = 0.076, STAY = 0.03, OPEN = 0.2 // seconds. Closing 76 ms (Kwon and others 2013, PMC4043155), all of it about a third of a second; how the rest is shared: guess
/** How far the lids of person `seed` are shut at time t, 0 open .. 1 shut. */
export function lids(t: number, seed: number, rate: number) {
  const T = 60 / rate, at = t / T + (seed % 1009) / 1009, k = Math.floor(at), u = (at - k) * T - hash(seed, k) * (T - 0.75), one = (s: number) => s < 0 ? 0 : s < DOWN ? mid(0, DOWN, s) : s < DOWN + STAY ? 1 : 1 - mid(0, OPEN, s - DOWN - STAY)
  return Math.max(one(u), hash(k, seed) < 0.12 ? one(u - 0.36) : 0) // guess: one in eight is a double blink
}
/** How far the mouth of person `seed` is open at time t, 0..1. Syllables come 2 to 7 times a second (Chandrasekaran and others 2009, PMC2700967), in phrases with a breath between them. */
export function mouth(t: number, seed: number, what: number) {
  if (!what) return 0; const s = (seed % 997) / 997
  if (what === MOUTH.LAUGH) { const T = 2.7, k = Math.floor(t / T + s), u = (t / T + s - k) * T, bout = mid(0, 0.15, u) * (1 - mid(1.5, 2.2, u)); return bout * (0.45 + 0.3 * Math.sin(t * 2 * Math.PI * 4.6 + s * 6)) }
  const T = 2.3 + s, k = Math.floor(t / T + s), u = (t / T + s - k) * T, end = T * (0.68 + 0.24 * hash(seed, k)), on = mid(0, 0.1, u) * (1 - mid(end - 0.12, end, u)); if (on <= 0) return 0
  const f = 4 + 1.2 * hash(k, seed), q = u * f, i = Math.floor(q), a = (j: number) => 0.22 + 0.78 * hash(seed + j * 131, k) ** 1.4, w = Math.sin(Math.PI * (q - i)); return clamp(on * (a(i) * w * w * 0.92 + 0.06) * (what === MOUTH.SHOUT ? 1.5 : 0.85))
}
/** Lids and mouth as one number for the shader. */
export const face = (lid: number, open: number) => Math.round(clamp(lid) * 63) + 64 * Math.round(clamp(open) * 63)

/** How far the chest is turned (radians, 1.2 at most) and where the eyes look (-1 .. 1), as a whole number that travels in front of the point of the person's seed; 0: neither, as for riders and animals. */
export const turned = (chest: number, eyes: number) => Math.abs(chest) < 0.003 && Math.abs(eyes) < 0.04 ? 0 : 16 * Math.round(256 + Math.max(-1, Math.min(1, chest / 1.2)) * 250) + Math.round(8 + Math.max(-1, Math.min(1, eyes)) * 7)

/** How far the trunk leans forward (radians, a quarter at most, less than 0: back), as a whole number in front of the point of how badly somebody is hurt (0..1). 0: upright, as for riders and animals. */
export const leant = (hurt: number, lean: number) => (Math.abs(lean) < 0.002 ? 0 : 512 + Math.round(Math.max(-0.25, Math.min(0.25, lean)) * 2000)) + Math.min(0.999, hurt)

// ---- in the shader --------------------------------------------------------------------------------------------------------------------
/** Metres a free end is blown aside at most, and how far ripples stand off. guess */ const SWING = 0.3, RIPPLE = 0.05
/**
 * Moves cloth in the wind. p, n: place and normal in the frame of the person, already posed, in metres; loose 0..1; foot: the person's place in the world; heading in radians.
 * Behind the body the cloth blows out, in front it is pressed on and hardly moves, so it never goes into the legs. It rises as it swings. The gusts are those of the leaves (veg/material.ts).
 */
export const stir = (env: N, p: N, n: N, loose: N, foot: N, heading: N) => If(loose.greaterThan(0.004), () => {
  const t: N = env.time, wind: N = env.wind.mul(env.rain.mul(0.9).add(1)), gust: N = (sin(dot(foot.xz, vec2(0.916, 0.401)).mul(-0.07).add(t.mul(0.9))) as N).mul(0.35).add((sin(dot(foot.xz, vec2(0.031, -0.043)).add(t.mul(0.37))) as N).mul(0.25)).add(0.75)
  // cloth weighs about 150 g a square metre, so 2.5 m/s lift a free end half way
  const W: N = (length(wind) as N).mul(gust).toVar(), k: N = W.mul(W).div(W.mul(W).add(6)).toVar(), d2: N = wind.div(max(length(wind), 0.001)), c: N = cos(heading), s: N = sin(heading), d: N = vec3(d2.x.mul(c).add(d2.y.mul(s)), 0, d2.y.mul(c).sub(d2.x.mul(s))).toVar()
  // the two sides of a pleat face opposite ways, so not the normal but the way out from the middle of the body counts: what lies on top stays on top
  const out: N = vec3(p.x, 0, p.z).div(max(length(p.xz), 0.08)).toVar(), lee: N = smoothstep(-0.35, 0.55, dot(out, d)), slow: N = (sin(t.mul(2.3).add(foot.x.mul(1.7)).add(foot.z.mul(2.9)).sub(p.y.mul(3.1))) as N).mul(0.22).add(0.78), far: N = loose.mul(k).mul(SWING).mul(mix(0.06, 1, lee)).mul(slow).toVar()
  const a: N = vec3(13, 17, 9), b: N = vec3(-21, 29, 24), u: N = dot(p, a).add(t.mul(6.1)).add(foot.x).toVar(), v: N = dot(p, b).add(t.mul(9.7)).add(foot.z).toVar(), high: N = loose.mul(k.sqrt()).mul(RIPPLE).mul(mix(0.35, 1, lee)).toVar()
  const wave: N = (sin(u) as N).mul(0.3).add((sin(v) as N).mul(0.2)).add(0.5), slope: N = a.mul(cos(u)).mul(0.3).add(b.mul(cos(v)).mul(0.2)).mul(high).toVar()
  p.addAssign(d.mul(far).add(out.mul(wave.mul(high)))); p.y.addAssign(far.mul(far).mul(0.8)); n.assign(normalize(n.sub(slope.sub(n.mul(dot(n, slope))))))
})
/** Lets the lower lip and the chin down, in the pose at rest. `word`: the first number of the vertex; `row19`: what `face()` made; body: 0 for bags and other pieces. */
export const speak = (p: N, word: N, uintOf: (v: number) => N, row19: N, body: N) => { const open: N = row19.div(64).floor().div(63), w: N = float(word.bitAnd(uintOf(7)).add(word.shiftRight(uintOf(16)).bitAnd(uintOf(7)).mul(uintOf(8)))).div(63); p.addAssign(vec3(0, -0.0115, 0.0028).mul(w.mul(open).mul(body))) }
/** The two numbers of `turned()`. */
export const chestOf = (v: N): N => { const c: N = floor(floor(v).div(16)); return select(c.greaterThan(0.5), c.sub(256).div(250).mul(1.2), float(0)) }, eyesOf = (v: N): N => { const c: N = floor(v), e: N = c.sub(floor(c.div(16)).mul(16)); return select(c.greaterThan(0.5), e.sub(8).div(7), float(0)) }
/** The share of `leant()` behind the point. */ export const hurtOf = (v: N): N => v.sub(floor(v))
/** Leans the trunk about the hips, `v`: `leant()`. The head comes along, but turns back by most of the angle: people keep their eyes level. trunk, head: how much of the point belongs to them; arm: height of
 * the shoulder at rest, from which the heights of hips and neck follow (0.68 and 1.16 of it on both skeletons); z: how far back the neck is. In metres, before size counts. */
export const leaned = (p: N, n: N, v: N, trunk: N, head: N, arm: N, z: N) => If(v.greaterThan(1).and(trunk.greaterThan(0.01)), () => {
  const all: N = floor(v).sub(512).div(2000).toVar(), a: N = all.mul(trunk).toVar(), c: N = cos(a), s: N = sin(a), hip: N = arm.mul(0.68), y: N = p.y.sub(hip).toVar(), q: N = p.z.sub(z).toVar(), b: N = all.mul(head).mul(-0.7).toVar(), cb: N = cos(b), sb: N = sin(b), up: N = arm.mul(0.48).toVar()
  // first the head about the neck, then all of it about the hips
  const h: N = y.sub(up).toVar(), y2: N = up.add(h.mul(cb)).add(q.mul(sb)).toVar(), z2: N = q.mul(cb).sub(h.mul(sb)).toVar(); p.assign(vec3(p.x, hip.add(y2.mul(c)).add(z2.mul(s)), z.add(z2.mul(c)).sub(y2.mul(s)))); const t: N = a.add(b), ct: N = cos(t), st: N = sin(t); n.assign(vec3(n.x, n.y.mul(ct).add(n.z.mul(st)), n.z.mul(ct).sub(n.y.mul(st))))
})
/** Where the eyes look, in the pose at rest: the iris slides over the front of the eyeball, its rim stays behind the lids. All bodies have their eyes 28 to 30 mm from the middle, and 10 mm of each side of an
 * eyeball are there. `to`: -1 left .. 1 right, as far as eyes go without effort (4.4 mm, 17 degrees); `byte`: height between the lids, as in `look`. */
export const glance = (p: N, to: N, byte: N, eye: N) => { const x: N = abs(p.x).sub(0.0288).div(0.0115), y: N = byte.sub(1).mul(SPAN / 254).add(LOW).sub(0.5).mul(0.9), w: N = float(1).sub(x.mul(x)).sub(y.mul(y)).max(0); p.x.addAssign(to.mul(w).mul(0.0044).mul(select(eye.and(byte.greaterThan(0.5)), float(1), float(0)))) }
/** How far the lids are shut, 0..1. */ const shutOf = (row19: N): N => row19.sub(row19.div(64).floor().mul(64)).div(63)
/** The eyeball lies in the baked shade of its socket; a lid drawn on it lies outside. */ export const shade = (ao: N, row19: N, eye: N): N => select(eye, max(ao, shutOf(row19).mul(0.65)), ao)
/** One number for each point: on an eyeball how far it lies above the edge of the lid (over 0 = covered), behind the lips 2 (dark) to 3 (teeth, seen once the lips part), on the rest of the head how far the mouth is open.
 * `byte`: 0..255; `eye`: true on zone 7; `gum`: true on the curtain behind the lips (zone 23); `head`: share of the head bone. */
export const look = (row19: N, byte: N, eye: N, gum: N, head: N): N => {
  const open: N = row19.div(64).floor().div(63), lid: N = shutOf(row19), over: N = byte.sub(1).mul(SPAN / 254).add(LOW).sub(1.12).add(lid.mul(1.3))
  return select(eye, select(byte.lessThan(0.5), float(-1), max(over, select(lid.greaterThan(0.9), float(0.12), float(-9)))) /* shut: lashes down to the lower lid, no white */, select(gum, byte.div(255).mul(open.mul(5).min(1)).add(2), open.mul(head)))
}
/** Paints the lid over the eye, teeth and the dark inside of the mouth. `alb`: colour so far; `lid`: colour of the skin, linear; `eye`: on zone 7; `front`: 1 outside, -1 inside. guess: colours */
export const paint = (alb: N, f: N, lid: N, eye: N, front: N): N => Fn(() => {
  // no select() here: three writes out everything a branch reads once more in each branch
  const is = (b: N): N => select(b, float(1), float(0)), a: N = alb.toVar(), e: N = is(eye).toVar(), gum: N = is(f.greaterThan(1.5)), shut: N = smoothstep(0, 0.1, f).toVar(), lash: N = shut.mul(float(1).sub(smoothstep(0.24, 0.44, f)))
  const skin: N = mix(lid.mul(0.52) /* the skin picture has 0.50 around the eyes of men, 0.31 with kajal, 0.55 on the cheeks */, vec3(0.012, 0.009, 0.008), lash.mul(0.9)), inside: N = mix(vec3(0.02, 0.005, 0.004), vec3(0.5, 0.45, 0.36), smoothstep(2.475, 2.525, f))
  return mix(mix(a, inside, max(gum, is(front.lessThan(0)).mul(smoothstep(0.01, 0.05, f)))), mix(a, skin, shut), e)
})()
