//     node pipeline/section/solids.ts <x0> <z0> <x1> <z1>
// Prints everything solid that the finished game has inside a box, [[x0, z0, x1, z1, radius, what], ...]: walls, posts and landmarks as their own code makes them (tests/ride-world.ts).
const { loadWorld, tags, TAG0 } = await import('../../tests/ride-world.ts')
const [x0, z0, x1, z1] = process.argv.slice(2).map(Number), S = (await loadWorld()).solids, d = S.data, out: (number | string)[][] = []
for (let i = 0; i < S.count; i++) { const o = i * 10, [, a, b, c, e, r] = d.subarray(o, o + 6); if (Math.max(a, c) < x0 || Math.min(a, c) > x1 || Math.max(b, e) < z0 || Math.min(b, e) > z1) continue; out.push([+a.toFixed(2), +b.toFixed(2), +c.toFixed(2), +e.toFixed(2), +r.toFixed(2), tags[d[o + 8] - TAG0] ?? '']) }
process.stdout.write(JSON.stringify(out))
