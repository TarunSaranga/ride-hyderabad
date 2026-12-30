// Water tanks of the IDPL works, its colony and the houses beside them. Facts and guesses: docs/research/landmarks/idpl-tanks.json
import { waterTower } from '../water-tower.ts'

export const each = [
  waterTower({ id: 'idpl-tank-colony', name: 'IDPL water tank', at: [7039.3, -4788.8], d: 12.7, h: 16.6, legs: 12, col: 0xcfc6b2 }), // seen beside the main road: grey white with streaks, a sand-coloured dome, a railing
  waterTower({ id: 'idpl-tank-reservoir', name: 'IDPL reservoir', at: [7048.6, -4832.5], d: 22.4, h: 6.2, col: 0xcfc6b2 }),
  waterTower({ id: 'idpl-tank-works', name: 'Reservoir of the IDPL works', at: [5951.4, -3676.1], d: 22.8, h: 7, col: 0xc9c0ac }),
  waterTower({ id: 'idpl-tank-east', name: 'Water tank, Raju Colony', at: [7609.6, -3807], d: 12.7, h: 18, legs: 12, col: 0xd6cfbd }),
  waterTower({ id: 'idpl-tank-356180513', name: 'Water tank, Balanagar', at: [6971.7, -3995.8], d: 12.7, h: 16, legs: 12, col: 0xd0c8b6 }),
  waterTower({ id: 'idpl-tank-356180511', name: 'Water tank, Balanagar township', at: [7260, -3697.6], d: 13.4, h: 14, legs: 12, col: 0xd0c8b6 }),
  waterTower({ id: 'idpl-tank-356236292', name: 'Reservoir, Balanagar', at: [7248.7, -4096.7], d: 15.6, h: 6.5, col: 0xc9c0ac }),
]
export default each[0]
