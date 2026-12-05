import { normalizePath, navigationTarget } from './router-logic.mjs';

export function initializeRouter() {
  const sections = [...document.querySelectorAll('.app-view[data-route]')];
  if (!sections.length) return;
  const views = new Map(sections.map(section => [section.dataset.route, section]));
  const knownPaths = new Set(views.keys());
  const scrollPositions = new Map();
  let active = sections.find(section => !section.hidden) || sections[0];
  let serial = 0;
  let entry = `entry-${serial}`;
  document.documentElement.dataset.appSession = Math.random().toString(36).slice(2);
  history.scrollRestoration = 'manual';
  history.replaceState({ ...history.state, portfolio: true, entry }, '', location.href);

  function rememberScroll() {
    scrollPositions.set(entry, { x: window.scrollX, y: window.scrollY });
  }

  function display(path, { focus = true, position = { x: 0, y: 0 }, hash = '' } = {}) {
    const next = views.get(normalizePath(path)) || views.get('/404/');
    if (!next) return;
    sections.forEach(section => {
      const selected = section === next;
      section.hidden = !selected;
      section.inert = !selected;
      section.classList.toggle('is-active', selected);
    });
    active = next;
    document.body.className = next.dataset.pageClass;
    document.title = next.dataset.title;
    const description = next.dataset.description;
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description;
    document.querySelectorAll('nav a[href]').forEach(link => {
      const key = next.dataset.active ? `/${next.dataset.active}/` : next.dataset.route;
      const selected = normalizePath(new URL(link.href).pathname) === key;
      if (selected) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    // Rendering is synchronous. No fetch, animation gate, or loading screen.
    if (focus) next.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' });
    if (hash) {
      try { next.querySelector(`#${CSS.escape(decodeURIComponent(hash.slice(1)))}`)?.scrollIntoView({ behavior: 'instant' }); } catch {}
    }
    window.dispatchEvent(new CustomEvent('portfolio:navigate', { detail: { path: next.dataset.route } }));
  }

  sections.forEach(section => { section.inert = section !== active; });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const result = navigationTarget({
      href: link.getAttribute('href'), currentUrl: location.href,
      target: link.getAttribute('target') || '', download: link.hasAttribute('download'),
      button: event.button, metaKey: event.metaKey, ctrlKey: event.ctrlKey,
      shiftKey: event.shiftKey, altKey: event.altKey, defaultPrevented: event.defaultPrevented,
    }, knownPaths);
    if (!result) return;
    event.preventDefault();
    if (result.href === location.pathname + location.search + location.hash) return;
    rememberScroll();
    entry = `entry-${++serial}`;
    history.pushState({ portfolio: true, entry }, '', result.href);
    display(result.path, { hash: result.hash });
  });
  window.addEventListener('popstate', event => {
    rememberScroll();
    entry = event.state?.entry || `entry-${++serial}`;
    display(location.pathname, {
      position: scrollPositions.get(entry) || { x: 0, y: 0 },
      hash: scrollPositions.has(entry) ? '' : location.hash,
    });
  });
  // All content and image URLs are present from the first response. Decode in
  // advance so later navigation doesn't need a new image request or route load.
  document.querySelectorAll('.app-view img').forEach(image => {
    if (image.decode) image.decode().catch(() => {});
  });
}
