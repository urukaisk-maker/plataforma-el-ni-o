#!/usr/bin/env node
// 📊 Informes para clientes — Uso: node scripts/report.js informe.json informe-cliente.html
// Acepta el JSON del auditor (scripts/audit.js) o un JSON con {client, project, scores:{...}, notes}
import { readFile, writeFile } from 'node:fs/promises';

const [input = 'informe.json', output = 'informe-cliente.html'] = process.argv.slice(2);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data;
try { data = JSON.parse(await readFile(input, 'utf8')); }
catch { console.error(`❌ No se pudo leer "${input}". Genera primero un informe con scripts/audit.js`); process.exit(1); }

let client = data.client || 'Cliente', project = data.project || 'Proyecto web', notes = data.notes || '';
let rows = '';
if (Array.isArray(data.results)) {           // formato del auditor
  project = data.results[0]?.file || project;
  rows = data.results.flatMap(r => r.checks.map(c =>
    `<tr><td>${c.ok ? '✅' : '⚠️'}</td><td>${esc(r.file)}: ${esc(c.label)}</td><td>${esc(c.detail || '—')}</td></tr>`)).join('\n');
} else if (data.scores) {                      // formato manual
  rows = Object.entries(data.scores).map(([k, v]) =>
    `<tr><td>📊</td><td>${esc(k)}: ${v}/100</td><td><div class="rbar"><i style="width:${v}%"></i></div></td></tr>`).join('\n');
} else { console.error('❌ Formato no reconocido. Usa el JSON del auditor o {client, project, scores, notes}.'); process.exit(1); }

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Informe ${esc(project)} — Urukais KLick</title>
<style>body{font-family:system-ui;max-width:820px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#221b4d}h1{color:#6d28d9}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:.5rem}.rbar{height:12px;background:#ede9fe;border-radius:99px}.rbar i{display:block;height:100%;background:linear-gradient(90deg,#22d3ee,#ec4899);border-radius:99px}</style></head>
<body>
<h1>📊 Informe de proyecto web</h1>
<p><b>Cliente:</b> ${esc(client)}<br><b>Proyecto:</b> ${esc(project)}<br><b>Fecha:</b> ${new Date().toLocaleDateString('es-ES')}</p>
<table><tr><th></th><th>Comprobación</th><th>Detalle</th></tr>${rows}</table>
${notes ? `<h2>Notas</h2><p>${esc(notes)}</p>` : ''}
<p><small>Generado con Urukais KLick · Manuel Casimiro Carrasco</small></p>
</body></html>`;
await writeFile(output, html);
console.log(`📊 Informe creado: ${output}`);
