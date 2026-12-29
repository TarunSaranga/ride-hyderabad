// The weather over the city: takes the plan of the day (plan.ts), or the one weather the player chose, and moves the shared values in
// core/env.ts towards it. Everything else reads those: sky, haze, wet roads, trees, traffic, people, sound.
import { clamp, ease, smooth } from '../core/geo'
import type { Ctx, System } from '../core/types'
import { prefs, setPref } from '../ui/prefs'
import { weather } from './api'
import { MONTHS, monthOf } from './climate'
import { held, KINDS, sky, weatherAt, type Kind, type Sky } from './plan'
import { Air } from './air'
import { Bolt } from './bolt'
const goal = sky(), past = sky(), now = weather.now
/** Most a value may change in a second, so that nothing jumps however fast the clock runs. */
const PACE: Partial<Record<keyof Sky, number>> = { cloud: 0.022, rain: 0.05, mist: 0.02, fog: 0.03, dust: 0.12, hail: 0.15, storm: 0.15, gloom: 0.04, heat: 0.04, temp: 0.6, windX: 1.3, windZ: 1.3, gusty: 0.2 }
const KEYS = Object.keys(PACE) as (keyof Sky)[]
let C: Ctx | null = null, air: Air | null = null, bolt: Bolt | null = null, hour = -1, told = 0, month = 0, first = 0
const want = (ctx: Ctx, o: Sky, back = 0) => weather.kind === 'live' ? weatherAt(month, first + ctx.env.days, ctx.env.hour - back, o) : held(weather.kind, o)
/** Puts everything where it belongs at once: at the start, after a jump of the clock and for a choice in the menu. */
function snap(ctx: Ctx) {
  const e = ctx.env; Object.assign(now, want(ctx, goal)); let wet = now.rain > 0.05 ? Math.min(1, 0.35 + now.rain) : 0, flood = weather.kind === 'live' ? 0 : smooth(0.6, 0.95, now.rain)
  // How wet the roads are depends on the hours before.
  if (weather.kind === 'live') for (let h = 0.1; h < 3; h += 0.1) { const r = want(ctx, past, h).rain; wet = Math.max(wet, r > 0.05 ? Math.min(1, 0.35 + r) - h / 4 : 0); flood = Math.max(flood, smooth(0.6, 0.95, r) - h / 1.5) }
  e.wet = clamp(wet, 0, 1); e.flood = clamp(flood, 0, 1); write(ctx, 0); ctx.bus.emit('weather', { wet: e.wet })
}
function write(ctx: Ctx, t: number) {
  const e = ctx.env; e.cloud = now.cloud; e.rain = now.rain < 0.02 ? 0 : now.rain; e.mist = now.mist; e.fog = now.fog; e.dust = now.dust; e.hail = now.hail; e.storm = now.storm; e.gloom = now.gloom; e.heat = now.heat
  // Gusts: three slow waves that never fall into step, stronger when the air is unsteady.
  const g = 1 + now.gusty * (0.3 * Math.sin(t * 0.61) + 0.24 * Math.sin(t * 1.37 + 1.3) + 0.16 * Math.sin(t * 2.9 + 0.4)), turn = now.gusty * 0.22 * Math.sin(t * 0.43 + 2), c = Math.cos(turn), s = Math.sin(turn); e.wind.set((now.windX * c - now.windZ * s) * g, (now.windX * s + now.windZ * c) * g)
}
const letGo = () => { if (!weather.on || !C) return; weather.on = false; const e = C.env; e.fog = e.dust = e.hail = e.gloom = e.heat = 0; e.storm = -1; e.flood = 0; e.wind.set(1.6, 0.7) }
const sys: System = {
  name: 'weather', after: ['sky'],
  init(ctx) {
    C = ctx; const p = ctx.params, k = p.get('weather') as Kind | null, m = +(p.get('month') ?? 0), known = (x: string | null): x is Kind => KINDS.some(q => q[0] === x)
    weather.season = prefs.season; weather.kind = known(k) ? k : known(prefs.weather) ? prefs.weather : 'live'; month = weather.month = m >= 1 && m <= 12 ? Math.floor(m) - 1 : monthOf(weather.season)
    // Every real day begins with other weather; ?month=5&day=12 always shows the same.
    first = p.has('month') ? Math.floor(+(p.get('day') ?? 0)) || 0 : Math.floor(Date.now() / 864e5)
    // An address that sets hour, rain and the like is a picture or a measurement: it gets what it asked for and nothing else.
    weather.on = known(k) || m > 0 || !['hour', 'cloud', 'rain', 'wet', 'mist', 'preset', 'fly'].some(q => p.has(q)); weather.hold = letGo
    weather.choose = (kind, season) => { weather.kind = kind; weather.season = season; month = weather.month = monthOf(season); weather.on = true; setPref('weather', kind); setPref('season', season); snap(ctx) }
    air = new Air(ctx); bolt = new Bolt(ctx); hour = ctx.env.hour; if (weather.on) snap(ctx)
  },
  update(dt, ctx) {
    const e = ctx.env
    if (weather.on && !weather.job) {
      const gone = Math.abs(((e.hour - hour + 36) % 24) - 12); want(ctx, goal)
      if (gone > 0.3 && !e.skipping) snap(ctx)
      else if (dt > 0) { const fast = e.skipping ? 12 : 1; for (const k of KEYS) { const most = PACE[k]! * dt * fast, d = goal[k] - now[k]; now[k] += clamp(d * ease(dt * fast, 1.5), -most, most) } write(ctx, ctx.time); warn(ctx) }
    } else if (weather.on) { now.rain = e.rain; now.cloud = e.cloud; e.storm = -1 } // so that the way back starts where the job left the sky
    hour = e.hour; air?.update(dt, ctx); bolt?.update(ctx)
  },
  stats: () => ({ month: month + 1, live: +(weather.on && weather.kind === 'live'), motes: air?.count ?? 0 }),
}
/** The look at the sky that every rider in Hyderabad takes: once for each storm, when its squall arrives. */
function warn(ctx: Ctx) { if (now.dust > 0.12 && now.rain < 0.1 && ctx.time - told > 90 && ctx.player.mode !== 'free' && weather.kind === 'live') { told = ctx.time; ctx.bus.emit('toast', { text: 'Dust on the wind', sub: `A ${MONTHS[month]} storm. The rain is minutes away.` }) } }
export default sys
