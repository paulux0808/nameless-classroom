// Asset loading. Works with plain files (GitHub Pages) or an inlined bundle
// (window.NC_EMBED maps file names to data URLs for the single-file build).
const embed = typeof window !== 'undefined' ? window.NC_EMBED : null;

export function urlOf(name) {
  return (embed && embed[name]) || name;
}

function decodeDataUrl(url) {
  const bin = atob(url.slice(url.indexOf(',') + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function bytesOf(name) {
  if (embed && embed[name]) return decodeDataUrl(embed[name]);
  const res = await fetch(name);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}

async function inflate(bytes) {
  // some hosts already undo the compression, so look at the magic number
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
  if (typeof DecompressionStream === 'undefined') throw new Error('이 브라우저는 너무 오래됐어요. 브라우저를 업데이트해 주세요.');
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function loadScene() {
  // a host that will not take compressed files sets NC_SCENE to the plain one
  const data = await inflate(await bytesOf(window.NC_SCENE || 'scene.bin.gz'));
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (view.getUint32(0, true) !== 0x3153434e) throw new Error('scene.bin: unknown format');
  const jsonLength = view.getUint32(4, true);
  const manifest = JSON.parse(new TextDecoder().decode(data.subarray(8, 8 + jsonLength)));
  return { manifest, blob: data.slice(8 + jsonLength).buffer };
}

export function loadImage(name) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`${name}: 그림을 불러오지 못했어요`));
    img.src = urlOf(name);
  });
}

const KOREAN = 'U+1100-11FF, U+3130-318F, U+AC00-D7AF';
const LATIN = 'U+0000-00FF, U+2000-206F, U+2212';
const FACES = [
  ['NC Batang', 'batang-400', '400'],
  ['NC Batang', 'batang-700', '700'],
  ['NC Dodum', 'dodum-400', '400'],
];

/** A missing font is not fatal: the page falls back to system fonts. */
export async function loadFonts() {
  const jobs = [];
  for (const [family, file, weight] of FACES) {
    for (const [part, unicodeRange] of [['ko', KOREAN], ['latin', LATIN]]) {
      const face = new FontFace(family, `url(${urlOf(`${file}-${part}.woff2`)})`, { weight, unicodeRange });
      jobs.push(face.load().then((f) => document.fonts.add(f)).catch((err) => console.warn('font', file, part, err)));
    }
  }
  await Promise.all(jobs);
}
