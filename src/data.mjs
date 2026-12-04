export const profile = {
  name: 'Kevin Lin',
  role: 'Senior Software Engineer',
  location: 'Dallas, Texas',
  email: 'kevinlin96@outlook.com',
  linkedin: 'https://www.linkedin.com/in/hongjielin',
  github: 'https://github.com/FantacyWare',
  summary: 'I’m a senior software engineer building applied AI, backend services, and cloud infrastructure for complex, real-world systems.',
};

export const projects = [
  {
    slug: 'grounded', name: 'Grounded', client: 'Amazon', years: '2024–present', category: 'AI engineering', filter: 'ai', color: 'violet',
    title: 'Enterprise answers. With receipts.',
    summary: 'An internal document assistant that gives support engineers fast, source-backed answers, with retrieval, evaluation, and observability built into the service.',
    metric: '4.5s → 1.8s', metricLabel: 'Approx. median response time',
    tags: ['Python', 'FastAPI', 'pgvector', 'AWS', 'OpenTelemetry'],
    joke: 'Cool answer. Now show me where you got it.',
    challenge: 'Enterprise knowledge is only useful if people can retrieve the right passage quickly and understand why an answer is trustworthy. The service also needed to remain responsive when traffic or model providers became unpredictable.',
    contribution: ['Owned the internal assistant service from design through production, building FastAPI endpoints around LLM APIs, prompt templates, and structured outputs.', 'Implemented PostgreSQL and pgvector retrieval with chunking, metadata filters, reranking, and embedding caching.', 'Added streaming responses, throttling, retries, and fallback model routing for operational resilience.', 'Built golden-question evaluation runs with Ragas-style scoring, and instrumented ingestion, retrieval, and model calls with OpenTelemetry and CloudWatch.'],
    outcomes: [['4.5s → 1.8s', 'Approx. median end-to-end response time'], ['≈30%', 'Fewer ungrounded answers'], ['≈30 min', 'Incident triage, down from hours']],
    architecture: ['Enterprise documents', 'Chunk + embed', 'PostgreSQL / pgvector', 'Rerank + retrieve', 'LLM + citations', 'Evaluation + tracing'],
    lesson: 'Retrieval quality, context size, evaluation, and observability matter as much as the model choice. A useful AI service needs a way to explain its answer and a way to debug its failures.',
  },
  {
    slug: 'relay', name: 'Relay', client: 'Workday', years: '2023–2024', category: 'Data & integrations', filter: 'data', color: 'blue',
    title: 'HR data, without the overnight wait.',
    summary: 'Event-driven HR integrations that replaced nightly synchronization with faster updates and gave operations teams direct control over failed runs.',
    metric: '6h → <15m', metricLabel: 'Approx. employee-data sync lag',
    tags: ['Java', 'Spring Boot', 'Kafka', 'React', 'Azure OpenAI'],
    joke: '“It’ll sync overnight.” Yeah, that was the part we fixed.',
    challenge: 'Nightly batches left employee data behind the business. Operations teams also needed a practical way to understand and replay failed integrations without opening an engineering ticket for every event.',
    contribution: ['Built Spring Boot services for Workday REST and SOAP integrations with schema validation and retry handling.', 'Implemented Kafka event processing for employee record changes, replacing nightly batch synchronization.', 'Developed a React and TypeScript operations console for inspecting failed runs and replaying messages.', 'Added PostgreSQL indexes and materialized views, Azure OpenAI-assisted document classification with reviewer thresholds, and JUnit / Playwright checks in Jenkins.'],
    outcomes: [['6h → <15m', 'Approx. data synchronization lag'], ['≈40%', 'Reduction in dashboard load time'], ['Self-service', 'Operations could inspect and replay failures']],
    architecture: ['HR record changes', 'Schema validation', 'Kafka events', 'Integration services', 'Workday REST / SOAP', 'Operations console'],
    lesson: 'Event-driven architecture becomes useful when it is paired with clear failure states, replay controls, and contracts that remain understandable to the people operating it.',
  },
  {
    slug: 'fulfill', name: 'Fulfill', client: 'Amazon', years: '2022–2023', category: 'Backend & logistics', filter: 'backend', color: 'green',
    title: 'Reliable orders. Even when traffic isn’t.',
    summary: 'Asynchronous order-processing services built to handle traffic spikes, prevent duplicate side effects, and reduce latency on high-read endpoints.',
    metric: '800ms → 250ms', metricLabel: 'Approx. p99 API latency',
    tags: ['Java', 'Python', 'SQS', 'Lambda', 'DynamoDB', 'Redis'],
    joke: 'Sure, retry it. Just don’t order the couch twice.',
    challenge: 'Order processing has to stay dependable when traffic spikes and downstream services become unreliable. Slow endpoints and repeated events were operational problems with real customer consequences.',
    contribution: ['Built Java and Python microservices on AWS using SQS and Lambda for asynchronous order processing.', 'Designed DynamoDB access patterns and Redis caching for high-read endpoints.', 'Added circuit breakers and idempotency keys to reduce duplicate order events during downstream timeouts.', 'Implemented structured logging, CloudWatch alarms, canary deployment checks, and JUnit / Pytest coverage for service and integration paths.'],
    outcomes: [['800 → 250ms', 'Approx. p99 API latency'], ['≈80%', 'Order-service test coverage'], ['Safer releases', 'Canary rollout and rollback checks']],
    architecture: ['Order request', 'API + idempotency', 'SQS queue', 'Lambda workers', 'DynamoDB + Redis', 'Tracing + alarms'],
    lesson: 'Retries are necessary; duplicate side effects are optional. Good queue design starts with failure behavior, explicit ownership, and data access patterns that fit the workload.',
  },
  {
    slug: 'ledger', name: 'Ledger', client: 'GuideStone Financial', years: '2016–2022', category: 'Finance & modernization', filter: 'finance', color: 'amber',
    title: 'Modern software. The same hard-earned trust.',
    summary: 'Retirement account services and reporting modernized with secure APIs, faster statement generation, and continuity for the members relying on them.',
    metric: '5h → 2h', metricLabel: 'Approx. statement-generation time',
    tags: ['C#', 'ASP.NET Core', 'SQL Server', 'REST APIs', 'NUnit'],
    joke: 'Five hours for a batch job? Okay, let’s get that thing an early retirement.',
    challenge: 'Retirement systems need to evolve without surprising the people who depend on them. Modernization had to preserve familiar account behavior while improving performance, API consistency, and security.',
    contribution: ['Progressed from Associate Software Developer to Software Developer and Senior Software Engineer across retirement administration and participant account services.', 'Modernized ASP.NET Web Forms screens into ASP.NET Core MVC while preserving existing URLs and member behavior.', 'Built REST APIs with request validation and consistent errors, and worked with QA and security teams to address penetration-test findings.', 'Developed contribution-processing and reporting features, tuned SQL Server queries and stored procedures, and added NUnit coverage.'],
    outcomes: [['5h → 2h', 'Approx. monthly statement-generation time'], ['Three roles', 'Progression from associate to senior engineer'], ['Stable journeys', 'Existing member URLs and behavior preserved']],
    architecture: ['Participant / operations', 'Authentication + session', 'ASP.NET Core APIs', 'Domain validation', 'SQL Server', 'Reporting + audit'],
    lesson: 'A migration is successful when the business can keep moving through it. Compatibility, clear API contracts, and access checks belong in the design from the beginning.',
  },
];

