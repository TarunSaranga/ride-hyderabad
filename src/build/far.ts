// A building as it is drawn far away: its outline as upright walls and a flat roof, in the same place and height as near by and with the same storeys, windows and colours from the same shader.
// Left out is what cannot be made out from 400 m on: shops, stilts, plinths, sloping roofs, and what a wall looks at, so walls between neighbours have windows here. No neighbours, roads or terrain are asked,
// which makes it cheap: about a quarter of the triangles of a whole block, and a small part of the work.
import { cellHash, clean, FRONT, OPEN, PAT, storeys, styleIndex, type Plan, type Wall } from './plan.ts'
import { lookOf } from './looks.ts'
import { LV, MODE, type Skin } from './skin.ts'
import { styleOf, type BuildingRec } from './styles.ts'
import { paint, roofKind } from './city.ts'
export function farBuilding(k: Skin, rec: BuildingRec) {
  const { p } = clean(rec.p); if (p.length < 3) return
  const own = lookOf(rec), st = own?.st ?? styleOf(rec.style), si = own?.si ?? styleIndex(st.id), seed = rec.seed & 0xffff, { h1, room, yb, lv, gh, fh, body, par } = storeys(rec, st, 0.32), pal = Math.min(7, Math.max(0, rec.col | 0) % st.palettes.length), top = yb + body + par, foot = rec.y - 0.8 - yb
  k.cell(LV.FAR, 0); const n = p.length
  if (st.pattern === 'open') { // a canopy: only its roof
    const c = st.palettes[pal], th = Math.min(0.9, (top - yb) * 0.18); paint(k, c.trim, 0.4, 0.2, 0.25); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; k.quad([a[0], top - th, a[1]], [b[0], top - th, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], MODE.PAINT) }
    paint(k, c.wall, 0.5, 0.1, 0); k.cap(p, top, MODE.PAINT); return
  }
  const pl = { rec, st, si, pal, scheme: room ? 7 : h1 & 7, age: h1 >>> 3 & 3, lv, gh, fh, seed } as Plan; let long = 0, L0 = 0; const len = p.map((a, i) => { const b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > L0) { L0 = L; long = i } return L })
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], L = len[i], dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nb = Math.max(1, Math.min(250, Math.round(L / st.bay))), front = i === long, blank = L < 1.6 || room
    const w = { ax: a[0], az: a[1], bx: b[0], bz: b[1], L, dx, dz, nx: -dz, nz: dx, kind: front ? FRONT : OPEN, nb, bw: Math.min(7.9, L / nb), seed: cellHash(seed, i, 77) & 0xffff } as Wall, pat = st.id === 'office_small' && !front ? PAT.punched : PAT[st.pattern]
    k.wall(pl, w).panel(w, yb, 0, L, foot, top - yb, blank ? MODE.HOLES + pat : pat)
  }
  k.attr(si | 32, pal, seed & 255, seed >> 8, roofKind(pl), 32, 96, 96).cap(p, st.parapet ? yb + body : top, MODE.ROOF)
}
