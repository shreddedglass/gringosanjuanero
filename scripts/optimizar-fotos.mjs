// Crea versiones livianas (WebP) de cada foto antes de construir el sitio.
// Las fotos originales no se tocan; las copias van a public/_opt/ (no se suben a GitHub).
// Así cualquier foto nueva que subas por Pages CMS también sale optimizada.
import sharp from 'sharp';
import { readdir, stat, mkdir } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';

const CARPETAS = ['public/images/lugares', 'public/images/fotos', 'public/video/lugares'];
const ANCHOS = [640];
let hechas = 0;

async function* fotos(dir) {
  let entradas = [];
  try { entradas = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entradas) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* fotos(p);
    else if (/\.(jpe?g|png)$/i.test(e.name)) yield p;
  }
}

for (const carpeta of CARPETAS) {
  for await (const archivo of fotos(carpeta)) {
    const base = archivo.replace(/^public\//, '').slice(0, -extname(archivo).length);
    const origen = await stat(archivo);
    for (const ancho of ANCHOS) {
      const destino = join('public/_opt', `${base}-${ancho}.webp`);
      try { if ((await stat(destino)).mtimeMs >= origen.mtimeMs) continue; } catch {}
      await mkdir(dirname(destino), { recursive: true });
      await sharp(archivo).rotate().resize({ width: ancho, withoutEnlargement: true }).webp({ quality: 66, effort: 4 }).toFile(destino);
      hechas++;
    }
  }
}
console.log(`[fotos] ${hechas} versiones WebP creadas`);
