// The massing of a far place with fewer triangles: how far a wall may move grows with the distance, about 0.6 of a pixel on a screen 1080 pixels high. No builder has to do anything for it.
// The corners stay the same, only the list of triangles gets shorter, so a massing can change its form where it lies (massing.ts). No three.js: tests/landmark-plan.test.ts counts with the same code.
import type { MeshoptSimplifier } from 'meshoptimizer'
/** From how many metres away each form is shown, and how far it may be off in metres. The first is the massing as its builder made it. */
export const STEPS = [{ from: 0, off: 0 }, { from: 900, off: 0.6 }, { from: 2000, off: 1.4 }, { from: 3600, off: 2.6 }] as const
/** What a corner that is lost may take with it: a wall that turns from north to east or from brown to white counts like one that moves by this share of a metre. */
const LOOK = 0.3
/** Metres one has to come nearer again before a form goes back to the one before it. */
const BACK = 60
/** The form for a place `d` metres away that shows form `now`. */
export const stepAt = (d: number, now: number): number => { let k = STEPS.length - 1; while (k > 0 && d < STEPS[k].from - (k <= now ? BACK : 0)) k--; return k }
/** A shorter list of triangles for form `step`. `att`: 16 bytes a corner as in core/mesh.ts, normal first, colour from the ninth on. */
export function thinner(S: typeof MeshoptSimplifier, pos: Float32Array, att: Int8Array, index: ArrayLike<number>, step: number): Uint32Array {
  const I = Uint32Array.from(index); if (!step || I.length < 36) return I
  const n = pos.length / 3, look = new Float32Array(n * 6); for (let v = 0; v < n; v++) for (let c = 0; c < 3; c++) { look[v * 6 + c] = att[v * 16 + c] / 127; look[v * 6 + 3 + c] = (att[v * 16 + 8 + c] + 127) / 254 }
  return S.simplifyWithAttributes(I, pos, 3, look, 6, [LOOK, LOOK, LOOK, LOOK, LOOK, LOOK], null, 0, STEPS[step].off, ['ErrorAbsolute', 'Permissive', 'Prune'])[0]
}
