// node --test tests/weather.test.ts : does a year of the game's weather look like a year in Hyderabad?
import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
registerHooks({ resolve: (id, ctx, next) => { try { return next(id, ctx) } catch (e) { if (id.startsWith('.')) return next(id + '.ts', ctx); throw e } } })
const { CLIMATE, DAYLIGHT, LENGTH, monthOf } = await import('../src/weather/climate.ts'), { dayOf, held, KINDS, sky, weatherAt, tempAt } = await import('../src/weather/plan.ts'), { Env, rainLoss, rainOf, rainRate } = await import('../src/core/env.ts')
const near = (a: number, b: number, part: number, what: string) => assert.ok(Math.abs(a - b) <= part * b, `${what}: ${a.toFixed(2)}, measured ${b}`)
const DAYS = 6000
test('rain in millimetres and rainy days of every month come out as measured', () => {
  CLIMATE.forEach((c, m) => { let mm = 0, days = 0; for (let d = 1; d <= DAYS; d++) { const v = dayOf(m, d).mm; mm += v; days += +(v >= 2.5) } near(days / DAYS * LENGTH[m]!, c.days, 0.25, `rainy days, month ${m + 1}`); near(mm / DAYS * LENGTH[m]!, c.mm, 0.3, `rain, month ${m + 1}`) })
})
test('what falls hour by hour adds up to the rain of the day', () => {
  const o = sky(); let fell = 0, drawn = 0; for (let d = 1; d <= 400; d++) { drawn += dayOf(7, d).mm; for (let h = 0; h < 24; h += 0.02) fell += rainRate(weatherAt(7, d, h, o).rain) * 0.02 } near(fell, drawn, 0.08, 'August')
})
test('sunshine: the sky is closed about as often as the sun is missing', () => {
  const o = sky(); for (const m of [0, 4, 7, 9]) { let open = 0, n = 0; for (let d = 1; d <= 600; d++) for (let h = 7; h < 18; h += 0.5) { n++; open += +(weatherAt(m, d, h, o).cloud < 0.62) } near(open / n, CLIMATE[m]!.sun / LENGTH[m]! / DAYLIGHT[m]!, 0.2, `month ${m + 1}`) }
})
test('storms break in the afternoon and evening, dust comes before the rain and only in the dry months, hail never in the monsoon', () => {
  const o = sky(); for (const m of [4, 7]) { let late = 0, n = 0, dust = 0, hail = 0; for (let d = 1; d <= 3000; d++) for (const s of dayOf(m, d).spells) { if (s.kind !== 'storm') continue; n++; late += +(s.at > 14 && s.at < 22); weatherAt(m, d, s.at - 0.12, o); dust += +(o.dust > 0.2 && o.rain < 0.3); hail += +s.hail } assert.ok(n > 50 && late / n > 0.75, `${late} of ${n}`); if (m === 4) assert.ok(dust > n * 0.7 && hail > 0); else assert.equal(dust + hail, 0) }
})
test('fog only on winter mornings; heat only in spring and summer; the monsoon blows from the west', () => {
  const o = sky(), fog = [] as number[], heat = [] as number[]; for (let m = 0; m < 12; m++) { let f = 0, h = 0; for (let d = 1; d <= 400; d++) { f += +(weatherAt(m, d, 6.8, o).fog > 0.3); weatherAt(m, d, 14.5, o); h += +(o.heat > 0.4); assert.equal(o.fog, 0) } fog.push(f); heat.push(h) }
  assert.ok(fog[0]! > 20 && fog[11]! > 20); assert.equal(fog[4]! + fog[6]! + fog[7]!, 0); assert.ok(heat[4]! > 100); assert.equal(heat[0]! + heat[7]! + heat[11]!, 0)
  let x = 0, z = 0; for (let d = 1; d <= 200; d++) { weatherAt(6, d, 12, o); x += o.windX; z += o.windZ } assert.ok(x > 0 && Math.abs(z) < x * 0.5)
})
test('nothing jumps within a minute, over midnight too, and all values stay in range', () => {
  const a = sky(), b = sky(); for (const m of [0, 3, 4, 6, 9]) for (let d = 1; d <= 60; d++) for (let h = 0; h < 24; h += 1 / 60) { weatherAt(m, d, h, a); h + 1 / 60 >= 24 ? weatherAt(m, d + 1, h + 1 / 60 - 24, b) : weatherAt(m, d, h + 1 / 60, b)
    for (const k of ['cloud', 'mist', 'fog', 'gloom', 'heat', 'storm', 'dust', 'hail', 'rain'] as const) { assert.ok(a[k] >= 0 && a[k] <= 1, `${k} ${a[k]}`); assert.ok(Math.abs(a[k] - b[k]) < (k === 'hail' || k === 'dust' ? 0.62 : k === 'rain' ? 0.55 : 0.3), `${k} month ${m + 1} day ${d} hour ${h.toFixed(2)}: ${a[k]} to ${b[k]}`) } assert.ok(Math.abs(a.temp - b.temp) < 1.2, `temperature ${a.temp} ${b.temp}`) }
})
test('temperature follows the mean daily curve', () => { CLIMATE.forEach((c, m) => { let hi = -99, lo = 99; for (let h = 0; h < 24; h += 0.1) { const t = tempAt(m, h); hi = Math.max(hi, t); lo = Math.min(lo, t) } assert.ok(Math.abs(hi - c.hi) < 0.3 && Math.abs(lo - c.lo) < 0.3, `month ${m + 1}: ${lo} ${hi}`) }) })
test('rain takes the sight it takes in life', () => { assert.ok(Math.abs(rainRate(rainOf(30)) - 30) < 1e-6); const see = (r: number) => 3.91 / rainLoss(r); assert.ok(see(1) > 600 && see(1) < 900); assert.ok(see(0.3) > 8000) })
test('without the weather system nothing changes, and a flood comes with a cloudburst and runs off', () => {
  const e = new Env(); e.set({ hour: 15 }); e.update(0, 0); assert.deepEqual(e.tone, [1, 1, 1]); assert.equal(e.u.fog.value + e.u.dust.value + e.u.flood.value + e.u.heat.value, 0)
  const run = (s: number) => { for (let t = 0; t < s; t += 0.1) e.update(0.1, t) }; e.set({ rain: 0.5, cloud: 0.9 }); run(120); assert.equal(e.flood, 0); e.set({ rain: 1 }); run(80); assert.ok(e.flood > 0.9); e.set({ rain: 0 }); run(230); assert.equal(e.flood, 0)
})
test('every choice of the menu is complete, and the month is the one in Hyderabad', () => {
  for (const [k] of KINDS) if (k !== 'live') { const o = held(k, sky()); for (const v of Object.values(o)) assert.ok(Number.isFinite(v)) } assert.equal(held('clear', sky()).rain, 0)
  assert.equal(monthOf('now', Date.UTC(2026, 5, 30, 19, 0)), 6); assert.equal(monthOf('now', Date.UTC(2026, 11, 29, 12)), 11); assert.equal(monthOf('monsoon'), 7)
})
