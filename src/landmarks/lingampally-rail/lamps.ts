import { lampsOf } from '../rail-site.ts'
import { SITES } from './site.ts'
export const lamps = () => SITES.flatMap(lampsOf)
