import type { Landmark } from '../index.ts'
import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { rock } from '../khajaguda-rocks/rock.ts'
import { DAM, FENCE, HALF, ROCKS, type Rock } from './shore.ts'
/**
 * What stands at Ameenpur's two lakes: the stone face of the old dam (its bare crest is ground: pipeline/ameenpur/local.py), the rocks on the two low hills beside it, the fence along the road at Bandam Kommu Lake, and the wall that closes the road from HMT Swarnapuri to Ameenpur Lake.
 * The dam itself, the beds and the water belong to the ground (pipeline/ameenpur/facts.py). Sources and guesses: docs/research/landmarks/ameenpur-lake.json.
 */
type P = readonly [number, number]
/** Points along a line every `step` metres, with the normal to the right of travel. */
function along(line: readonly P[], step: number) {
  const o: { p: P; n: P; s: number }[] = []; let s = 0
  line.forEach((a, i) => { const b = line[i + 1]; if (!b) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / step)), n: P = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; for (let j = 0; j < k + (i === line.length - 2 ? 1 : 0); j++) o.push({ p: [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k], n, s: s + L * j / k }); s += L })
  return o.map((q, i) => { const a = o[Math.max(0, i - 1)].n, b = o[Math.min(o.length - 1, i + 1)].n, x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z); return { ...q, n: [x / l, z / l] as P } })
}
/** The lake lies to the left of the line, so its side has negative offsets. The first metres at the north end run down to the road. */
const FACE = [-HALF - 0.3, -4.2, -6.4, -8.6, -11], UP = [0.05, 0.16, 0.16, 0.14, 0.02], DAM_AT: P = [-6010, -9285]
function dam(m: Mesher, ctx: Ctx, y: number, step: number) {
  const rows = along(DAM, step).filter(r => r.s > 34 && r.s < 540), at = (r: typeof rows[0], d: number, up: number): V3 => { const x = r.p[0] + r.n[0] * d, z = r.p[1] + r.n[1] * d; return [x - DAM_AT[0], ctx.ground.base(x, z) - y + up, z - DAM_AT[1]] }
  for (let i = 0; i + 1 < rows.length; i++) {
    const a = rows[i], b = rows[i + 1]
    for (let j = 0; j + 1 < FACE.length; j++) { m.look({ tex: TEX.stone_rubble, col: j === 3 ? 0x6f6a5c : j ? 0x8d8475 : 0xa09684, rough: 0.95, age: 0.7 }); m.quad(at(a, FACE[j + 1], UP[j + 1]), at(a, FACE[j], UP[j]), at(b, FACE[j], UP[j]), at(b, FACE[j + 1], UP[j + 1]), -FACE[j + 1], a.s, -FACE[j], b.s) }
  }
}
const ROCKS_AT: P = [-5690, -8960], lay = (list: readonly Rock[], n: number, k: number) => (m: Mesher, ctx: Ctx, y: number) => { for (const [x, z, a, b, c, s] of list) rock(m, x - ROCKS_AT[0], ctx.ground.base(x, z) - y + b * 0.42, z - ROCKS_AT[1], [a, b, c], s, n, k) }
const by = (a: number, b: number) => ROCKS.filter(r => r[2] >= a && r[2] < b), split = (list: readonly Rock[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n))
const PIECES = [...split(by(1.8, 9), 6).map(l => lay(l, 14, 7)), ...split(by(1, 1.8), 10).map(l => lay(l, 11, 6)), ...split(by(0, 1), 20).map(l => lay(l, 8, 4))]
const FENCE_AT: P = [-6841, -8312], TALL = 1.95
/** Chain-link between angle posts whose tops lean towards the road and carry three barbed wires. */
function fence(m: Mesher, ctx: Ctx, y: number, near: boolean) {
  const rows = along(FENCE, 3), at = (r: typeof rows[0], h: number, out = 0): V3 => { const x = r.p[0] + r.n[0] * out, z = r.p[1] + r.n[1] * out; return [x - FENCE_AT[0], ctx.ground.base(r.p[0], r.p[1]) - y + h, z - FENCE_AT[1]] }
  const side = -1; m.look({ tex: PATTERN.chain, pitch: 0.075, fill: 0.14, col: 0x77797a, rough: 0.6 }, BUCKET.CUT)
  for (let i = 0; i + 1 < rows.length; i++) { const a = rows[i], b = rows[i + 1]; m.quad(at(a, 0.05), at(b, 0.05), at(b, TALL), at(a, TALL), a.s, 0, b.s, TALL) }
  if (!near) return
  m.look({ col: 0x3a3533, rough: 0.7, metal: 0.3 }); for (const r of rows) { m.bar(at(r, -0.4), at(r, TALL + 0.05), 0.035, 0.035, 4); m.bar(at(r, TALL + 0.05), at(r, TALL + 0.42, side * 0.3), 0.03, 0.025, 4) }
}
function wires(m: Mesher, ctx: Ctx, y: number) {
  const rows = along(FENCE, 3); m.look({ col: 0x6a6a68, rough: 0.6, metal: 0.4 }); for (const t of [0.15, 0.55, 0.95]) for (let i = 0; i + 1 < rows.length; i++) { const f = (r: typeof rows[0]): V3 => [r.p[0] - r.n[0] * 0.3 * t - FENCE_AT[0], ctx.ground.base(r.p[0], r.p[1]) - y + TALL + 0.05 + 0.37 * t, r.p[1] - r.n[1] * 0.3 * t - FENCE_AT[1]]; m.bar(f(rows[i]), f(rows[i + 1]), 0.008, 0.008, 3) }
}
const bund: Landmark = { id: 'ameenpur-dam', name: 'Dam of Ameenpur Lake', at: [DAM_AT[0], DAM_AT[1]], r: 290, reach: 330, far: (m, ctx, y) => dam(m, ctx, y, 12), near: (m, ctx, y) => dam(m, ctx, y, 3) }
const rocks: Landmark = {
  id: 'ameenpur-rocks', name: 'Rocks at Ameenpur Lake', at: [ROCKS_AT[0], ROCKS_AT[1]], r: 175, reach: 330, far: lay(by(1.9, 9), 6, 4), near: PIECES[0], parts: PIECES.slice(1),
  solids(s, ctx) { for (const [x, z, a, b, c] of ROCKS) if (a > 0.6) { const y = ctx.ground.base(x, z); s.addCircle(x, z, 0.86 * (a + c) / 2, y - 1, y + 1.3 * b) } },
}
const mesh: Landmark = {
  id: 'bandam-kommu-fence', name: 'Fence at Bandam Kommu Lake', at: [FENCE_AT[0], FENCE_AT[1]], r: 155, reach: 260, closeReach: 60, far: (m, ctx, y) => fence(m, ctx, y, false), near: (m, ctx, y) => fence(m, ctx, y, true), close: wires,
  solids(s, ctx) { FENCE.forEach((a, i) => { const b = FENCE[i + 1]; if (b) { const y = ctx.ground.base(a[0], a[1]); s.addWall(a[0], a[1], b[0], b[1], y - 1, y + 2.2) } }) },
}
/** "New concrete wall has come up after HMT Nagar, blocking access to the road to Ameenpur lake" (OpenStreetMap, changeset 116893597, after a visit, 2 February 2022). guess: where exactly, how high, its posts. */
const WALL: readonly P[] = [[-5163, -8714], [-5141, -8690]], WALL_AT: P = [-5152, -8702], HIGH = 2.1
function barrier(m: Mesher, ctx: Ctx, y: number, step: number) {
  const rows = along(WALL, step), turn = -Math.atan2(WALL[1][1] - WALL[0][1], WALL[1][0] - WALL[0][0]) * 180 / Math.PI
  rows.forEach((r, i) => {
    const g = ctx.ground.base(r.p[0], r.p[1]) - y, b = rows[i + 1]; m.push().move(r.p[0] - WALL_AT[0], g, r.p[1] - WALL_AT[1]).turn(turn); m.look({ tex: TEX.concrete, col: 0x8f8b83, rough: 0.9, age: 0.6 }); m.box(0, -0.8, 0, 0.24, HIGH + 0.9, 0.24, 'b')
    if (b) { const L = b.s - r.s; m.look({ tex: TEX.concrete, col: 0xa29d92, rough: 0.92, age: 0.7 }); m.box(L / 2, -0.8, 0, L, HIGH + 0.8, 0.13, 'b') } m.pop()
  })
}
const wall: Landmark = {
  id: 'hmt-nagar-wall', name: 'Wall at the end of HMT Swarnapuri', at: [WALL_AT[0], WALL_AT[1]], r: 18, reach: 260, far: (m, ctx, y) => barrier(m, ctx, y, 11), near: (m, ctx, y) => barrier(m, ctx, y, 3),
  solids(s, ctx) { const [a, b] = WALL, y = ctx.ground.base(...WALL_AT); s.addWall(a[0], a[1], b[0], b[1], y - 2, y + HIGH + 0.5) },
}
export const each: Landmark[] = [bund, rocks, mesh, wall]
