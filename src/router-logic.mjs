// Shared pure navigation rules, also exercised by Node's test runner.
export function normalizePath(pathname) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return null;
  return pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '') + '/';
}

// Filesystem entries use backslashes on Windows; browser URLs always use '/'.
export function routeForEntry(relativeEntry) {
  const entry = relativeEntry.replaceAll('\\', '/');
  return entry === '404.html' ? '/404/' : '/' + entry.replace(/index\.html$/, '');
}

export function navigationTarget({ href, currentUrl, target = '', download = false,
  button = 0, metaKey = false, ctrlKey = false, shiftKey = false,
  altKey = false, defaultPrevented = false }, knownPaths) {
  if (!href || href.startsWith('#') || download || defaultPrevented || button !== 0
    || metaKey || ctrlKey || shiftKey || altKey || (target && target !== '_self')) return null;
  let url;
  try { url = new URL(href, currentUrl); } catch { return null; }
  const current = new URL(currentUrl);
  const path = normalizePath(url.pathname);
  if (url.origin !== current.origin || !knownPaths.has(path)) return null;
  // Leave same-view fragment scrolling to the browser.
  if (url.hash && path === normalizePath(current.pathname)) return null;
  return { path, href: url.pathname + url.search + url.hash, hash: url.hash };
}
