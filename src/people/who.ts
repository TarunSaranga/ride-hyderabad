// ?who=1 : a card over the people near by that says who they are: walk, errand, traits, what they do now and what they remember of the player.
// For looking at characters while riding; loaded only when it is asked for.
import { Vector3 } from 'three/webgpu'
import type { Ctx } from '../core/types'
import { AIM_NAMES, TRAITS, WAY_NAMES } from './character'
import { ROLE } from './day'
import { ACT, ST, type Crowd } from './sim'
const MANY = 6, FAR = 17, NAMES = ['nerve', 'temper', 'heart', 'curious', 'talkative', 'haste']
const ROLES = Object.fromEntries(Object.entries(ROLE).map(([k, v]) => [v, k.toLowerCase()]))
const DOES: Record<number, string> = { [ST.WALK]: 'walks', [ST.PATH]: 'goes somewhere', [ST.WAIT]: 'waits at the kerb', [ST.DODGE]: 'jumps aside', [ST.FALL]: 'falls', [ST.HELP]: 'helps', [ST.SCATTER]: 'runs away', [ST.FOLLOW]: 'goes with a friend', [ST.ROW]: 'argues' }
const STANDS: Record<number, string> = { [ACT.GREET]: 'has met a friend', [ACT.GAWK]: 'looks at the fall', [ACT.CIRCLE]: 'chats', [ACT.VENDOR]: 'sells', [ACT.GUARD]: 'keeps watch', [ACT.STAND]: 'stands', [ACT.CHAI]: 'drinks tea', [ACT.PHONE]: 'looks at the phone', [ACT.CALL]: 'is on the phone', [ACT.BUS]: 'waits for the bus', [ACT.CAB]: 'waits for a cab', [ACT.SIT]: 'sits', [ACT.SELFIE]: 'takes a photo', [ACT.LEAN]: 'leans on the rail', [ACT.SWEEP]: 'sweeps', [ACT.SHELTER]: 'waits for the rain to stop', [ACT.CUSTOMER]: 'buys something', [ACT.QUEUE]: 'queues', [ACT.EAT]: 'eats', [ACT.MILK]: 'delivers milk', [ACT.KERB]: 'wants to cross' }
/** What the card says about person i, as lines of text. Pure. */
export function card(c: Crowd, i: number): { head: string; lines: string[]; traits: number[] } {
  const at = c.st[i] === ST.AT, does = at ? STANDS[c.act[i]] ?? 'stands' : DOES[c.st[i]] ?? '', own = c.regular[i] ? 'belongs here' : c.st[i] === ST.FOLLOW || c.child[i] ? '' : c.role[i] === ROLE.JOGGER ? 'out for a run' : c.role[i] === ROLE.SWEEPER ? 'at work' : AIM_NAMES[c.aim[i]] + (c.tardy[i] ? ', late' : ''), G = c.grudge[i]
  return { head: `${c.child[i] ? 'child' : ROLES[c.role[i]] ?? '?'}, ${WAY_NAMES[c.way[i]]}`, lines: [own, does, G > .1 ? `angry with you: ${G.toFixed(1)}` : G < -.1 ? `likes you: ${(-G).toFixed(1)}` : ''].filter(Boolean), traits: [...c.nature.subarray(i * TRAITS, i * TRAITS + TRAITS)] }
}
export function who(ctx: Ctx, c: Crowd) {
  const root = document.createElement('div'), v = new Vector3(), boxes = Array.from({ length: MANY }, () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;padding:4px 7px;border-radius:6px;background:rgba(12,16,20,.78);color:#f3efe6;font:500 11px/1.35 Anek,system-ui,sans-serif;white-space:nowrap;display:none'; root.append(d); return d })
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden'; document.body.append(root); let next = 0; const shown: number[] = []
  return () => {
    const K = ctx.camera; if (c.time >= next || c.time < next - 1) { next = c.time + .25; shown.length = 0; const near = Array.from({ length: c.max }, (_, i) => i).filter(i => c.st[i] && c.fade[i] > .5 && Math.hypot(c.x[i] - K.position.x, c.z[i] - K.position.z) < FAR && v.set(c.x[i], c.y[i] + 1, c.z[i]).project(K).z < 1 && Math.abs(v.x) < .95).sort((a, b) => Math.hypot(c.x[a] - K.position.x, c.z[a] - K.position.z) - Math.hypot(c.x[b] - K.position.x, c.z[b] - K.position.z)); shown.push(...near.slice(0, MANY)) }
    const used: number[][] = []; boxes.forEach((d, k) => { const i = shown[k]; if (i === undefined || !c.st[i]) { d.style.display = 'none'; return } v.set(c.x[i], c.y[i] + 1.9 * c.tall[i], c.z[i]).project(K); const X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; if (v.z > 1 || used.some(u => Math.abs(u[0] - X) < 112 && Math.abs(u[1] - Y) < 122) /* no card over another: the nearer one counts */) { d.style.display = 'none'; return } used.push([X, Y])
      const q = card(c, i); d.innerHTML = `<b style="font-weight:650">${q.head}</b><br>${q.lines.join('<br>')}<div style="display:grid;grid-template-columns:auto 1fr;gap:0 6px;align-items:center;margin-top:2px">${q.traits.map((t, n) => `<span style="font-size:9px;line-height:1.15;opacity:.8">${NAMES[n]}</span><i style="display:block;width:${Math.round(t * 46)}px;height:3px;background:hsl(${n * 58 + 20} 70% 62%)"></i>`).join('')}</div>`
      d.style.display = 'block'; d.style.transform = `translate(${Math.round(X)}px,${Math.round(Y)}px) translate(-50%,-100%)` })
  }
}
