import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, relative } from 'node:path';
import assert from 'node:assert/strict';
import { routeForEntry } from '../src/router-logic.mjs';

const output = resolve('dist');
const files = [];
function walk(directory) { for (const item of readdirSync(directory, { withFileTypes: true })) { const path = join(directory, item.name); if (item.isDirectory()) walk(path); else files.push(path); } }
walk(output);
let links = 0;
const htmlFiles = files.filter(file => extname(file) === '.html');
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const views = [...html.matchAll(/<section class="app-view [^"]*"[^>]*>/g)].map(match => match[0]);
  assert.equal(views.length, 12, `Every route must be available without a second document load: ${file}`);
  assert.equal(views.filter(view => !/\bhidden\b/.test(view)).length, 1, `Exactly one view must be initially visible: ${file}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, views.length, `Each view requires one main heading: ${file}`);
  const initial = views.find(view => !/\bhidden\b/.test(view));
  const expectedPath = routeForEntry(relative(output, file));
  assert.ok(initial.includes(`data-route="${expectedPath}"`), `Deep link has the wrong initial view: ${file}`);
  assert.ok(html.includes('<meta name="description"'), `Description missing: ${file}`);
  assert.ok(!html.includes('Hongjie Lin'), `Wrong display name: ${file}`);
  assert.ok(!/(?:mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i.test(html), `Private contact information must not appear in published HTML: ${file}`);
  assert.ok(!html.includes('loading="lazy"'), `View assets must load with the initial document: ${file}`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, `Duplicate element IDs: ${file}`);
  for (const [, href] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    if (!href.startsWith('/')) continue;
    const target = join(output, href.split(/[?#]/)[0]);
    assert.ok(existsSync(target), `Missing local target ${href} in ${file}`);
    if (statSync(target).isDirectory()) assert.ok(existsSync(join(target, 'index.html')), `Directory has no page: ${href}`);
    links += 1;
  }
  for (const [, id] of html.matchAll(/aria-controls="([^"]+)"/g)) assert.ok(ids.includes(id), `Missing controlled element ${id}`);
  for (const [, id] of html.matchAll(/aria-labelledby="([^"]+)"/g)) assert.ok(ids.includes(id), `Missing accessible label ${id}`);
}
assert.equal(htmlFiles.length, 12, 'Expected 11 pages and one 404 page');
const css = readFileSync(join(output, 'assets/styles.css'), 'utf8');
for (const [, href] of css.matchAll(/url\(['"]?\.\/([^)'"\s]+)['"]?\)/g)) assert.ok(existsSync(join(output, 'assets', href)), `Missing stylesheet asset: ${href}`);
for (const file of files.filter(file => extname(file) === '.mjs')) {
  const script = readFileSync(file, 'utf8');
  assert.ok(!/(?:mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i.test(script), `Private contact information must not appear in published modules: ${file}`);
  for (const [, path] of script.matchAll(/(?:from\s+|import\s*)['"](\.[^'"]+)['"]/g)) {
    assert.ok(existsSync(resolve(file, '..', path)), `Missing module ${path} imported by ${file}`);
  }
}
console.log(`Site checks passed: ${htmlFiles.length} entry documents, 12 instant views per document, ${links} local targets, unique IDs, accessibility references, module imports, and contact-privacy checks.`);