export const experience = [
  { company: 'Amazon', role: 'Software Engineer II', dates: 'Feb 2024–present', location: 'Austin, Texas', image: 'amazon-spheres.jpg', caption: 'Amazon Spheres · Seattle campus, pictured for company context', accent: 'amazon', short: 'Applied AI, from architecture to production.', detail: 'Owned the design and delivery of an internal document assistant, including retrieval, model integration, quality evaluation, and production operations.', bullets: ['Python / FastAPI and PostgreSQL / pgvector retrieval', 'Streaming, provider fallbacks, and golden-question evaluations', 'Terraform / GitHub Actions delivery with end-to-end tracing'], project: 'grounded' },
  { company: 'Workday', role: 'Software Engineer', dates: 'Aug 2023–Feb 2024', location: 'Dallas, Texas', image: 'workday-campus.jpg', caption: 'Workday headquarters · Pleasanton campus, pictured for company context', accent: 'workday', short: 'Faster integrations. Clearer operations.', detail: 'Built Java services and a React operations console to improve payroll and HR data integration, failure recovery, and reporting performance.', bullets: ['Kafka-based record-change processing and replay tooling', 'Schema contracts, PostgreSQL reporting optimization', 'Azure OpenAI classification with human review thresholds'], project: 'relay' },
  { company: 'Amazon', role: 'Software Engineer II', dates: 'Aug 2022–Mar 2023', location: 'Austin, Texas', image: 'amazon-spheres.jpg', caption: 'Amazon Spheres · Seattle campus, pictured for company context', accent: 'amazon', short: 'Order processing built for unpredictable demand.', detail: 'Developed asynchronous backend services and improved API performance, duplicate-event handling, and release reliability across order-processing workflows.', bullets: ['SQS / Lambda workloads, DynamoDB and Redis', 'Idempotency, circuit breakers, and structured logging', 'AWS CDK / CodePipeline with canary release checks'], project: 'fulfill' },
  { company: 'GuideStone', role: 'Associate → Developer → Senior Engineer', dates: 'May 2016–Aug 2022', location: 'Dallas, Texas', image: 'guidestone-dallas.jpg', caption: 'Pinnacle Tower, Dallas · GuideStone company imagery', accent: 'guidestone', short: 'Six years of building trust into software.', detail: 'Grew through three roles at GuideStone Financial Resources, working on retirement administration, reporting, and participant-facing account services.', bullets: ['Senior Software Engineer · Sep 2021–Aug 2022', 'Software Developer · Mar 2018–Sep 2021', 'Associate Software Developer · May 2016–Feb 2018'], project: 'ledger' },
];
export const disciplines = [
  { id: 'ai', title: 'AI with receipts.', label: 'Applied AI', subtitle: 'Useful answers, grounded in evidence.', text: 'LLM-powered services grounded in enterprise knowledge: retrieval, metadata filtering, reranking, evaluation, streaming, and sensible fallbacks.', tools: ['Python', 'FastAPI', 'pgvector', 'LLM APIs', 'Azure OpenAI', 'Amazon Bedrock'], joke: '“The AI said so” is where the investigation starts.' },
  { id: 'backend', title: 'The systems behind the experience.', label: 'Backend systems', subtitle: 'APIs built around real failure modes.', text: 'Services, integrations, and event-driven workflows with clear contracts, idempotency, caching, and resilience when dependencies have other plans.', tools: ['Java', 'Spring Boot', 'C#', 'ASP.NET Core', 'REST / gRPC', 'Kafka'], joke: 'It worked locally. Great. Now for the other computers.' },
  { id: 'data', title: 'Data with a destination.', label: 'Data engineering', subtitle: 'From scattered records to trusted decisions.', text: 'Relational data modeling, semantic retrieval, reporting pipelines, event processing, and query optimization that respect the shape of the workload.', tools: ['PostgreSQL', 'SQL Server', 'DynamoDB', 'Redis', 'OpenSearch', 'Kafka'], joke: 'The data’s clean. I checked. Then I checked again.' },
  { id: 'devops', title: 'Ship. Observe. Repeat.', label: 'Cloud & DevOps', subtitle: 'Build it. Ship it. Stay responsible for it.', text: 'Repeatable infrastructure, guarded releases, telemetry, and incident response. Systems should be as understandable in production as they were on the whiteboard.', tools: ['AWS / Azure', 'Terraform', 'Docker', 'Kubernetes', 'GitHub Actions', 'OpenTelemetry'], joke: 'Boring deploy. Quiet pager. Honestly, great night.' },
];

