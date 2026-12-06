#!/usr/bin/env node
// 🔍 Auditor de calidad — Uso: node scripts/audit.js <carpeta> --out informe
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';

const args = process.argv.slice(2);
const folder = args.find(a => !a.startsWith('--')) || '.';
const outIdx = args.indexOf('--out');
const outDir = outIdx >= 0 ? args[outIdx + 1] : 'informe';

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const out = [];
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await htmlFiles(p));
    else if (['.html', '.htm'].includes(extname(e.name))) out.push(p);
  }
  return out;
}

function auditHtml(html, file) {
  const checks = [];
  const add = (ok, label, detail = '') => checks.push({ ok, label, detail });
  const has = re => re.test(html);
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] || '';
  add(title.trim().length >= 10, 'Título de página', title || 'Falta <title>');
  const desc = html.match(/name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] || '';
  add(desc.length >= 50, 'Meta description', desc ? `${desc.length} caracteres` : 'Falta meta description');
  add(has(/<html[^>]+lang=/i), 'Idioma declarado (lang)');
  add(has(/name=["']viewport["']/i), 'Viewport responsive');
  add(has(/charset=/i), 'Charset declarado');
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  const sinAlt = imgs.filter(t => !/\balt=/i.test(t));
  add(sinAlt.length === 0, `Imágenes con alt (${imgs.length})`, sinAlt.length ? `${sinAlt.length} sin alt` : '');
  const h1 = (html.match(/<h1\b/gi) || []).length;
  add(h1 === 1, `Un único <h1> (${h1})`);
  const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']*)["']/gi)].map(m => m[1]);
  const vacios = links.filter(h => h === '#' || h === '');
  add(vacios.length === 0, `Enlaces útiles (${links.length})`, vacios.length ? `${vacios.length} con href="#"` : '');
  add(has(/<header/i) && has(/<main/i) && has(/<footer/i), 'Estructura semántica header/main/footer');
  add(has(/rel=["']icon["']/i), 'Favicon configurado');
  const score = Math.round(checks.filter(c => c.ok).length / checks.length * 100);
  return { file, score, checks, bytes: Buffer.byteLength(html) };
}

const files = await htmlFiles(folder);
if (!files.length) { console.error(`⚠️ No se encontraron .html en "${folder}"`); process.exit(1); }
const results = [];
for (const f of files) results.push(auditHtml(await readFile(f, 'utf8'), f));

await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, 'informe.json'), JSON.stringify({ date: new Date().toISOString(), results }, null, 2));
const rows = results.flatMap(r => r.checks.map(c =>
  `<tr><td>${r.file} (${r.score})</td><td>${c.ok ? '✅' : '⚠️'}</td><td>${c.label}</td><td>${c.detail || '—'}</td></tr>`)).join('\n');
await writeFile(join(outDir, 'informe.html'), `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Informe Urukais KLick</title><style>body{font-family:system-ui;max-width:900px;margin:2rem auto;padding:0 1rem}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:.5rem}</style></head><body><h1>🔍 Informe de auditoría — Urukais KLick</h1><table><tr><th>Archivo</th><th></th><th>Comprobación</th><th>Detalle</th></tr>${rows}</table><p><i>Heurísticas básicas: no sustituye a Lighthouse.</i></p></body></html>`);

for (const r of results) console.log(`${r.score >= 80 ? '🟢' : r.score >= 50 ? '🟠' : '🔴'} ${r.score}/100  ${r.file}`);
console.log(`\n✅ Informe guardado en ${outDir}/informe.json y ${outDir}/informe.html`);
