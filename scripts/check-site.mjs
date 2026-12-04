import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';
import assert from 'node:assert/strict';

const output = resolve('dist');
const files = [];
function walk(directory) { for (const item of readdirSync(directory, { withFileTypes: true })) { const path = join(directory, item.name); if (item.isDirectory()) walk(path); else files.push(path); } }
walk(output);
let links = 0;
const htmlFiles = files.filter(file => extname(file) === '.html');
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `One main heading required: ${file}`);
  assert.ok(html.includes('<meta name="description"'), `Description missing: ${file}`);
  assert.ok(!html.includes('Hongjie Lin'), `Wrong display name: ${file}`);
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
}
assert.equal(htmlFiles.length, 12, 'Expected 11 pages and one 404 page');
const css = readFileSync(join(output, 'assets/styles.css'), 'utf8');
for (const [, href] of css.matchAll(/url\(['"]?\.\/([^)'"\s]+)['"]?\)/g)) assert.ok(existsSync(join(output, 'assets', href)), `Font missing: ${href}`);
console.log(`Site checks passed: ${htmlFiles.length} HTML documents, ${links} local links/assets, unique IDs and matching accessibility controls.`);