export const openSource = [
  { name: 'LangGraph', domain: 'Agent workflows', url: 'https://github.com/langchain-ai/langgraph', text: 'Durable agent execution and explicit human review are useful patterns for accountable enterprise AI.', idea: 'A document assistant that pauses for review before taking consequential actions.' },
  { name: 'OpenTelemetry Demo', domain: 'Observability', url: 'https://github.com/open-telemetry/opentelemetry-demo', text: 'A realistic microservice demo makes distributed traces and failure paths tangible across different runtimes.', idea: 'An incident rehearsal where traces show why a checkout path got slow.' },
  { name: 'Feast', domain: 'ML data infrastructure', url: 'https://github.com/feast-dev/feast', text: 'A feature store separates feature definitions from serving and helps align offline and online data.', idea: 'A freshness-aware feature pipeline for financial risk or operational forecasting.' },
  { name: 'Temporal', domain: 'Durable workflows', url: 'https://github.com/temporalio/temporal', text: 'Durable workflow execution is a strong foundation for long-running processes with retries and recovery.', idea: 'A replayable onboarding or fulfillment workflow with explicit recovery steps.' },
];

export const imageCredits = [
  ['Amazon Spheres, Seattle', 'About Amazon', 'https://www.aboutamazon.com/news/amazon-offices/amazon-headquarters-tour-seattle'],
  ['Old Queens, Rutgers University–New Brunswick', 'Rutgers University Athletics', 'https://scarletknights.com/news/2021/7/1/general-scarlet-knights-186-big-ten-distinguished-scholars-shatters-school-record'],
  ['Workday headquarters, Pleasanton', 'HR Today', 'https://www.hrtoday.ch/de/article/workday-verzeichnet-wachstum-durch-neue-partnerschaften-und-ki'],
  ['Pinnacle Tower / GuideStone, Dallas', 'LoopNet', 'https://www.loopnet.com/Listing/5005-Lyndon-B-Johnson-Fwy-Dallas-TX/4061693/'],
];
