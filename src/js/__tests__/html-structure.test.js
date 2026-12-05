/**
 * Test de regresión: estructura HTML de las páginas raíz.
 *
 * Comprueba que las etiquetas <div> están balanceadas en todos los
 * ficheros .html de la raíz del proyecto (ignorando el contenido de
 * <script> y <style>, que puede contener literales '<div>' o '</div>').
 *
 * Esto previene el bug histórico de '</div>' sueltos que rompían el
 * parseo de 17 páginas.
 */

import { readFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(__dirname, '../../..');

function quitarBloquesScriptStyle(html) {
  return html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');
}

function balanceDivs(html) {
  const limpio = quitarBloquesScriptStyle(html);
  const aperturas = (limpio.match(/<div\b[^>]*>/g) || []).length;
  const cierres = (limpio.match(/<\/div>/g) || []).length;
  return aperturas - cierres;
}

const paginas = readdirSync(RAIZ)
  .filter(f => f.endsWith('.html'))
  .sort();

describe('Estructura HTML de las páginas', () => {
  test('hay páginas HTML en la raíz', () => {
    expect(paginas.length).toBeGreaterThan(0);
  });

  test.each(paginas)('%s tiene <div> balanceados', pagina => {
    const html = readFileSync(resolve(RAIZ, pagina), 'utf8');
    expect(balanceDivs(html)).toBe(0);
  });

  test.each(paginas)('%s tiene <!doctype html> y etiquetas básicas', pagina => {
    const html = readFileSync(resolve(RAIZ, pagina), 'utf8');
    expect(html.toLowerCase()).toMatch(/<!doctype html>/);
    expect(html.toLowerCase()).toMatch(/<html\b/);
    expect(html.toLowerCase()).toMatch(/<\/html>/);
    expect(html.toLowerCase()).toMatch(/<body\b/);
    expect(html.toLowerCase()).toMatch(/<\/body>/);
  });
});
