// OpenStreetMap relation 19418013: outer wall and court of the Secretariat in metres from the middle of the court; and what stands round it.
export const AT: [number, number] = [9157.6, 3123.2]
type P2 = [number, number]
const P = (l: number[][]) => l.map(([x, z]) => [x - AT[0], z - AT[1]] as P2)
/** Wings: middle line of each front, and where it stands. E, W, N, S fronts at x, x, z, z. */
export const E = 48.6, W = -45.2, N = -92.4, S = 92.9, COURT: P2[] = P([[9130.5, 3049.2], [9188.5, 3049.2], [9188.5, 3198], [9130.5, 3198]])
/** Round towers at the four corners; those in the wings: x, z, heading of the front. */
export const CORNERS: P2[] = P([[9203.6, 3033.2], [9204.8, 3213], [9115.2, 3033.5], [9115.4, 3213.2]])
export const MID: [number, number, number][] = [[9205.4, 3072.3, 90], [9205.9, 3173.8, 90], [9113.6, 3072.5, 270], [9114.2, 3174, 270], [9148.1, 3032.4, 0], [9170.6, 3032.4, 0], [9149, 3214.6, 180], [9170.4, 3214.6, 180]].map(([x, z, h]) => [x - AT[0], z - AT[1], h])
export const SOLID: P2[] = P([[9119.6, 3027.4], [9202.5, 3027.3], [9209, 3033.8], [9209.4, 3096], [9209.6, 3150], [9210.7, 3213.2], [9203.4, 3218.9], [9117.2, 3219.4], [9110, 3212.5], [9110, 3151], [9104.6, 3151], [9104.3, 3096.6], [9109, 3096.7], [9108.9, 3034.3], [9115.6, 3027.6]])
/** Gate house over the road from NTR Marg: roof from z 3106.4 to 3138 and x 9361.6 to 9370.7, from its bearings on seven street photos of 13 October 2025 (Mapillary 836646599046215 and those after it), +-.8 m. */
export const GATE = { x: 9366.2 - AT[0], z: 3122.2 - AT[1], l: 31.6, d: 9.1 }
/** Fence along NTR Marg: 5 m high, lamps 6.2 m apart, before the feet of the gate house (the same photos, +-.6 m). guess: that it ends at the corners where the side gates are mapped. */
export const FENCE = { x: 9371.6 - AT[0], runs: [[2985, 3245]].map(([a, b]) => [a - AT[1], b - AT[1]] as P2), gate: [3113.2 - AT[1], 3131.4 - AT[1]] as P2 }
/** guess: two pavilions with a balcony and a dome at the ends of the fence; one stands in a photo of 2023 (Wikimedia Commons), its place is not sure. */
export const PAVILIONS: P2[] = P([[9363.4, 2992.5], [9363.6, 3240]])
export const FOUNTAINS: P2[] = P([[9253.3, 3071.4], [9254.7, 3172.6]])
/** White bollards with chains on the divider before the gate (street photos of 13 October 2025). guess: how far they go on */
export const CHAIN: [number, P2] = [9393.4 - AT[0], [3131 - AT[1], 3172 - AT[1]]]
