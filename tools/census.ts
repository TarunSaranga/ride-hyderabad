// What the game must know of every landmark before it loads any: where it stands, and which towers and plain houses it replaces. Asked with the landmarks' own code on the
// real ground, by the rules of src/towers/claims.ts and src/build/claims.ts. vite.config.ts runs this for each build and hands the answer over as `virtual:census`; by hand: node tools/census.ts
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'
// The modules of the game import each other without file endings; Vite adds them, Node has to be told.
registerHooks({ resolve(s, c, next) { if (/^\.\.?(\/|$)/.test(s) && !/\.(ts|js|mjs|json)$/.test(s)) for (const t of [s + '.ts', s.replace(/\/?$/, '/index.ts')]) try { return next(t, c) } catch { /* the other one */ } return next(s, c) } })
const src = (f: string) => import(new URL('../src/' + f, import.meta.url).href)
export async function census(warn: (...a: unknown[]) => void = console.error) {
  const { Ground } = await src('core/ground.ts'), { AREAS } = await src('core/geo.ts'), { heights, inArea, joined } = await src('core/join.ts'), { RoadGraph } = await src('core/roads.ts'), { Mesher } = await src('core/mesh.ts'), { askLandmarks, leftOut } = await src('build/claims.ts'), { claims, handOver, known } = await src('towers/claims.ts')
  const pub = new URL('../public/', import.meta.url), dir = new URL('../src/landmarks/', import.meta.url), get = async (p: string, kind: string): Promise<any> => { const b = readFileSync(new URL(p, pub)); return kind === 'json' ? JSON.parse(b.toString()) : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) }
  const ground = new Ground(), roads = new RoadGraph(), { meta, h } = await heights(get); ground.setHeights(meta, h); ground.setDecks(await joined('world/decks.json', get)); roads.load(await joined('world/roads.json', get))
  const every = async (f: string) => (await Promise.all(AREAS.map((a: any) => inArea(f, a.id)).filter((p: string) => existsSync(new URL(p, pub))).map((p: string) => get(p, 'json')))) as any[], recs = (await every('world/buildings/all.json')).flat(), towers = (await every('world/towers.json')).flatMap(q => q.towers)
  const files = (f: string) => Object.fromEntries(readdirSync(dir).filter(id => existsSync(new URL(`${id}/${f}`, dir))).map(id => [`./${id}/${f}`, () => src(`landmarks/${id}/${f}`)])) as any, models = files('index.ts'), carry = [...new Set(recs.flatMap(r => r.lm ? [r.lm] : []))]
  const rng = (s: number) => { let a = s || 1; const n = () => (a = Math.imul(a, 48271) >>> 0) / 4294967296; return { next: n, range: (x: number, y: number) => x + n() * (y - x), int: (x: number, y: number) => Math.floor(x + n() * (y - x + 1)), pick: (l: any[]) => l[Math.floor(n() * l.length)] } }
  const ctx: any = { ground, roads, solids: { addWall() {}, addCircle() {}, begin() {}, end() {}, remove() {} }, env: { hour: 16, night: 0 }, quality: { level: 2, p: {} }, params: new URLSearchParams(), rng }, draw = (l: any) => { const [x, z] = l.at, y = ground.base(x, z), m = new Mesher(); l.far(m, ctx, y); return { built: m.out(), x, y, z } }
  const places: { folder: string; name?: string; at: number[][] }[] = []; for (const p of Object.keys(models)) { const folder = p.split('/').at(-2)!; try { const m = await models[p](), l = m.each ?? [m.default]; places.push({ folder, ...m.default ? { name: m.default.name } : {}, at: (m.default && !l.includes(m.default) ? [m.default, ...l] : l).map((q: any) => [Math.round(q.at[0] * 10) / 10, Math.round(q.at[1] * 10) / 10, q.r]) }) } catch (e) { warn(`[census] landmark ${folder}:`, String(e)); places.push({ folder, at: [] }) } }
  const t = handOver(towers, await claims(files('ids.ts'), models, ctx.params, draw, warn, known)), b = leftOut(recs as any, await askLandmarks(carry as string[], files('ids.ts'), models, ctx.params, draw, warn, known)); for (const n of [...t.note, ...b.note]) warn('[census]', n)
  return { places, towers: t.gone.sort() as string[], houses: [...b.gone].sort() as string[] }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(await census()))
