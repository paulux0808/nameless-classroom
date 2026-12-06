// Build figures with the real geometry code and write them where tools/figview/ can show them.
//   node tools/figview.mjs --entry=src/p2/lineup.mjs --painters=src/p2/lineup.paint.js [--out=build/figview]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';
import { Builder } from '../src/kit/builder.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const out = path.resolve(root, args.out || 'build/figview');
fs.mkdirSync(out, { recursive: true });
const t0 = Date.now();
const mod = await import(pathToFileURL(path.resolve(root, args.entry)).href);
const b = new Builder(7);
mod.build(b);
const art = b.packArt(2048);
let floats = 0;
for (const p of b.parts) floats += p.geom.attributes.position.count * 11;
const bin = new Float32Array(floats);
let o = 0;
const parts = [];
for (const p of b.parts) {
  const g = p.geom, n = g.attributes.position.count;
  for (const key of ['position', 'normal', 'color']) { bin.set(g.attributes[key].array, o); o += n * 3; }
  if (g.attributes.uv) bin.set(g.attributes.uv.array, o);
  o += n * 2;
  parts.push({ mat: p.mat, n, group: p.group });
}
fs.writeFileSync(path.join(out, 'scene.bin'), Buffer.from(bin.buffer));
fs.writeFileSync(path.join(out, 'scene.json'), JSON.stringify({ parts, art, groups: b.groups }));
fs.copyFileSync(path.join(root, 'tools/figview/index.html'), path.join(out, 'index.html'));
await esbuild.build({
  entryPoints: [path.join(root, 'tools/figview/main.js')], bundle: true, format: 'esm', outfile: path.join(out, 'app.js'), logLevel: 'warning',
  plugins: [{ name: 'painters', setup(build) { build.onResolve({ filter: /^\.\/painters\.js$/ }, () => ({ path: path.resolve(root, args.painters) })); } }],
});
const tris = b.parts.reduce((s, p) => s + p.geom.attributes.position.count / 3, 0);
console.log(`figview: ${b.parts.length} parts, ${tris} triangles, art ${art.width}x${art.height}, ${((Date.now() - t0) / 1000).toFixed(1)}s`);
