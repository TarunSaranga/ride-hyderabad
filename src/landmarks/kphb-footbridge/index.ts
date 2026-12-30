// Foot bridge over National Highway 65 between JNTU and KPHB Colony, beside pier A738 of the metro: a covered lattice deck under the viaduct, lift towers with brown bands at both edges of the road, a banded pier in the
// median, stairs behind the towers. Street photos of 2019 and of June 2025 (Mapillary 990289541375912, 805138550116177, 204738507897008, 1777365756510158); NASA's laser met its roof at 35.92 m. The hoardings that stood on it
// in 2019 are gone in 2025 and are left out. Facts and guesses: docs/research/landmarks/kphb-footbridge.json
import { footBridge } from '../lattice-footbridge.ts'

/** `at`: where the laser met the roof; the deck runs square to the viaduct. Towers and pier stand on the strips beside the carriageways and under the viaduct. */
export default footBridge({ id: 'kphb-footbridge', name: 'KPHB foot bridge', at: [1749.4, -6288.8], along: [0.9027, 0.4303], turn: 25.49, north: -24.3, south: 17.8, pier: -2.5, down: [1, -1], r: 34 })
