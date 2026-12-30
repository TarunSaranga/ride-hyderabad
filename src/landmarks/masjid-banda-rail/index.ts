// The railway through Masjid Banda: two tracks on a low bank between Chandanagar and Hafeezpet, over the narrow underpass of Vaishali Nagar. What is known and what is a guess: docs/research/landmarks/masjid-banda-rail.json
import type { Landmark } from '../index.ts'
import { railway, type Line } from '../rail.ts'
import line from './line.json' with { type: 'json' }

export const each: Landmark[] = railway(line as unknown as Line, 'masjid-banda-tracks', 'Railway north of Masjid Banda').each
