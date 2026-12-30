// Seven overhead water tanks of the section. Facts and guesses: docs/research/landmarks/bachupally-tanks.json
import { waterTower } from '../water-tower.ts'

export const each = [
  waterTower({ id: 'bachupally-tank-hmt', name: 'HMT Swarnapuri water tower', at: [-3845.8, -8702.9], d: 9.6, h: 23, legs: 8 }),
  waterTower({ id: 'bachupally-tank-mayuri', name: 'Water tank, Mayuri Nagar', at: [-1035.2, -8155.8], d: 18.1, h: 16.5, legs: 12 }),
  waterTower({ id: 'bachupally-tank-356190866', name: 'Water tank, Mayuri Nagar west', at: [-1689.4, -8180.2], d: 15, h: 12.5, legs: 12, col: 0xc9d2d4 }),
  waterTower({ id: 'bachupally-tank-356176497', name: 'Water tank, Miyapur', at: [-3129.2, -8160.3], d: 8.7, h: 13, legs: 8, col: 0xd9d2c2 }),
  waterTower({ id: 'bachupally-tank-356156869', name: 'Water tower, Miyapur', at: [-3359, -8118.1], d: 7.3, h: 10, col: 0xd9d2c2 }),
  waterTower({ id: 'bachupally-tank-1503406024', name: 'Water tank, Water Tank Park', at: [-2699.1, -10230.3], d: 11.1, h: 20.5, legs: 8 }),
  waterTower({ id: 'bachupally-tank-1503406013', name: 'Water tower, Bachupally', at: [-2440.2, -9317.6], d: 7.5, h: 10.5, col: 0xd9d2c2 }),
]
export default each[0]
