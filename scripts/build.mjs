import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { projects } from '../src/data.mjs';
import { escapeHtml as e } from '../src/logic.mjs';
import { layout, homePage, workPage, casePage, experiencePage, aboutPage, labPage, contactPage, creditsPage, notFoundPage } from './page-templates.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(join(root, 'src'), output, { recursive: true });
if (existsSync(join(root, 'credits'))) cpSync(join(root, 'credits'), join(output, 'licenses'), { recursive: true });
const pages = [
  ['', 'Kevin Lin — Engineering for the real world', 'AI, backend, data and cloud engineering. Kevin Lin’s experience across Amazon, Workday, GuideStone and Rutgers.', '', homePage],
  ['work', 'Selected Work — Kevin Lin', 'Case studies in enterprise AI, event-driven integrations, order systems and financial-platform modernization.', 'work', workPage],
  ['experience', 'Experience — Kevin Lin', 'A decade of software engineering across Amazon, Workday and GuideStone Financial Resources.', 'experience', experiencePage],
  ['about', 'About Kevin Lin', 'Meet Kevin Lin: senior software engineer, Rutgers graduate and hands-on systems thinker.', 'about', aboutPage],
  ['lab', 'The Engineering Lab — Kevin Lin', 'Interactive synthetic-data experiments in human review, idempotency and canary deployment, plus open-source research.', 'lab', labPage],
  ['contact', 'Contact Kevin Lin', 'Start a conversation about AI, backend engineering, data platforms and cloud infrastructure.', 'contact', contactPage],
  ['credits', 'Sources and Credits — Kevin Lin', 'Professional content provenance, photography credits and open-source references for Kevin Lin’s portfolio.', '', creditsPage],
  ...projects.map(project => [`work/${project.slug}`, `${project.name} — Kevin Lin`, project.summary, 'work', () => casePage(project)]),
];
// Each entry document contains every view. Navigation only changes visibility
// and history; direct URLs still work on a static host, including without JS.
const viewDefinitions = [...pages, ['404', 'Page not found — Kevin Lin', 'An unexpected branch. Return to Kevin Lin’s portfolio.', '', notFoundPage]];
const renderedViews = viewDefinitions.map(([route, title, description, active, render]) => {
  const key = route.replaceAll('/', '-') || 'home';
  const original = render();
  assert.equal((original.match(/<h1[\s>]/g) || []).length, 1, `Expected one h1 in ${route || 'home'}`);
  const body = original
    .replace('<h1', `<h1 id="heading-${key}" tabindex="-1"`)
    .replaceAll('loading="lazy"', 'loading="eager" decoding="async"');
  return { route, path: route ? `/${route}/` : '/', key, title, description, active, body };
});
function applicationBody(currentRoute) {
  return renderedViews.map(view => `<section class="app-view ${view.route === currentRoute ? 'is-active' : ''}" id="view-${view.key}" data-route="${view.path}" data-title="${e(view.title)}" data-description="${e(view.description)}" data-active="${view.active}" data-page-class="${view.route || 'home'}" aria-labelledby="heading-${view.key}" ${view.route !== currentRoute ? 'hidden inert' : ''}>${view.body}</section>`).join('');
}
for (const [route, title, description, active] of pages) {
  const directory = join(output, route);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.html'), layout({ title, description, active, body: applicationBody(route), pageClass: route || 'home' }));
}
writeFileSync(join(output, '404.html'), layout({ title: 'Page not found — Kevin Lin', description: 'An unexpected branch. Return to Kevin Lin’s portfolio.', active: '', body: applicationBody('404'), pageClass: '404' }));
writeFileSync(join(output, 'robots.txt'), 'User-agent: *\nAllow: /\n');
console.log(`Built ${pages.length} portfolio pages and a 404 page. Output: dist/`);
