// What stands on boards. Invented names fill the fixed part of the lettering (signs.ts): trades get room by how often they occur in the city, each at least one cell. Names of houses and the
// notices are used on gates and walls. Real names (OpenStreetMap, Overture, boards read on photos) come with the buildings and are always drawn as mapped, on plates that a square of 128 m
// near the rider borrows: so the lettering does not grow with the map.
import { SHOP_NAMES } from './shopnames.ts'
import { BIG, bigUv, cellsFor, pickCell, PLATE, realFace, stripOf, type Face, type Name } from './signs.ts'
import { cellHash, tenants } from './plan.ts'
import type { BuildingRec, Trade } from './styles.ts'
/** The words of a name, for comparing: no case, no punctuation. */
export const words = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '').split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).sort()
/** True if two names say the same: equal words, or one of two words or more contained in the other. */
export const same = (a: readonly string[], b: readonly string[]) => { const [s, l] = a.length <= b.length ? [a, b] : [b, a]; return s.length > 0 && (s.length > 1 || l.length === 1) && s.every(w => l.includes(w)) }
/** The names of one square: its real ones, and which of the invented may stand beside them. */
export interface Lettering { real: Name[]; at: Map<string, number>; /** the plates its real names lie on, PLATE to each; too few if the room is taken */ plates: readonly number[]; /** cells of invented names by trade */ cells: Map<string, number[]>; /** small cells with names of houses */ houses: readonly number[] }
const key = (name: string, te?: string) => name + '\u0001' + (te ?? '')
/** Real names of some buildings, each once: first the shops and the buildings themselves, then boards upstairs, last what stands only on a board beside the entrance. */
export function realNames(own: readonly BuildingRec[]): Pick<Lettering, 'real' | 'at'> {
  const at = new Map<string, number>(), real: Name[] = [], add = (n?: string, te?: string) => { if (!n || at.has(key(n, te))) return; at.set(key(n, te), real.length); real.push({ en: n, te: te ?? '' }) }
  for (const r of own) for (const s of r.shop ?? []) add(s.name, s.te); for (const r of own) add(r.name); for (const r of own) for (const b of tenants(r)) if (b.up) add(b.name, b.te); const fronts = real.length; for (const r of own) for (const b of tenants(r)) add(b.name, b.te)
  // On boards that are all wide a longer name stands on one line and fills the board.
  const least = new Map<string, number>(); for (const r of own) { for (const s of r.shop ?? []) if (s.name) { const k = key(s.name, s.te), a = r.p[s.side], b = r.p[(s.side + 1) % r.p.length]; least.set(k, Math.min(least.get(k) ?? 99, a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) * (s.to - s.from) : 0)) } if (r.name) least.set(key(r.name), 0) }
  for (const [k, i] of at) if (i < fronts && !real[i].te) real[i].strip = stripOf(real[i].en, least.get(k) ?? 0) || undefined
  return { real, at }
}
/** Which invented names may stand among these buildings: none that says the same as a real one there. */
export function invented(recs: readonly BuildingRec[]): Pick<Lettering, 'cells' | 'houses'> {
  const { real } = realNames(recs), W = real.map(n => words(n.en)), T = new Set(real.map(n => n.te).filter(Boolean)), free = (n: Name) => { const w = words(n.en); return !(n.te && T.has(n.te)) && !W.some(q => same(w, q)) }
  const cells = cellsFor(INVENTED, free), all = [...cells.values()].flat(), houses = Array.from({ length: HOUSES }, (_, i) => i).filter(i => free(SMALL[i])); cells.set('any', all.length ? all : [0]); return { cells, houses: houses.length ? houses : [0] }
}
/** The board of a real name, or null if it has no room. */
export const realOf = (l: Lettering, name?: string, te?: string): Face | null => { const i = name ? l.at.get(key(name, te)) : undefined, p = i === undefined ? undefined : l.plates[Math.floor(i / PLATE)]; return p === undefined ? null : realFace(p, i! % PLATE, l.real[i!].strip) }
/** An invented name for a trade. Shops of one wall count on from each other, so neighbours never share one. */
export const inventedOf = (l: Lettering, trade: string, seed: number, i: number): Face => { const c = l.cells.get(trade), q = cellHash(seed & 0xffff, trade.length * 32 + trade.charCodeAt(0), 72); return { uv: bigUv(c ? c[((q >>> 9) + i) % c.length] : pickCell(l.cells, trade, q)), ch: 0 } }
/** How often each trade occurs, counted in the six areas built by the end of 2026. Fixed, so that the invented names are the same for every area and need no list of all shops. */
const OFTEN = 'tiffin 652 restaurant 600 clothes 594 salon 559 mobile 527 kirana 520 office 465 estate 454 tea 401 pharmacy 395 biryani 373 hostel 340 bakery 327 clinic 303 bank 291 cafe 281 juice 278 print 262 atm 225 hardware 208 electronics 198 gym 196 garage 178 laundry 172 tutor 170 gifts 160 furniture 158 tailor 144 sweets 130 travel 130 computer 130 preschool 123 fruit 121 meat 116 jewellery 115 optician 112 saree 109 supermarket 108 dental 103 dairy 97 lab 96 tiles 86 interior 80 shoes 80 cars 79 bikes 67 bar 56 wine 56 spa 44 icecream 36 lights 32 tyres 22 pets 21 courier 19 books 16 photo 15 sports 13 toys 12 florist 11 paint 5'
export function chooseNames(): Name[] {
  const l = OFTEN.split(' '), n = new Map<string, number>(); for (let i = 0; i < l.length; i += 2) n.set(l[i], +l[i + 1])
  const by = new Map<string, Name[]>(); for (const s of SHOP_NAMES) { const l = by.get(s.trade); if (l) l.push(s); else by.set(s.trade, [s]) }
  const take = new Map<string, number>(), have = [...by.keys()].filter(t => n.has(t)); for (const t of have) take.set(t, 1); let left = BIG - have.length
  while (left > 0) { let b = '', w = 0; for (const t of have) { const k = take.get(t)!; if (k >= by.get(t as Trade)!.length) continue; const v = Math.sqrt(n.get(t)!) / k; if (v > w) { w = v; b = t } } if (!b) break; take.set(b, take.get(b)! + 1); left-- }
  return have.flatMap(t => by.get(t)!.slice(0, take.get(t)!)).slice(0, BIG)
}
const N = (s: string) => s.split(';').map(t => { const [en, te = '', sub] = t.trim().split('|'); return { en, te, sub } })
/** The first so many of SMALL are houses and blocks of flats, the rest are notices. */
export const HOUSES = 48
export const SMALL: Name[] = [...N(`Sri Nilayam|శ్రీ నిలయం; Lakshmi Nivas|లక్ష్మీ నివాస్; Sai Krupa|సాయి కృప; Matru Sree|మాతృశ్రీ; Anandam|ఆనందం; Venkata Sadan|వెంకట సదన్; Prasanthi|ప్రశాంతి; Surya Nilayam|సూర్య నిలయం; Padma Vilas|పద్మ విలాస్; Gokulam|గోకులం;
  Pushpa Nivas|పుష్ప నివాస్; Srinivasam|శ్రీనివాసం; Vaibhavam|వైభవం; Annapurna|అన్నపూర్ణ; Durga Bhavan|దుర్గా భవన్; Nandanam|నందనం; Sneha Kunj|స్నేహ కుంజ్; Amma|అమ్మ; Godavari|గోదావరి; Krishna Priya|కృష్ణ ప్రియ;
  Sri Sai Residency||Flats 101 - 504; Lotus Homes||Block A; Green Meadows||H. No. 2-41; Vasantha Enclave|వసంత ఎన్‌క్లేవ్; Balaji Heights|బాలాజీ హైట్స్; Rock View Apartments||Visitors sign the book; Neem Court|; Silver Oak Homes|; Tulasi Residency|తులసి రెసిడెన్సీ; Aditya Towers|ఆదిత్య టవర్స్;
  Ravi Teja Nilayam|రవితేజ నిలయం; Manasa|మానస; Swagatham|స్వాగతం; Plot No. 42||H. No. 1-98/7; Plot No. 118||H. No. 1-90/2; Plot No. 7||H. No. 2-56/33; Plot No. 63||H. No. 1-65/C; K. Rama Rao||Advocate; Dr. S. Vani||M.B.B.S.; P. Narasimha|పి. నరసింహ;
  M. A. Kareem|; Reddy's|; Sarojini|సరోజిని; Bhagya Nivas|భాగ్య నివాస్; Hill Side|; Chandana|చందన; Vedavathi|వేదవతి; Sunrise|`),
...N(`TO LET|అద్దెకు ఇవ్వబడును; NO PARKING|వాహనములు నిలుపరాదు; NO PARKING||IN FRONT OF THE GATE; BEWARE OF DOG|కుక్క ఉన్నది జాగ్రత్త; STICK NO BILLS|; FLAT FOR RENT||2 BHK  Family only; TO LET||Bachelors allowed; CCTV IN USE|; WATCHMAN WANTED|; VISITORS PARK OUTSIDE|;
  FLAT FOR SALE||East facing; NO PARKING|; TO LET||3 BHK  Bore + Manjeera; HOUSE FOR RENT|ఇల్లు అద్దెకు కలదు; IN|; OUT|; PARKING FOR RESIDENTS|; SPEED 10|; NO HORN|; ROOMS FOR RENT|గదులు అద్దెకు కలవు;
  TO LET|; WATER TANKER IN|; PLEASE CLOSE THE GATE|గేటు వేయండి; TWO WHEELERS ONLY|; KEEP CLEAN|; ALL VISITORS REPORT|; OFFICE SPACE||For rent; SHOP TO LET|; NO ENTRY|; FIRE EXIT|; METER ROOM|; DANGER||440 V`)]
/** The names in the large cells of the fixed part. */
export const INVENTED = chooseNames()
