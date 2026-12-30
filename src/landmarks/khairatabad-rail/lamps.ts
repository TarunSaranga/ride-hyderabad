import { lampsOf } from '../rail-site.ts'
import { KHAIRATABAD, NECKLACE } from './site.ts'
export const lamps = () => [...lampsOf(KHAIRATABAD), ...lampsOf(NECKLACE)]
