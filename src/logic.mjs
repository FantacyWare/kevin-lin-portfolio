export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

export function assessDocument(confidence, completeness) {
  const score = Number(confidence);
  const coverage = Number(completeness);
  if (!Number.isFinite(score) || !Number.isFinite(coverage) || score < 0 || score > 100 || coverage < 0 || coverage > 100) {
    throw new Error('Scores must be between 0 and 100.');
  }
  if (coverage < 70) return { state: 'hold', label: 'Request missing information', detail: 'The document needs more complete information before indexing.' };
  if (score < 85) return { state: 'review', label: 'Route to a human reviewer', detail: 'Confidence is below the review threshold. Keep a human in the loop.' };
  return { state: 'ready', label: 'Ready for indexing', detail: 'The sample clears both document-quality gates.' };
}

export function processEvents(events, seen = new Set()) {
  const nextSeen = new Set(seen);
  const results = events.map(event => {
    if (!event || typeof event.id !== 'string' || !event.id.trim() || !Number.isFinite(event.amount) || event.amount < 0) {
      return { id: event?.id || 'unknown', state: 'rejected', label: 'Schema validation failed' };
    }
    if (nextSeen.has(event.id)) return { id: event.id, state: 'duplicate', label: 'Duplicate safely ignored' };
    nextSeen.add(event.id);
    return { id: event.id, state: 'applied', label: 'Applied exactly once in this demo' };
  });
  return { results, seen: nextSeen };
}

export function assessCanary(traffic, errorRate) {
  const percentage = Number(traffic);
  const rate = Number(errorRate);
  if (!Number.isFinite(percentage) || !Number.isFinite(rate) || percentage < 0 || percentage > 100 || rate < 0 || rate > 100) {
    throw new Error('Percentages must be between 0 and 100.');
  }
  const exposed = Math.round(10000 * percentage / 100);
  const affected = Math.round(exposed * rate / 100);
  if (percentage === 0) return { state: 'idle', label: 'No canary traffic yet', exposed, affected, detail: 'The current release continues serving all sample traffic.' };
  if (rate > 2) return { state: 'rollback', label: 'Pause rollout; investigate', exposed, affected, detail: 'The sample error rate exceeds the 2% rollout guardrail.' };
  return { state: 'healthy', label: 'Within the rollout guardrail', exposed, affected, detail: 'Observe the sample before expanding traffic. A passing gate is one signal, not a guarantee.' };
}
