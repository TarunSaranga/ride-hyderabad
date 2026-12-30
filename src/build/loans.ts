// Room for real names in the lettering. It is lent to the squares of 128 m that have detail and comes back when that is gone, so names cost the same wherever the rider is and however many the city has.
import { PLATE, PLATES } from './signs.ts'
/** Plates (signs.ts) lent to a square, under a number that is never used twice: ink that comes late is known by it. */
export interface Loan { no: number; at: number[] }
export class Loans {
  private free = Array.from({ length: PLATES }, (_, i) => PLATES - 1 - i); private out = new Map<number, number>(); private last = 0
  /** Room for so many names. If too little is left, the last of them go without (names.ts: realNames has the order); null if there is none. */
  lend(names: number): Loan | null { const at = names ? this.free.splice(-Math.ceil(names / PLATE)) : []; if (!at.length) return null; const no = ++this.last; this.out.set(no, Math.min(names, at.length * PLATE)); return { no, at } }
  /** Gives a loan back; a second time it does nothing. */
  back(l: Loan) { if (this.out.delete(l.no)) this.free.push(...l.at) }
  open(no: number) { return this.out.has(no) }
  /** Names that have room, and plates that nobody has. */
  get names() { let n = 0; for (const k of this.out.values()) n += k; return n }
  get left() { return this.free.length }
}
