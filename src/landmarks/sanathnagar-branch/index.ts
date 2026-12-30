// The branch from Sanat Nagar to Ferozguda and Hussain Sagar junction: two tracks on a bank 6 to 7 m high, a bridge of 160 m over Fatehnagar's road and the drain beside it, bridges over five streets.
// What is known and what is a guess: docs/research/landmarks/sanathnagar-branch.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import line from './line.json' with { type: 'json' }
export const each: Landmark[] = railway(line as unknown as Line, 'sanathnagar-branch', 'Railway to Ferozguda').each
export default each[0]
