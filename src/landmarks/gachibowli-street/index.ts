// Two pieces of steel over the main roads of Gachibowli: the teal lattice foot bridge on ISB Road and the empty banner arch over Old Bombay Road.
// Facts and what is guessed: docs/research/landmarks/gachibowli-street.json
import type { Landmark } from '../index.ts'
import { gantry } from './gantry.ts'
import { bridge } from './lattice.ts'

export const each: Landmark[] = [bridge, gantry]
export default bridge
