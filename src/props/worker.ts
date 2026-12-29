import { makeEverything } from './make'
const post = (m: any, t: Transferable[]) => (self as any).postMessage(m, t)
self.onmessage = async (e: MessageEvent) => { try { const r = await makeEverything(e.data.base, e.data.half, m => post({ made: m }, [m.lib.data.buffer, m.grain.data.buffer] as Transferable[])); post({ pictures: r }, r.atlas instanceof ImageBitmap ? [r.atlas] : []) } catch (err) { post({ error: String((err as Error)?.stack ?? err) }, []) } }
