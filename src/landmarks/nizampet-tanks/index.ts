// Two overhead water tanks of the section. Facts and guesses: docs/research/landmarks/nizampet-tanks.json
import { waterTower } from '../water-tower.ts'

export const each = [
  waterTower({ id: 'nizampet-tank-ghmc', name: 'Water tank, Nizampet', at: [-344.2, -9001.8], d: 9.6, h: 10.5, legs: 8 }),
  waterTower({ id: 'nizampet-tank-village', name: 'Nizampet water tank', at: [-491.8, -9029.6], d: 17.5, h: 17.5, legs: 12, col: 0xd9d2c2 }),
]
export default each[0]
