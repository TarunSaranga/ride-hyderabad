// Three water towers of the section. Facts and guesses: docs/research/landmarks/borabanda-tanks.json
import { waterTower } from '../water-tower.ts'

export const each = [
  waterTower({ id: 'borabanda-tank-fci', name: 'Water tower of the Food Corporation, Erragadda', at: [5403, -2128], d: 6, h: 17.5, text: 'FCI' }),
  waterTower({ id: 'borabanda-tank-356264516', name: 'Water tower, Rahmat Nagar side', at: [2799.3, -845.9], d: 8.4, h: 19, col: 0xd9d2c2 }),
  waterTower({ id: 'borabanda-tank-362018749', name: 'Water tower, Allapur', at: [3506.4, -2287.8], d: 8.4, h: 16, col: 0xd9d2c2 }),
]
export default each[0]
