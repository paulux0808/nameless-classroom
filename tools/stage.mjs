// Prepares publish/ from dist/ for hosts that serve only web file types and no
// compressed data: the scene goes up as a script holding the plain bytes.
//   node tools/stage.mjs [--from=DIR] [--to=DIR] [--meta=FILE]
//   (defaults: dist/, publish/, build/meta.json)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const from = path.resolve(arg('from', path.join(root, 'dist'))), to = path.resolve(arg('to', path.join(root, 'publish')));
const meta = JSON.parse(fs.readFileSync(path.resolve(arg('meta', path.join(root, 'build/meta.json'))), 'utf8'));
fs.mkdirSync(to, { recursive: true });

const written = [];
const put = (name, data) => {
  fs.writeFileSync(path.join(to, name), data);
  written.push(name);
};
const swap = (text, find, replacement) => {
  if (!text.includes(find)) throw new Error(`index.html: "${find}" not found`);
  return text.replace(find, () => replacement);
};

for (const name of fs.readdirSync(from)) {
  const data = fs.readFileSync(path.join(from, name));
  if (name === 'scene.bin.gz') {
    const url = `data:application/octet-stream;base64,${zlib.gunzipSync(data).toString('base64')}`;
    put('scene.js', `window.NC_EMBED = { 'scene.bin': '${url}' };\nwindow.NC_SCENE = 'scene.bin';\n`);
  } else if (name === 'index.html') {
    let html = data.toString('utf8');
    html = swap(html, `<title>${meta.title}</title>`, `<title>${meta.stageTitle}</title>`);
    html = swap(html, '<script src="app.js"></script>', '<script src="scene.js"></script>\n<script src="app.js"></script>');
    put(name, html);
  } else {
    put(name, data);
  }
}
let total = 0;
for (const name of written.sort()) {
  const bytes = fs.statSync(path.join(to, name)).size;
  total += bytes;
  console.log(`${(bytes / 1024).toFixed(1).padStart(8)} KB  ${name}`);
}
console.log(`${(total / 1024).toFixed(1).padStart(8)} KB  total`);
