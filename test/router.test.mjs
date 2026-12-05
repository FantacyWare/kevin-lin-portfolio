import test from 'node:test';
import assert from 'node:assert/strict';
import { posix, win32 } from 'node:path';
import { normalizePath, navigationTarget, routeForEntry } from '../src/router-logic.mjs';

const known = new Set(['/', '/work/', '/work/grounded/', '/about/', '/lab/']);
const currentUrl = 'https://portfolio.example/work/';
const target = options => navigationTarget({ currentUrl, ...options }, known);

for (const [platform, paths, root] of [
  ['Windows', win32, 'C:\\project\\dist'],
  ['Linux', posix, '/project/dist'],
]) {
  test(`${platform} filesystem entries resolve to the correct initial browser view`, () => {
    for (const [file, expected] of [
      ['index.html', '/'], ['404.html', '/404/'],
      ['work/index.html', '/work/'], ['work/grounded/index.html', '/work/grounded/'],
      ['about/index.html', '/about/'],
    ]) {
      const absolute = paths.join(root, ...file.split('/'));
      assert.equal(routeForEntry(paths.relative(root, absolute)), expected);
    }
  });
}

test('route matching accepts canonical and slashless deep links', () => {
  assert.equal(normalizePath('/'), '/');
  assert.equal(normalizePath('/work/grounded'), '/work/grounded/');
  assert.equal(normalizePath('//work///grounded/'), '/work/grounded/');
  assert.equal(normalizePath('work'), null);
  assert.equal(target({ href: '/work/grounded' }).path, '/work/grounded/');
});
test('internal navigation retains query strings and fragments', () => {
  assert.deepEqual(target({ href: '/lab/?from=work#events-lab' }), {
    path: '/lab/', href: '/lab/?from=work#events-lab', hash: '#events-lab',
  });
});
test('external links, downloads, unknown routes and same-page anchors retain native behavior', () => {
  for (const options of [
    { href: 'https://github.com/FantacyWare' }, { href: 'mailto:someone@example.com' },
    { href: '/assets/photo.jpg' }, { href: '/unknown/' }, { href: '#main' },
    { href: '/work/#projects' }, { href: '/about/', download: true },
    { href: '/about/', target: '_blank' },
  ]) assert.equal(target(options), null);
});
test('modified clicks and canceled events do not get intercepted', () => {
  for (const flag of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey', 'defaultPrevented']) {
    assert.equal(target({ href: '/about/', [flag]: true }), null);
  }
  assert.equal(target({ href: '/about/', button: 1 }), null);
  assert.equal(target({ href: '/about/', button: 2 }), null);
  assert.equal(target({ href: '/about/' }).path, '/about/');
});
