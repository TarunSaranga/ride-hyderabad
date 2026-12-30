// Three small temples on the western edge of the main road between Balanagar and Chintal, each a few metres from the lanes. From street photos of 11 June 2022 (KartaView 1515123561; 1515123865 and 1515123897; 1515123993 and
// 1515124025, CC BY-SA 4.0, looked at only). In each frame x goes towards the road, z along it to the south, 0 at the kerb. Facts and guesses: docs/research/landmarks/idpl-temples.json
import type { Landmark } from '../index.ts'
import { frame, type Point } from '../../areas/miyapur/geometry.ts'
import { board, durga, prasanna, shrine } from './model.ts'

/** Middle of the front at the edge of the road, and how far the road is turned from north. */
const PRASANNA: Point = [7040.3, -5007], DURGA: Point = [7096.4, -5314], SHRINE: Point = [7109, -5396]
type Wall = readonly [number, number, number, number, number]
const make = (id: string, name: string, at: Point, turn: number, r: number, f: (m: Parameters<typeof durga>[0], fine: boolean) => void, walls: readonly Wall[], close?: Parameters<ReturnType<typeof frame>['align']>[0]): Landmark => {
  const { world, align } = frame(at, turn)
  return { id, name, at, r, reach: 240, closeReach: 60, far: align(m => f(m, false)), near: align(m => f(m, true)), ...(close ? { close: align(close) } : {}), solids(s, _, y) { for (const [a, b, c, d, h] of walls) s.addWall(...world([a, b]), ...world([c, d]), y - 1, y + h) } }
}
const ring = (x0: number, z0: number, x1: number, z1: number, h: number): Wall[] => [[x0, z0, x1, z0, h], [x1, z0, x1, z1, h], [x1, z1, x0, z1, h], [x0, z1, x0, z0, h]]
export const each = [
  make('prasanna-anjaneya-temple', 'Sri Prasanna Anjaneya Swamy Temple', PRASANNA, 11, 15, prasanna, ring(-10.3, -5.5, -.8, 5.5, 3), board),
  make('idpl-durga-temple', 'Durga Mata Temple', DURGA, 9.1, 13, durga, ring(-11, -5, -1.6, 5, 4)),
  make('idpl-shrine', 'Shrine at IDPL bus stop', SHRINE, 9.9, 13, shrine, ring(-10.4, -4, -4, 4, 3)),
]
export default each[1]
