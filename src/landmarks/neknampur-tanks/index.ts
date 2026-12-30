// Water towers of the colonies from Neknampur to Bairagiguda, at the round outlines of OpenStreetMap. Facts and guesses: docs/research/landmarks/neknampur-tanks.json
import { waterTower } from '../water-tower.ts'

/** Name, middle, width of the tank on the map, height of the roof, colour. */
const T: readonly (readonly [string, number, number, number, number, number])[] = [
  ['north-west', -1233, 5174.1, 9, 12, 0xe0d8c0], ['north', -875.6, 5358.1, 10.3, 14.5, 0xd9d2c2], ['north-east', -657.5, 5383.1, 7.4, 10, 0xdcd6c6], ['college', -1113.9, 5669.9, 8, 10.5, 0xd8d4c8], ['college-lane', -1062.2, 5644.4, 6.3, 8, 0xd9d2c2],
  ['hill', -299, 5699.4, 11.4, 13, 0xddd6c4], ['colony', 235.3, 5502.6, 11.4, 12, 0xe2dccb], ['ibrahim-bagh', -274.5, 6594.6, 8.7, 18, 0xd9d2c2], ['bairagiguda', -1478.3, 6536.5, 8.4, 11.5, 0xe0d8c0], ['river', -927.4, 7311, 7.1, 11, 0xd8d4c8], ['south-west', -1277.7, 7475.6, 5.1, 9, 0xdcd6c6], ['south', -53.1, 7413.9, 11.9, 9.5, 0xddd6c4],
]
export const each = T.map(([n, x, z, d, h, col]) => waterTower({ id: `neknampur-tank-${n}`, name: `Water tower, Neknampur, ${n.replace('-', ' ')}`, at: [x, z], d: d - 1.4, h, col }))
export default each[0]
