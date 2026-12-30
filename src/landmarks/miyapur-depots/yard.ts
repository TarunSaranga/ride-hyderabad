// The two bus depots of Miyapur and the works where the corporation builds bus bodies, west of Bollaram Road. Plain numbers in world metres, no three.js.
// Grounds: OpenStreetMap ways 1497374194 (Miyapur 1), 1497374193 (Miyapur 2), 265365148 (Bus Body Building Unit).
// Rows of buses: long white patches on Sentinel-2 of 13 December 2026, 10 m a pixel, which no roof of the height map explains; +-5 m, set between the lanes that OpenStreetMap has inside the depots. guess: that they are buses side by side, how many, and which stands where.
// Wall and gate: photographs of 4 September 2018 (Mapillary 826203124667587, 801691867120032, 1451435121883243, 192581145930344, CC BY-SA 4.0, looked at only).
export type P = readonly [number, number]
export interface Row { /** middle */ x: number; z: number; /** direction in which the buses stand beside each other, and which way they look */ row: number; h: number; n: number; seed: number }
export interface Depot { id: string; name: string; at: P; r: number; rows: readonly Row[]; walls: readonly (readonly P[])[] }
export const GAP = 3.35, LONG = 5.7
export const DEPOTS: readonly Depot[] = [
  { id: 'miyapur-depot-1', name: 'TGSRTC bus depot, Miyapur 1', at: [-2450, -8322], r: 72, walls: [[[-2399.6, -8338], [-2399.6, -8303.5], [-2470, -8297]]], rows: [
    { x: -2488, z: -8325, row: 166, h: 76, n: 11, seed: 1 }, { x: -2462, z: -8340, row: 166, h: 76, n: 11, seed: 2 },
    // in front of the depot, beside the pumps, buses stood on every photograph
    { x: -2393.6, z: -8322, row: 83, h: 173, n: 3, seed: 6 }] },
  { id: 'miyapur-depot-2', name: 'TGSRTC bus depot, Miyapur 2, and the works beside it', at: [-2390, -8170], r: 220, walls: [
    [[-2347.6, -8283], [-2338.8, -8234]], [[-2328.5, -8184], [-2297, -8087], [-2268, -7998]]], rows: [
    { x: -2430, z: -8249, row: 168, h: 78, n: 7, seed: 3 }, { x: -2440, z: -8195.8, row: 78, h: 348, n: 3, seed: 4 }, { x: -2480, z: -8276, row: 77, h: 167, n: 12, seed: 5 }] },
]
/** The gate: middle, direction it looks to, width between the outer posts. */
export const GATE = { x: -2334.6, z: -8220, h: 74, w: 14.6 }
export const place = (r: Row, k: number): P => { const a = r.row * Math.PI / 180, d = (k - (r.n - 1) / 2) * GAP; return [r.x + Math.sin(a) * d, r.z - Math.cos(a) * d] }
/** One place in six is empty. */
export const there = (r: Row, k: number) => (k * 7 + r.seed * 5) % 6 !== 0
