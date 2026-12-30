// Two foot bridges with lift towers on the road to Begumpet: beside the end of Punjagutta Flyover at Greenlands crossing, and over Sardar Patel Road under the metro. Bare steel in May 2019, finished in July 2020, both there in June 2025.
// The first one's ends stand in OpenStreetMap (way 1349022851, ODbL); towers, stairs and the pier of the second one were seen on Mapillary (807110513344448, 1142766966240134, 732459962517110; 5158033727839344, 764302004282256,
// 1262642408538461, CC BY-SA 4.0, looked at only). guess: heights, taken from the bridge of the same make at KPHB; the second one's place along the road +-4 m. Facts: docs/research/landmarks/begumpet-footbridges.json
import type { Landmark } from '../index.ts'
import { footBridge } from '../lattice-footbridge.ts'

const greenlands = footBridge({ id: 'greenlands-footbridge', name: 'Foot bridge at Greenlands crossing', at: [7711.5, 334.6], along: [.243, -.97], turn: -75.93, north: -13.6, south: 14, roof: false, down: [-1, 1], r: 30 })
const patel = footBridge({ id: 'sardar-patel-footbridge', name: 'Foot bridge over Sardar Patel Road', at: [8097, -524.4], along: [.777, -.629], turn: -38.99, north: -16.6, south: 16.6, pier: 1.2, roof: false, floor: 5.1, down: [1, -1], r: 32 })
export const each: Landmark[] = [greenlands, patel]
export default greenlands
