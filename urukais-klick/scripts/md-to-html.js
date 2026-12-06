#!/usr/bin/env node
// ✍️ Gestor de contenido — Uso: node scripts/md-to-html.js <carpeta-md> <salida>
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, parse, extname } from 'node:path';

const [input = 'contenido', output = 'dist'] = process.argv.slice(2);
const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(s) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
function mdToHtml(md) {
  let html = '', inList = false, inCode = false, buf = [];
  for (const line of md.split('\n')) {
    if (line.trim().startsWith('```')) {
      if (inCode) { html += '<pre>' + esc(buf.join('\n')) + '</pre>'; buf = []; inCode = false; } else inCode = true;
      continue;
    }
    if (inCode) { buf.push(line); continue; }
    if (/^\s*[-*+] /.test(line)) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + inline(line.replace(/^\s*[-*+] /, '')) + '</li>'; continue; }
    if (inList) { html += '</ul>'; inList = false; }
    if (/^### /.test(line)) html += '<h3>' + inline(line.slice(4)) + '</h3>';
    else if (/^## /.test(line)) html += '<h2>' + inline(line.slice(3)) + '</h2>';
    else if (/^# /.test(line)) html += '<h1>' + inline(line.slice(2)) + '</h1>';
    else if (/^> /.test(line)) html += '<blockquote>' + inline(line.slice(2)) + '</blockquote>';
    else if (/^---+$/.test(line.trim())) html += '<hr>';
    else if (line.trim()) html += '<p>' + inline(line) + '</p>';
  }
  if (inList) html += '</ul>';
  if (inCode) html += '<pre>' + esc(buf.join('\n')) + '</pre>';
  return html;
}
const page = (title, body) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>body{font-family:system-ui;max-width:760px;margin:2rem auto;padding:0 1rem;line-height:1.65;color:#221b4d;background:#f5f3ff}h1{border-bottom:3px solid #ec4899}h2{color:#6d28d9}blockquote{border-left:4px solid #06b6d4;background:#ecfeff;padding:.4rem 1rem}code{background:#ede9fe;padding:.1em .3em;border-radius:5px}pre{background:#1e1b4b;color:#a5f3fc;padding:1rem;border-radius:10px;overflow:auto}</style></head>
<body><main>${body}</main><footer><small>Generado con Urukais KLick</small></footer></body></html>`;

await mkdir(output, { recursive: true });
const files = (await readdir(input).catch(() => [])).filter(f => extname(f).toLowerCase() === '.md');
if (!files.length) { console.error(`⚠️ Sin archivos .md en "${input}". Crea la carpeta con tus textos.`); process.exit(1); }
for (const f of files) {
  const md = await readFile(join(input, f), 'utf8');
  const title = md.match(/^# (.+)$/m)?.[1] || parse(f).name;
  const dest = join(output, parse(f).name + '.html');
  await writeFile(dest, page(title, mdToHtml(md)));
  console.log('✍️', f, '→', dest);
}
console.log(`\n✅ ${files.length} página(s) generadas en ${output}/`);
