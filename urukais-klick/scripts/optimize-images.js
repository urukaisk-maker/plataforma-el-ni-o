#!/usr/bin/env node
// 🖼️ Optimizador de imágenes (usa sharp) — Uso: node scripts/optimize-images.js <entrada> <salida>
// Requiere: npm install sharp
import { readdir, mkdir, stat } from 'node:fs/promises';
import { join, extname, basename, parse } from 'node:path';

const [input = 'assets/img', output = 'dist/img'] = process.argv.slice(2);
let sharp;
try { sharp = (await import('sharp')).default; }
catch {
  console.error('❌ Falta "sharp". Instálalo con:\n\n  npm install sharp\n');
  process.exit(1);
}
const EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff'];
async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p));
    else if (EXTS.includes(extname(e.name).toLowerCase())) out.push(p);
  }
  return out;
}
await mkdir(output, { recursive: true });
const files = await walk(input);
if (!files.length) { console.error(`⚠️ Sin imágenes en "${input}". Coloca originales en assets/img/`); process.exit(1); }
let savedTotal = 0;
for (const f of files) {
  const dest = join(output, parse(basename(f)).name + '.webp');
  await sharp(f).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
  const before = (await stat(f)).size, after = (await stat(dest)).size;
  savedTotal += before - after;
  console.log(`🖼️ ${f}  ${(before/1024).toFixed(0)} KB → ${(after/1024).toFixed(0)} KB  ${dest}`);
}
console.log(`\n✅ ${files.length} imagen(es) optimizadas. Ahorro total: ${(savedTotal/1024).toFixed(0)} KB`);
