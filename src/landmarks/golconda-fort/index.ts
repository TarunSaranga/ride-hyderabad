// The citadel of Golconda. The footprints are those of OpenStreetMap; heights and what stands where come from photos on Wikimedia Commons (one from Nagina Bagh shows the whole hill and was set against the map), from laser points of ICESat-2 and
// from the open height maps. Facts, sources and what is guessed: docs/research/landmarks/golconda-fort.json
import type { Landmark } from '..'
import { arcades, armoury, bath, gate, horseshoe } from './gate.ts'
import { palace, rangeen, rani, stable, taramati, zenana } from './palaces.ts'
import { ambar, baradari, boulders, ibrahim, mahakali } from './summit.ts'
export const each: Landmark[] = [gate, horseshoe, bath, arcades, armoury, taramati, rangeen, stable, palace, rani, zenana, ambar, ibrahim, baradari, mahakali, ...boulders]
export default gate
