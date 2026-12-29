// Unpacks the three photographed skies and makes one picture of them (photo-pack.ts) beside the game; at the larger size that is some 60 MB of pixels and most of a second, which no frame could take.
import { pack, type Pixels } from './photo-pack'
const me = self as unknown as { onmessage: (e: MessageEvent<Blob[]>) => void; postMessage(v: unknown, t?: Transferable[]): void }
const open = async (b: Blob): Promise<Pixels> => {
  const i = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), w = i.width, h = i.height / 2, c = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0); i.close(); return c.getImageData(0, 0, w, h)
}
me.onmessage = async e => { try { const p: Pixels[] = []; for (const b of e.data) p.push(await open(b)); const data = pack(p[0]!, p[1]!, p[2]!); me.postMessage({ data, width: p[0]!.width, height: p[0]!.height }, [data.buffer]) } catch (err) { me.postMessage({ error: String(err) }) } }
