import { lampsOf } from '../rail-site.ts'
import { FATEH, NATURE, SANAT } from './site.ts'
export const lamps = () => [SANAT, FATEH, NATURE].flatMap(lampsOf)
