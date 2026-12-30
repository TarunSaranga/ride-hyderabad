#!/usr/bin/env node
// Marks what turns with the bars on the two-wheelers that come from files: node tools/assets-vehicles-steer.mjs
// The motorcycle and the scooter built from numbers bring the marks from their maker (assets-vehicles-moto.mjs). The classic single and the bicycle get them here, in the
// finished file, piece by piece: a piece belongs to the front if nearly all of it lies ahead of the line the bars turn about, round the front wheel, or up at the bars.
// Run it again after baking one of the two. It changes the part number of the points and nothing else, and writes `steer` into vehicles.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { BARS, io } from './assets-vehicles-lib.mjs'
const DIR = new URL('../public/assets/vehicles/', import.meta.url).pathname
/** y z rake: the line. bars: from this height up, and not further back than that, everything is front. melted: levels whose pieces have grown together; there each point goes by itself. */
const FILES = { bike_classic: { y: .9, z: -.365, rake: .48, bars: [1.0, -.19], melted: [] }, bicycle: { y: .78, z: -.37, rake: .36, bars: [.86, -.13], melted: [1] } }
const man = JSON.parse(readFileSync(DIR + 'vehicles.json', 'utf8'))
for (const [id, S] of Object.entries(FILES)) {
  const e = man.vehicles.find(v => v.id === id), W = e.wheels.find(w => w.steer), doc = await io.read(DIR + e.file); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
  const front = (x, y, z) => z < S.z + (y - S.y) * Math.tan(S.rake) + .06 || Math.abs(x) < .12 && Math.hypot(y - W.y, z - W.z) < W.r + .07 || y > S.bars[0] && z < S.bars[1]
  for (const [l, name] of ['lod0', 'lod1', 'lod2'].entries()) {
    const node = doc.getRoot().listNodes().find(n => n.getName() === name + '_mesh'), t = node.getTranslation(), s = node.getScale()[0], V = [], up = [], at = new Map(), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
    for (const pr of node.getMesh().listPrimitives()) {
      const P = pr.getAttribute('POSITION').getArray(), T = pr.getAttribute('_PART').getArray(), I = pr.getIndices().getArray(), v0 = V.length
      for (let i = 0; i < P.length / 3; i++) { const p = [0, 1, 2].map(c => P[i * 3 + c] / 32767 * s + t[c]), k = p.map(q => Math.round(q * 2000)).join() + (T[i * 4] && T[i * 4] !== BARS ? 'w' : ''), n = v0 + i; if (T[i * 4] === BARS) T[i * 4] = 0; V.push({ p, T, i: i * 4 }); up.push(n); const o = at.get(k); if (o === undefined) at.set(k, n); else up[find(n)] = find(o) }
      for (let k = 0; k < I.length; k += 3) { up[find(v0 + I[k])] = find(v0 + I[k + 1]); up[find(v0 + I[k + 1])] = find(v0 + I[k + 2]) }
    }
    const by = new Map(); V.forEach((v, n) => { if (v.T[v.i]) return; const r = find(n), q = by.get(r) ?? { all: 0, in: 0, back: -9 }; q.all++; if (front(...v.p)) q.in++; q.back = Math.max(q.back, v.p[2]); by.set(r, q) })
    let n = 0, all = 0; V.forEach((v, k) => { if (v.T[v.i]) return; all++; const q = by.get(find(k)); if (S.melted.includes(l) && q.back > 0 ? front(...v.p) : q.in / q.all > .7 && q.back < -.1) { v.T[v.i] = BARS; n++ } })
    console.log(id, name, n, 'of', all, 'points turn with the bars'); for (const pr of node.getMesh().listPrimitives()) pr.getAttribute('_PART').setArray(pr.getAttribute('_PART').getArray())
  }
  const { y, z, rake } = S; await io.write(DIR + e.file, doc); e.bytes = readFileSync(DIR + e.file).length; e.steer = { y, z, rake }
}
writeFileSync(DIR + 'vehicles.json', JSON.stringify(man))
