// The two foot bridges over the highway in Chandanagar. Places, lengths, the ends of the stairs and the top of the roof are read off the open height map of mid 2023 (+-2 m; +-1 m in height).
// Lengths 36 m and 38.97 m between the towers: Telangana Today, 24 March 2022. Everything else about their shape is a guess, see docs/research/landmarks/chandanagar-footbridges.json
/** One flight or gallery that leaves a tower along the highway: d -1 west, 1 east; level metres first, then down. `z` the middle. */
export interface Arm { d: -1 | 1; z: number; level: number; kind: 'stairs' | 'escalator' }
export interface Bridge { id: string; name: string; /** middle of the deck */ x: number; /** middle of the northern and southern landing */ n: number; s: number; /** floor above the road */ floor: number; arms: Arm[] }
export const DECK = 3.2, DOWN = { stairs: 13.2, escalator: 13.6 }
export const BRIDGES: Bridge[] = [
  { id: 'pjr-footbridge', name: 'PJR Enclave foot bridge', x: -5145.6, n: -6391.6, s: -6355.6, floor: 6.1, arms: [{ d: -1, z: -6391.2, level: 10, kind: 'stairs' }, { d: 1, z: -6394.6, level: 0, kind: 'escalator' }, { d: -1, z: -6353.6, level: 0, kind: 'stairs' }, { d: 1, z: -6356.8, level: 0, kind: 'escalator' }] },
  { id: 'deepthisri-footbridge', name: 'Deepthi Sri Nagar foot bridge', x: -4525.2, n: -6347.4, s: -6306.4, floor: 6.1, arms: [{ d: -1, z: -6347, level: 5, kind: 'stairs' }, { d: 1, z: -6349, level: 0, kind: 'escalator' }, { d: -1, z: -6304.6, level: 0, kind: 'stairs' }, { d: 1, z: -6305.4, level: 9, kind: 'escalator' }] },
]
