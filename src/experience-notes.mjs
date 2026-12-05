// These sidebars explain résumé-backed work with humor. They are not invented
// incident reports, coworker quotations, or transcripts. Replace with Kevin's
// specific recollections when he supplies them.
export const experienceNotes = {
  grounded: {
    format: 'review', label: 'THE AI REALITY CHECK',
    title: 'Great answer. Tiny follow-up: is it true?',
    text: 'I built retrieval, reranking, and golden-question evaluations into the assistant so “sounds right” wasn’t the acceptance criteria. Source-backed answers, streaming, and tracing all had to work together.',
    punchline: 'Confidence: impressive. Citations: let’s have a look.',
    detail: 'assert answer.has_sources',
  },
  relay: {
    format: 'bulletin', label: 'A SMALL UPDATE FROM THE DATA',
    title: 'Employee data has officially left yesterday.',
    text: 'I moved employee-record changes from nightly batches to Kafka and built a console for inspecting and replaying failed runs. Synchronization lag went from roughly six hours to under fifteen minutes.',
    punchline: 'Eventually consistent is a pattern. “Eventually tomorrow” needed work.',
    detail: 'BATCH WINDOW: REPLACED WITH EVENTS',
  },
  fulfill: {
    format: 'receipt', label: 'THE RETRY RECEIPT',
    title: 'One order. Let’s stay ambitious about that.',
    text: 'I added idempotency keys and circuit breakers to order-processing services. Retries could help recover from downstream timeouts without creating another order-shaped problem.',
    punchline: 'Retry the request. Leave the customer’s couch out of it.',
    detail: 'REQUESTS MAY REPEAT / SIDE EFFECTS SHOULD NOT',
  },
  ledger: {
    format: 'letter', label: 'AN UNSENT LETTER TO A BATCH JOB',
    title: 'Dear five-hour batch job: it’s been real.',
    text: 'SQL Server query and stored-procedure tuning helped bring monthly statement generation from about five hours to two. The faster batch still had the same important job: get the statements right.',
    punchline: 'Best regards, the execution plan.',
    detail: 'SAME STATEMENTS. THREE HOURS BACK.',
  },
};
