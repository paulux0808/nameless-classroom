// Paint a part's pictures into canvases and photograph them: node tools/artview.mjs src/p3/art.js OUTDIR key[,key...]
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const [entry, out, keys] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', globalName: 'ART', outfile: path.join(out, 'art.js'), logLevel: 'error' });
fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html><body style="margin:0;background:#888"><script src="art.js"></script>');
console.log('keys', keys);
