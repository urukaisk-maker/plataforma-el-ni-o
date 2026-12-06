#!/usr/bin/env node
// 📡 Monitor de sitios — Uso: node scripts/monitor.js sites/sites.json
// Alertas Slack: define SLACK_WEBHOOK_URL en el entorno. El correo está pendiente.
import { readFile, writeFile } from 'node:fs/promises';

const file = process.argv[2] || 'sites/sites.json';
const sites = JSON.parse(await readFile(file, 'utf8'));
const webhook = process.env.SLACK_WEBHOOK_URL;

async function notify(msg) {
  console.log(msg);
  if (!webhook) return;
  await fetch(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: msg }) }).catch(() => {});
}

for (const site of sites) {
  const url = typeof site === 'string' ? site : site.url;
  const name = typeof site === 'string' ? site : (site.name || url);
  const t0 = Date.now();
  try {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'follow' });
    clearTimeout(to);
    const ms = Date.now() - t0;
    const ok = res.status < 400;
    console.log(`${ok ? '🟢' : '🟠'} ${name} — HTTP ${res.status} en ${ms} ms`);
    if (!ok) await notify(`🔴 Urukais KLick: ${name} responde HTTP ${res.status} (${url})`);
  } catch (e) {
    console.log(`🔴 ${name} — SIN RESPUESTA (${e.name}) en ${Date.now() - t0} ms`);
    await notify(`🔴 Urukais KLick: ${name} NO responde (${url})`);
  }
}
await writeFile('monitor-log.json', JSON.stringify({ checkedAt: new Date().toISOString(), sites: sites.length }, null, 2));
console.log('\n✅ Comprobación completada (resumen en monitor-log.json)');
