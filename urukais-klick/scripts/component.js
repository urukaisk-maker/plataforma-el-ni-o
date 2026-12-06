#!/usr/bin/env node
// 🧩 Generador de componentes — Uso: node scripts/component.js <NombrePascalCase>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const name = process.argv[2];
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
  console.error('Uso: node scripts/component.js <NombrePascalCase>   (ej.: TarjetaProducto)');
  process.exit(1);
}
const cls = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const dir = join('components', name);
await mkdir(dir, { recursive: true });
await writeFile(join(dir, `${name}.html`), `<article class="${cls}">\n  <h3>Título</h3>\n  <p>Texto del componente ${name}.</p>\n  <button>Acción</button>\n</article>\n`);
await writeFile(join(dir, `${cls}.css`), `.${cls}{font-family:system-ui,sans-serif;background:#141034;color:#e8e6ff;border:1px solid #22d3ee;border-radius:16px;padding:1.2rem}\n.${cls} button{background:linear-gradient(90deg,#22d3ee,#f472b6);border:0;border-radius:999px;padding:.55rem 1.1rem;font-weight:700;cursor:pointer}\n`);
await writeFile(join(dir, `${name}.js`), `// ${name} — generado por Urukais KLick\ndocument.querySelector('.${cls}')?.addEventListener('click', () => console.log('⚡ ${name} pulsado'));\n`);
console.log(`🧩 Componente creado en ${dir}/ (${name}.html, ${cls}.css, ${name}.js)`);
