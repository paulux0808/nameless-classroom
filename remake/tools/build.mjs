// One command: textures -> geometry + UVs -> light bake -> encode -> bundle.
//   node tools/build.mjs [--part=p1] [--size=1024] [--sun=32] [--hemi=128] [--no-fonts] [--debug]
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { writeTextures } from './textures.mjs';
import { exportScene } from './export.mjs';
import { encodeLightmap } from './encode.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v === undefined ? true : v];
}));
const size = Number(args.size || 1024), sun = Number(args.sun || 32), hemi = Number(args.hemi || 128);
// each part keeps its room, words and pictures under src/<part>
const part = typeof args.part === 'string' ? args.part : 'p1';
const partDir = path.join(root, 'src', part);
const meta = JSON.parse(fs.readFileSync(path.join(partDir, 'meta.json'), 'utf8'));
const { build: buildRoomScene, ROOM } = await import(path.join(partDir, 'scene/index.mjs'));
const { LIGHTING } = await import(path.join(partDir, 'scene/lighting.mjs'));
const outDir = path.join(root, 'dist'), buildDir = path.join(root, 'build');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(buildDir, { recursive: true });
const t0 = Date.now();
const step = (msg) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${msg}`);

const averages = await writeTextures(outDir);
step('textures');
const scene = await exportScene({ size, outDir, buildDir, lighting: LIGHTING, averages, build: buildRoomScene, room: ROOM });
step(`geometry ${JSON.stringify(scene.stats)}`);

const baker = path.join(buildDir, 'bake');
const source = path.join(root, 'tools/bake/bake.cpp');
if (!fs.existsSync(baker) || fs.statSync(baker).mtimeMs < fs.statSync(source).mtimeMs) {
  execFileSync('g++', ['-O3', '-ffast-math', '-march=native', '-pthread', '-std=c++17', source, '-o', baker], { stdio: 'inherit' });
  step('compiled baker');
}
const input = path.join(buildDir, 'bake_in.bin'), light = path.join(buildDir, 'light.bin');
const stamp = path.join(buildDir, 'light.hash');
const hash = crypto.createHash('sha256').update(fs.readFileSync(input)).update(`${sun}/${hemi}`).update(fs.readFileSync(source)).digest('hex');
if (fs.existsSync(light) && fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8') === hash) {
  step('lighting unchanged, reusing the previous bake');
} else {
  execFileSync(baker, [input, light, String(sun), String(hemi)], { stdio: 'inherit' });
  fs.writeFileSync(stamp, hash);
  step('baked');
}
const info = await encodeLightmap(light, path.join(outDir, 'light.webp'));
step(`lightmap ${JSON.stringify(info)}`);
const sizes = scene.write({ range: info.range });
step(`scene.bin ${(sizes.bytes / 1024).toFixed(0)} KB, gzipped ${(sizes.gzip / 1024).toFixed(0)} KB`);

await esbuild.build({
  entryPoints: [path.join(partDir, 'main.js')],
  bundle: true, minify: !args.debug, format: 'iife', target: ['es2020'],
  outfile: path.join(outDir, 'app.js'), legalComments: 'eof', logLevel: 'warning',
});
fs.copyFileSync(path.join(root, 'web/style.css'), path.join(outDir, 'style.css'));
const page = fs.readFileSync(path.join(root, 'web/index.html'), 'utf8')
  .replace(/\{\{(\w+)\}\}/g, (all, key) => meta[key] ?? all);
if (page.includes('{{')) throw new Error('index.html: a placeholder has no value in meta.json');
fs.writeFileSync(path.join(outDir, 'index.html'), page);
fs.writeFileSync(path.join(buildDir, 'meta.json'), JSON.stringify(meta));
if (!args['no-fonts']) execFileSync('python3', ['-I', path.join(root, 'tools/fonts.py'), part], { stdio: 'inherit' });
step(`bundle ${(fs.statSync(path.join(outDir, 'app.js')).size / 1024).toFixed(0)} KB`);
