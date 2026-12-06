#!/usr/bin/env node
// 🏗️ Generador de proyectos — Uso: node scripts/scaffold.js <landing|portafolio|tienda|blog> <nombre>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [type, name] = process.argv.slice(2);
const TYPES = ['landing', 'portafolio', 'tienda', 'blog'];
if (!TYPES.includes(type) || !name) {
  console.error('Uso: node scripts/scaffold.js <landing|portafolio|tienda|blog> <nombre>');
  process.exit(1);
}
const safe = name.replace(/[^a-zA-Z0-9-_]/g, '-');
const SECTIONS = {
  landing: '<section class="hero"><h1>Título principal</h1><p>La solución del futuro, hoy.</p><a class="btn" href="#contacto">Empezar</a></section>',
  portafolio: '<section class="hero"><h1>Mi portafolio</h1></section><section class="grid"><article>Proyecto Alpha</article><article>Proyecto Beta</article></section>',
  tienda: '<section class="hero"><h1>Tienda del futuro</h1></section><section class="grid"><article>🚀 Cohete KLick — 99 €</article><article>🤖 Robot — 149 €</article></section>',
  blog: '<section class="hero"><h1>Blog del futuro</h1></section><article><h2>Primer post</h2><p>Bienvenido.</p></article>',
};
const files = {
  'index.html': `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe}</title>
<meta name="description" content="Proyecto ${type} generado con Urukais KLick">
<link rel="stylesheet" href="css/styles.css">
</head>
<body>
<header><strong>⚡ ${safe}</strong><nav><a href="#">Inicio</a></nav></header>
<main>
${SECTIONS[type]}
</main>
<footer>© 2026 ${safe} · Hecho con Urukais KLick</footer>
<script src="js/app.js" defer><\/script>
</body>
</html>
`,
  'css/styles.css': `:root{--accent:#22d3ee;--bg:#07051a;--text:#e8e6ff}
body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--text)}
header{display:flex;justify-content:space-between;padding:1rem 1.5rem;border-bottom:1px solid var(--accent)}
nav a{color:var(--accent);text-decoration:none}
main{max-width:960px;margin:0 auto;padding:2rem 1rem}
.hero{text-align:center;padding:3rem 0}
.btn{background:var(--accent);color:#06121f;padding:.7rem 1.4rem;border-radius:999px;text-decoration:none;font-weight:700;display:inline-block}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem}
.grid article{background:#141034;border:1px solid var(--accent);border-radius:14px;padding:1.2rem}
`,
  'js/app.js': `// ⚡ ${safe} — generado por Urukais KLick\nconsole.log('🚀 ${safe} listo');\n`,
  'README.md': `# ${safe}\n\nProyecto **${type}** generado con Urukais KLick.\n\nAbre \`index.html\` en el navegador o sirve la carpeta con \`npx serve .\`.\n`,
  '.gitignore': 'node_modules/\ndist/\n.env.local\n',
};
for (const [rel, content] of Object.entries(files)) {
  const dest = join(safe, rel);
  await mkdir(join(dest, '..'), { recursive: true });
  await writeFile(dest, content);
  console.log('📄', dest);
}
console.log(`\n✅ Proyecto "${safe}" (${type}) creado. Abre ${safe}/index.html`);
