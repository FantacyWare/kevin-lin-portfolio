import test from 'node:test';
import assert from 'node:assert/strict';
import { assessDocument, processEvents, assessCanary, escapeHtml } from '../src/logic.mjs';

test('document gate sends uncertain samples to review', () => {
  assert.equal(assessDocument(84, 90).state, 'review');
  assert.equal(assessDocument(85, 70).state, 'ready');
});
test('missing document information takes priority over high confidence', () => {
  assert.equal(assessDocument(99, 69).state, 'hold');
});
test('document gate rejects invalid scores', () => {
  for (const value of [-1, 101, NaN, Infinity]) assert.throws(() => assessDocument(value, 90));
});
test('event processing applies each valid identity once per saved state', () => {
  const batch = [{ id: 'a', amount: 4 }, { id: 'b', amount: 0 }, { id: 'a', amount: 4 }];
  const first = processEvents(batch);
  assert.deepEqual(first.results.map(item => item.state), ['applied', 'applied', 'duplicate']);
  assert.deepEqual(processEvents(batch, first.seen).results.map(item => item.state), ['duplicate', 'duplicate', 'duplicate']);
});
test('invalid events never reserve an idempotency key', () => {
  const result = processEvents([{ id: 'a', amount: -1 }, { id: 'a', amount: 5 }, null]);
  assert.deepEqual(result.results.map(item => item.state), ['rejected', 'applied', 'rejected']);
  assert.equal(result.seen.size, 1);
});
test('processing preserves the caller’s previous idempotency state', () => {
  const seen = new Set(['old']);
  const result = processEvents([{ id: 'new', amount: 7 }], seen);
  assert.equal(seen.size, 1);
  assert.equal(result.seen.size, 2);
});
test('canary holds traffic at zero and pauses above its guardrail', () => {
  assert.equal(assessCanary(0, 8).state, 'idle');
  assert.equal(assessCanary(10, 2).state, 'healthy');
  assert.equal(assessCanary(10, 2.1).state, 'rollback');
});
test('canary counts use the exposed sample population', () => {
  assert.deepEqual([assessCanary(25, 4).exposed, assessCanary(25, 4).affected], [2500, 100]);
  assert.equal(assessCanary(100, 0).affected, 0);
});
test('canary rejects impossible percentages', () => {
  assert.throws(() => assessCanary(-2, 1));
  assert.throws(() => assessCanary(20, 101));
  assert.throws(() => assessCanary(Infinity, 1));
});
test('HTML escaping keeps content as text', () => {
  assert.equal(escapeHtml('<script>"a" & b</script>'), '&lt;script&gt;&quot;a&quot; &amp; b&lt;/script&gt;');
});
