import { lampsOf } from '../rail-site.ts'
import { SANJEEVAIAH, JAMES } from './site.ts'
export const lamps = () => [...lampsOf(SANJEEVAIAH), ...lampsOf(JAMES)]
