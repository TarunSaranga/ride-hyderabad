// The three great buildings of the Qutb Shahi tombs that stand in Shaikpet: the last king's tomb, his mother's tomb and her mosque.
// Facts and what is guessed: docs/research/landmarks/qutb-tombs.json
import type { Landmark } from '..'
import { mosque } from './mosque.ts'
import { tomb } from './tomb.ts'

/** Seventh king, died 1672. The map has it in three dimensions: base 34.6 by 34.0 m and 8 m high, chamber 23.6 by 23.0 up to 17 m, drum 21.1 m across from 17 to 21 m, a tower on each corner of both storeys. guess: the height of the bulb. */
const abdullah = tomb({ id: 'tomb-abdullah-qutb-shah', name: 'Tomb of Abdullah Qutb Shah', at: [1681.7, 4530.8], turn: 3, base: 17.15, room: 11.65, drum: 10.55, y1: 8, y2: 17, y3: 19.2, low: [15.75, 1.05, 3.6, [1.3]], high: [10.2, 0.95, 3.6, [1.3]], ribs: 40, stand: [5, 1.4, [0, 2]] })
/** Daughter, wife and mother of kings, died 1667. The map has the outline only, 31.9 by 31.3 m. guess: its storeys in the proportions of her son's tomb, which is of the same pattern. */
const hayat = tomb({ id: 'tomb-hayat-bakshi', name: 'Tomb of Hayat Bakshi Begum', at: [1489, 4575.7], turn: 4, base: 15.8, room: 10.8, drum: 9.7, y1: 9.6, y2: 17.8, y3: 17.9, low: [14.5, 1.0, 3.6, [1.3]], high: [10.1, 0.75, 3.1, [2.3]], plain: true, stand: [7, 2.2, [0, 2]] })
export const each: Landmark[] = [abdullah, hayat, mosque]
export default abdullah
