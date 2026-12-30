// The overhead line along the metro viaducts in pieces of about 250 m, and the end of the Red Line west of Miyapur station.
// Stations have their own wires (src/landmarks/metro-stations/roof.ts); these begin where those stop. Facts: docs/research/landmarks/metro-line.json.
import { Group } from 'three/webgpu'
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { LEAD, MAIN } from '../../areas/miyapur/depot-lead.ts'
import { close, near, place } from './mast.ts'
import { end } from './end.ts'
import { BLUE, HEAD, nets, PARAPET } from './way.ts'
import { sharpen, wires } from './wires.ts'

/** Pieces of the lines: metres from and to, the place in the middle, radius. From the decks; a deck that moves by some metres still finds its masts. */
const CUTS: [line: string, id: string, rows: [number, number, number, number, number][]][] = [
  [BLUE, 'blue', [[0, 41, -616, -377, 33], [180, 451.5, -622, -672, 148], [451.5, 723.1, -577, -938, 148], [723.1, 994.6, -428, -1164, 148], [994.6, 1266.1, -327, -1409, 145], [1266.1, 1537.6, -98, -1377, 148], [1675.8, 1904.3, 128, -1062, 127], [1904.3, 2132.9, 259, -876, 127], [2132.9, 2361.4, 406, -701, 127], [2500.7, 2743.4, 588, -381, 133], [2743.4, 2986, 827, -354, 134], [2986, 3228.6, 1066, -312, 134], [3228.6, 3471.3, 1295, -233, 134], [3471.3, 3713.9, 1494, -98, 133], [3713.9, 3956.5, 1729, -79, 132], [4094.4, 4357.4, 1948, 240, 145], [4357.4, 4620.4, 2165, 386, 145], [4620.4, 4883.4, 2401, 502, 145], [4883.4, 5146.4, 2562, 690, 142], [5285.3, 5537.2, 2879, 910, 138], [5537.2, 5789, 3112, 926, 138], [5972.9, 6242.3, 3440, 1213, 144], [6242.3, 6511.8, 3646, 1052, 149], [6511.8, 6781.2, 3830, 855, 149], [6781.2, 7050.6, 4068, 812, 148], [7189.3, 7423.8, 4441, 909, 129], [7423.8, 7658.2, 4554, 712, 131], [7658.2, 7892.7, 4640, 494, 131], [8031.5, 8282.4, 4833, 206, 126], [8282.4, 8533.2, 5054, 200, 135], [8533.2, 8784, 5293, 182, 134], [8784, 9034.8, 5536, 180, 138], [9034.8, 9285.6, 5780, 187, 133],
    [9424.8, 9609.7, 6092, 55, 101], [9609.7, 9794.7, 6267, 75, 105], [9794.7, 9979.7, 6425, 155, 101], [10124.9, 10366.9, 6668, 382, 124], [10366.9, 10608.9, 6890, 395, 134], [10608.9, 10850.9, 7128, 353, 134], [10850.9, 11092.9, 7348, 273, 128], [11092.9, 11334.9, 7565, 253, 132], [11334.9, 11576.9, 7753, 194, 129],
    [11720.8, 11990.7, 7917, -159, 148], [11990.7, 12260.6, 8014, -400, 141], [12260.6, 12530.5, 8186, -594, 147]]],
  [MAIN, 'red', [[0, 235.5, -1719, -6482, 130], [235.5, 471, -1484, -6482, 130], [471, 706.4, -1248, -6480, 130], [847.8, 1100.3, -866, -6500, 139], [1100.3, 1352.8, -622, -6561, 139], [1352.8, 1605.2, -395, -6671, 139], [1605.2, 1865, -165, -6774, 139],
    [1865, 2164, 113, -6782, 157], [2164, 2462.9, 410, -6742, 157], [2602, 2871, 824, -6668, 141], [2871, 3139.9, 1067, -6563, 142], [3139.9, 3408.9, 1310, -6456, 142], [3408.9, 3677.9, 1564, -6370, 142], [3677.9, 3946.9, 1810, -6262, 142], [4086.2, 4350.6, 2176, -6086, 142], [4350.6, 4615.1, 2413, -5969, 142], [4615.1, 4879.5, 2615, -5808, 141], [4879.5, 5144, 2777, -5600, 142], [5144, 5408.5, 2927, -5382, 142],
    [5548.9, 5809.8, 3175, -5069, 139], [5809.8, 6070.7, 3381, -4912, 140], [6070.7, 6331.7, 3583, -4751, 140], [6331.7, 6592.6, 3773, -4573, 140], [6592.6, 6853.5, 3978, -4412, 140], [6991.7, 7263.7, 4287, -4158, 145], [7263.7, 7535.7, 4450, -3943, 146],
    [7675.4, 7962, 4682, -3593, 153], [7962, 8248.5, 4821, -3344, 153], [8248.5, 8535.1, 4925, -3078, 153], [8675.1, 8906.9, 5074, -2709, 126], [8906.9, 9138.8, 5171, -2499, 126], [9138.8, 9370.7, 5279, -2294, 125], [9512.6, 9779.6, 5443, -1941, 146], [9779.6, 10046.5, 5554, -1698, 145], [10046.5, 10313.5, 5673, -1459, 145], [10313.5, 10580.4, 5790, -1219, 145],
    [10721.6, 11013.9, 5986, -846, 158], [11013.9, 11306.2, 6128, -591, 157], [11443.7, 11744.4, 6323, -205, 162], [11744.4, 12045.1, 6446, 69, 161], [12190.2, 12493.9, 6675, 449, 163], [12493.9, 12797.6, 6876, 674, 163],
    [12797.6, 13101.4, 7094, 883, 162], [13240.7, 13549.2, 7362, 1235, 165], [13549.2, 13857.6, 7518, 1501, 166]]],
  [LEAD, 'depot', [[0, 290.2, -1324, -6524, 158], [290.2, 590, -1038, -6545, 154]]],
]
/** A mast from 150 m on, one or two pixels wide: three triangles that run to a point. All of them together count against the limit of src/landmarks/plan.ts wherever one rides, so they have to be few. */
const spike = (m: Mesher) => { m.look({ col: 0x8b8f8d, rough: 0.6, metal: 0.2 }); const c = [0, 1, 2].map(i => [Math.cos(i * 2.0944) * 0.2, Math.sin(i * 2.0944) * 0.2]); for (let i = 0; i < 3; i++) { const a = c[i], b = c[(i + 1) % 3], x = a[0] + b[0], z = a[1] + b[1]; m.tri(m.v(b[0], PARAPET, b[1], x, 0, z, 0, 0), m.v(a[0], PARAPET, a[1], x, 0, z, 0.3, 0), m.v(0, HEAD + 0.6, 0, x, 0, z, 0.15, 6)) } }
const piece = (line: string, id: string, a: number, b: number, x: number, z: number, r: number): Landmark => {
  const at: [number, number] = [x, z], net = (c: Ctx) => nets(c)[line], masts = (c: Ctx) => net(c)?.masts.filter(q => q.s >= a && q.s < b) ?? []
  return {
    id: `metro-line-${id}-${Math.round(a)}`, name: 'Overhead line of the metro', at, r, reach: 150, closeReach: 5,
    far(m, c, y) { for (const q of masts(c)) { place(m, q, at, y); spike(m); m.pop() } },
    near(m, c, y) { for (const q of masts(c)) { place(m, q, at, y); near(m, q); m.pop() } },
    close(m, c, y) { for (const q of masts(c)) { place(m, q, at, y); close(m, q); m.pop() } },
    extra(c, y) { const g = new Group(), l = net(c)?.wires.filter(q => q.s >= a && q.s < b) ?? []; if (l.length) g.add(wires(c, l, at, y)); return g },
    update(_dt, c) { sharpen(c) },
  }
}
export const each: Landmark[] = [end, ...CUTS.flatMap(([line, id, rows]) => rows.map(q => piece(line, id, ...q)))]
