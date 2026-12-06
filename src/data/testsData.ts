export type TestingPhaseGroup =
  | 'Development'
  | 'QA & Staging'
  | 'Pre-Release'
  | 'Continuous'

export interface SoftwareTestItem {
  id: string
  name: string
  subtitle: string
  description: string
  usage: string[]
  howUsed: string
  tools: string[]
  phase: string
  phaseGroup: TestingPhaseGroup
  keywords: string[]
  accent: string
}

export const SOFTWARE_TESTS_LIST: SoftwareTestItem[] = [
  {
    id: 'unit-testing',
    name: 'Unit Testing',
    subtitle: 'The Microscopic Foundation',
    description:
      'Imagine assembling a high-performance engine; before combining the disparate components, you must verify that every single valve, piston, and gear functions flawlessly in strict isolation. Unit Testing is the software equivalent. It scopes down strictly to the smallest testable building blocks of an application—typically functions, methods, or classes—and scrutinizes them independently from the rest of the software system. By mocking complex external dependencies, unit tests mathematically guarantee that the core internal logic, conditional branches, and algorithms are robust and behave exactly as expected across edge cases, trapping profound bugs at the cellular level before they can propagate.',
    usage: [
      'TDD (Test-Driven Development)',
      'Core algorithm validation',
      'Edge case isolation',
      'Refactoring safety net',
    ],
    howUsed:
      'Developers write these hyper-focused tests concurrently with the source code itself. Purpose-built to execute at lightning speeds—often running tens of thousands of assertions in mere seconds—they serve as the first line of defense in an automated CI/CD pipeline.',
    tools: ['Jest', 'Vitest', 'PyTest', 'JUnit', 'Mocha', 'NUnit', 'xUnit', 'RSpec'],
    phase: 'Development Phase',
    phaseGroup: 'Development',
    keywords: ['Isolation', 'Mocking', 'Lightning Fast', 'Code Coverage', 'Deterministic'],
    accent: '#3B82F6',
  },
  {
    id: 'integration-testing',
    name: 'Integration Testing',
    subtitle: 'Connecting the Dots',
    description:
      "If Unit Testing checks the structural integrity of individual puzzle pieces, Integration Testing checks if those pieces natively fit together. Even if two software modules exhibit perfect internal logic, they might fail when forced to collaborate. Integration Testing deliberately exposes faults lying dormant in the interactions between integrated units—database commit negotiations, external HTTP API handshakes, asynchronous microservice message queues, and cross-module data serialization—ensuring that the assumptions one module makes about its neighbors hold true in reality.",
    usage: [
      'API contract verification',
      'Database state mutations',
      'Third-party integrations',
      'Microservice choreography',
    ],
    howUsed:
      'Executed continuously post-unit-testing, these tests interact with real, dedicated, or containerized infrastructure (such as Docker images via Testcontainers) to simulate real-world data exchanges without the overhead of full browser simulation.',
    tools: ['Postman', 'Supertest', 'RestAssured', 'Testcontainers', 'Newman'],
    phase: 'Development / QA Phase',
    phaseGroup: 'Development',
    keywords: ['Integration', 'APIs', 'Data Flow', 'Interactions', 'Interfaces', 'Contracts'],
    accent: '#8B5CF6',
  },
  {
    id: 'e2e-testing',
    name: 'End-to-End (E2E) Testing',
    subtitle: 'The Ultimate Rehearsal',
    description:
      "End-to-End (E2E) testing mimics the exact perspective and behaviors of a real end-user. It validates the entirety of the application footprint—from the frontend interface rendered in a web browser, through the network layers, deep into backend application servers, down to database persistence, and back up again. By treating the entire software ecosystem as a black box, E2E testing ensures that all interlocking sub-systems harmonize to deliver a concrete, unimpeded user journey.",
    usage: [
      'Critical user journeys',
      'Full stack validation',
      'Cross-browser compatibility',
      'System architecture checks',
    ],
    howUsed:
      "Typically leverages an automated browser driver to genuinely 'click', 'type', and 'scroll' through the compiled application, asserting that DOM elements, visual states, and database side-effects accurately reflect the desired business outcomes.",
    tools: ['Playwright', 'Cypress', 'Selenium', 'Puppeteer', 'WebdriverIO'],
    phase: 'QA / Staging Phase',
    phaseGroup: 'QA & Staging',
    keywords: ['User Journey', 'Browser Driver', 'Full Stack', 'Black Box', 'Confidence'],
    accent: '#10B981',
  },
  {
    id: 'performance-testing',
    name: 'Performance Testing',
    subtitle: 'The Need for Speed',
    description:
      "In an era of vanishing attention spans, latency is synonymous with system failure. Performance Testing is the scientific practice of evaluating an application's responsiveness, speed, and stability under a predefined, controlled workload. It systematically measures metrics that directly impact user retention and operational costs: Time-To-First-Byte (TTFB), database query latency, CPU utilization, memory bloat, and network payload sizes.",
    usage: [
      'Latency benchmarking',
      'Resource utilization profiling',
      'Optimization verification',
      'Memory leak detection',
    ],
    howUsed:
      "Monitors the raw speed and hardware footprint of individual transactions or whole page loads under typical 'sunny day' conditions, establishing critical baselines for continuous monitoring and future comparisons.",
    tools: ['Lighthouse', 'WebPageTest', 'New Relic', 'Datadog'],
    phase: 'Continuous Phase',
    phaseGroup: 'Continuous',
    keywords: ['Latency', 'Optimization', 'Profiling', 'Responsiveness', 'Metrics'],
    accent: '#F59E0B',
  },
  {
    id: 'load-testing',
    name: 'Load Testing',
    subtitle: 'The Weight of the World',
    description:
      'While Performance Testing establishes how fast a system acts for a single user, Load Testing evaluates how well that same system holds up when slammed by a massive, concurrent crowd. It simulates both normal and anticipated peak workload conditions, generating synthetic traffic that mirrors thousands of users hitting endpoints simultaneously—exposing hidden bottlenecks, database connection pool exhaustion, or lock contention before a real traffic spike hits production.',
    usage: [
      'Capacity planning',
      'Scalability verification',
      'Identifying infrastructural bottlenecks',
    ],
    howUsed:
      'Involves scripting realistic user behaviors and multiplying them via distributed load generators, tracking when server response times begin degrading exponentially rather than linearly.',
    tools: ['k6', 'JMeter', 'Gatling', 'Locust', 'Artillery'],
    phase: 'Pre-Release / Staging Phase',
    phaseGroup: 'Pre-Release',
    keywords: ['Concurrency', 'Throughput', 'Capacity', 'Peak Load', 'Traffic'],
    accent: '#F97316',
  },
  {
    id: 'stress-testing',
    name: 'Stress Testing',
    subtitle: 'Finding the Breaking Point',
    description:
      "Stress testing intentionally pushes an application architecture far beyond its realistic operational capacity until it breaks. The core objective isn't just to see if the system breaks, but to observe how it breaks and how fast it recovers. Does it degrade gracefully with clear error messages, or does it corrupt databases, leak memory, and spiral into cascade failures? It proves a system's true resilience limits.",
    usage: [
      'Breaking point analysis',
      'Graceful degradation validation',
      'Resource exhaustion tracking',
      'Failover and recovery',
    ],
    howUsed:
      "Ramps up synthetic traffic until memory is starved, CPU throttles to 100%, and disk I/O saturates, allowing engineers to inspect crash telemetry and measure automatic recovery mechanisms.",
    tools: ['k6', 'Chaos Mesh', 'JMeter', 'Gremlin'],
    phase: 'Pre-Release / Scheduled Chaos Phase',
    phaseGroup: 'Pre-Release',
    keywords: ['Disaster', 'Breaking Point', 'Resilience', 'Overload', 'Chaos'],
    accent: '#EF4444',
  },
  {
    id: 'security-testing',
    name: 'Security Testing',
    subtitle: 'Guarding the Gates',
    description:
      "Security Testing is the proactive process of hunting for exploitable flaws, architectural loopholes, and zero-day vulnerabilities inside an application's defense mechanisms. It interrogates the integrity, confidentiality, and availability of digital assets—spanning static analysis (SAST), dependency scanning (SCA), and dynamic penetration testing for SQL injection, XSS, and broken access control.",
    usage: [
      'Penetration testing',
      'Vulnerability scanning',
      'Access control validation',
      'Compliance audits',
    ],
    howUsed:
      'Performed manually by ethical hackers (Red Teams) simulating malicious actors, or automated via DevSecOps tooling inside CI/CD pipelines to continuously catch security regressions.',
    tools: ['OWASP ZAP', 'Burp Suite', 'SonarQube', 'Metasploit', 'Nessus'],
    phase: 'Continuous / DevSecOps Phase',
    phaseGroup: 'Continuous',
    keywords: ['Exploits', 'Penetration', 'OWASP', 'Vulnerabilities', 'Infosec'],
    accent: '#F43F5E',
  },
  {
    id: 'acceptance-testing',
    name: 'Acceptance Testing',
    subtitle: 'The Final Verdict',
    description:
      "All preceding tests evaluate whether the engineering team 'built the software right', whereas Acceptance Testing evaluates whether they 'built the right software'. Often split into User Acceptance Testing (UAT) and Business Acceptance Testing (BAT), it places the finished system directly into the hands of stakeholders, product owners, or beta users to validate real human workflows before final sign-off.",
    usage: [
      'Business logic validation',
      'UAT (User Acceptance Testing)',
      'Alpha / Beta releasing',
      'Contractual sign-off',
    ],
    howUsed:
      'Executed through guided manual sessions by non-technical stakeholders, or automated using Behavior-Driven Development (BDD) frameworks mapping plain-English specifications directly to executable tests.',
    tools: ['Cucumber', 'FitNesse', 'Selenium', 'Manual User Sessions'],
    phase: 'Pre-Release Sign-off Phase',
    phaseGroup: 'Pre-Release',
    keywords: ['Business Logic', 'UAT', 'Sign-off', 'Requirements', 'BDD'],
    accent: '#A855F7',
  },
  {
    id: 'regression-testing',
    name: 'Regression Testing',
    subtitle: 'The Safety Net',
    description:
      "A minor, seemingly unrelated fix in one module can easily trigger failures in completely distinct areas of a system. Regression Testing acts as an automated safety net: re-running previously passed functional and non-functional test suites every time new code is committed, refactored, or patched. It gives developers the confidence to refactor complex codebases rapidly without fear of breaking existing behavior.",
    usage: [
      'Post-deployment verification',
      'CI/CD lifecycle gating',
      'Bug fix verification',
      'Refactoring assurance',
    ],
    howUsed:
      'Almost entirely automated today, regression suites execute headless via CI runners on every pull request, blocking merges unless the entire historical test catalog remains green.',
    tools: ['GitHub Actions', 'Jenkins', 'Jest', 'Playwright', 'Cypress'],
    phase: 'Continuous Phase',
    phaseGroup: 'Continuous',
    keywords: ['Safety Net', 'No Regression', 'CI/CD', 'Confidence', 'Automation'],
    accent: '#6366F1',
  },
  {
    id: 'smoke-sanity-testing',
    name: 'Smoke & Sanity Testing',
    subtitle: 'The Vital Signs Check',
    description:
      'Smoke Testing (build verification) is a fast, shallow check run right after a new build to confirm the application boots and critical paths work—if it fails, deeper testing is aborted immediately. Sanity Testing is its focused counterpart: after a targeted bug fix or minor change, it quickly verifies that the specific area works as intended without running the full regression suite.',
    usage: [
      'Post-build health verification',
      'Deployment pipeline gating',
      'Quick post-hotfix validation',
      'Fast feedback before heavy QA',
    ],
    howUsed:
      'Implemented as a tiny, ultra-fast subset of automated E2E or API health checks that run in under a minute after every build or staging deployment.',
    tools: ['Playwright', 'Cypress', 'curl / HTTP checks', 'GitHub Actions'],
    phase: 'QA / Staging Phase',
    phaseGroup: 'QA & Staging',
    keywords: ['Build Verification', 'Fast Feedback', 'Health Check', 'Hotfix'],
    accent: '#14B8A6',
  },
  {
    id: 'contract-testing',
    name: 'Contract Testing',
    subtitle: 'Keeping Promises Between Services',
    description:
      'In microservice architectures, spinning up dozens of services just to run integration tests is slow and brittle. Contract Testing solves this by capturing the exact API or event schema expectations ("contracts") between a consumer and a provider, then verifying both sides independently so breaking schema changes are caught before deployment.',
    usage: [
      'Microservice API governance',
      'Async event & message queue schemas',
      'Decoupled team deployments',
      'Preventing breaking API changes',
    ],
    howUsed:
      'Consumers generate contract files from their expectations and publish them to a broker; providers replay those contracts against their own service in CI without needing the consumer running.',
    tools: ['Pact', 'Spring Cloud Contract', 'OpenAPI / Schemathesis', 'Specmatic'],
    phase: 'Development / QA Phase',
    phaseGroup: 'Development',
    keywords: ['Consumer-Driven', 'Schemas', 'Microservices', 'API Contracts'],
    accent: '#0EA5E9',
  },
  {
    id: 'property-based-testing',
    name: 'Property-Based Testing',
    subtitle: 'Testing Invariants, Not Examples',
    description:
      'Instead of hand-writing a handful of fixed input/output examples, Property-Based Testing defines universal truths (invariants) that must always hold—such as "decoding an encoded payload returns the original value" or "sorting never changes list length." The framework then generates hundreds of randomized, adversarial inputs and automatically shrinks any failing case to the minimal reproducible counterexample.',
    usage: [
      'Parsers, serializers, and compilers',
      'Financial & mathematical invariants',
      'Uncovering unexpected edge cases',
      'Stateful system modeling',
    ],
    howUsed:
      'Written alongside unit tests using generator libraries that fuzz types, boundary values, Unicode strings, and complex nested structures on every CI run.',
    tools: ['Hypothesis', 'fast-check', 'QuickCheck', 'jqwik', 'proptest'],
    phase: 'Development Phase',
    phaseGroup: 'Development',
    keywords: ['Invariants', 'Shrinking', 'Generators', 'Edge Cases'],
    accent: '#22C55E',
  },
  {
    id: 'mutation-testing',
    name: 'Mutation Testing',
    subtitle: 'Testing the Tests Themselves',
    description:
      'High code coverage can be misleading if your assertions are weak. Mutation Testing evaluates the true quality of your test suite by automatically injecting small, deliberate faults ("mutants") into your source code—like flipping `>` to `>=` or removing a condition—and re-running your tests. If the tests still pass, the mutant "survived," exposing a blind spot in your assertions.',
    usage: [
      'Auditing test suite effectiveness',
      'Eliminating weak assertions',
      'Mission-critical core modules',
      'Going beyond line coverage metrics',
    ],
    howUsed:
      'Run periodically or on changed files in CI to compute a Mutation Score (% of mutants killed), guiding engineers to write sharper assertions.',
    tools: ['Stryker', 'PITest', 'mutmut', 'cargo-mutants'],
    phase: 'Development Phase',
    phaseGroup: 'Development',
    keywords: ['Mutants', 'Test Quality', 'Assertion Strength', 'Coverage'],
    accent: '#84CC16',
  },
  {
    id: 'fuzz-testing',
    name: 'Fuzz Testing (Fuzzing)',
    subtitle: 'Expecting the Unexpected',
    description:
      'Fuzz Testing bombards a program with massive streams of random, malformed, or semi-valid inputs to trigger crashes, assertion failures, infinite loops, or memory corruption. Modern coverage-guided fuzzers instrument the binary to steer mutations toward unexplored code paths, making fuzzing one of the most effective ways to discover zero-day vulnerabilities.',
    usage: [
      'Security & memory-safety auditing',
      'File format & protocol parsers',
      'API input robustness',
      'Preventing crashes & DoS vectors',
    ],
    howUsed:
      'Executed continuously in dedicated compute clusters (like OSS-Fuzz) or nightly CI jobs, automatically saving crashing inputs as permanent regression test cases.',
    tools: ['AFL++', 'libFuzzer', 'OSS-Fuzz', 'Atheris', 'Jazzer'],
    phase: 'Continuous / DevSecOps Phase',
    phaseGroup: 'Continuous',
    keywords: ['Coverage-Guided', 'Zero-Day', 'Memory Safety', 'Malformed Input'],
    accent: '#E11D48',
  },
  {
    id: 'chaos-engineering',
    name: 'Chaos Engineering',
    subtitle: 'Controlled Turbulence in Production',
    description:
      'Chaos Engineering is the discipline of experimenting on a distributed system in staging or production to build confidence in its capability to withstand turbulent conditions. By deliberately terminating servers, injecting network latency, or blackholing dependencies, teams verify that circuit breakers, retries, and failovers actually work under fire.',
    usage: [
      'Distributed system resilience',
      'Failover & disaster recovery drills',
      'Validating alerts and runbooks',
      'Uncovering hidden single points of failure',
    ],
    howUsed:
      'Conducted as hypothesis-driven "GameDays" or automated fault-injection experiments with strict blast-radius limits and instant abort switches.',
    tools: ['Chaos Monkey', 'Gremlin', 'LitmusChaos', 'Chaos Mesh', 'AWS FIS'],
    phase: 'Continuous Phase',
    phaseGroup: 'Continuous',
    keywords: ['Fault Injection', 'GameDays', 'Blast Radius', 'Resilience'],
    accent: '#DC2626',
  },
  {
    id: 'soak-endurance-testing',
    name: 'Soak (Endurance) Testing',
    subtitle: 'The Marathon Test',
    description:
      'Some of the nastiest production bugs never appear in a 5-minute load test. Soak Testing runs a system under a sustained, realistic production workload for hours or days to expose slow-burning degradation—such as gradual memory leaks, unclosed file descriptors, growing log files, or database connection pool exhaustion.',
    usage: [
      'Long-term memory leak detection',
      'Resource & connection pool stability',
      'Garbage collection & latency drift',
      '24/7 uptime verification',
    ],
    howUsed:
      'Scheduled overnight or over weekends in staging environments with continuous APM telemetry tracking heap usage, disk I/O, and p99 latency over time.',
    tools: ['k6', 'JMeter', 'Gatling', 'Grafana', 'Prometheus'],
    phase: 'Pre-Release / Staging Phase',
    phaseGroup: 'Pre-Release',
    keywords: ['Memory Leaks', 'Long-Running', 'Stability', 'Endurance'],
    accent: '#D97706',
  },
  {
    id: 'visual-regression-testing',
    name: 'Visual Regression Testing',
    subtitle: 'Pixel-Perfect Guardrails',
    description:
      'Functional tests can pass even when a CSS tweak pushes a checkout button off-screen or breaks dark mode contrast. Visual Regression Testing automatically captures screenshots of UI components and pages across viewports and browsers, diffing them against approved baselines to catch unintended layout, typography, or styling changes.',
    usage: [
      'Design system & component libraries',
      'Responsive layout verification',
      'Dark/light theme consistency',
      'Cross-browser rendering checks',
    ],
    howUsed:
      'Integrated into pull-request CI pipelines via Storybook or Playwright, surfacing side-by-side visual diffs for engineers and designers to approve or reject.',
    tools: ['Chromatic', 'Percy', 'Playwright Snapshots', 'BackstopJS', 'Applitools'],
    phase: 'QA / Staging Phase',
    phaseGroup: 'QA & Staging',
    keywords: ['UI Diffs', 'Snapshots', 'CSS', 'Design Systems', 'Storybook'],
    accent: '#EC4899',
  },
  {
    id: 'accessibility-testing',
    name: 'Accessibility (a11y) Testing',
    subtitle: 'Software Built for Everyone',
    description:
      'Accessibility Testing verifies that web and mobile applications are usable by people with visual, auditory, motor, or cognitive disabilities. It audits WCAG compliance, semantic HTML structure, ARIA attributes, keyboard-only navigation, focus management, and color contrast ratios.',
    usage: [
      'WCAG 2.1 / 2.2 compliance',
      'Keyboard & screen-reader usability',
      'Color contrast & tap target checks',
      'Legal & inclusive design standards',
    ],
    howUsed:
      'Combines automated CI checks (catching ~30–40% of issues like missing alt text or contrast) with manual keyboard walkthroughs and screen-reader testing (NVDA, VoiceOver).',
    tools: ['axe-core', 'Lighthouse', 'Pa11y', 'WAVE', 'VoiceOver / NVDA'],
    phase: 'QA / Staging Phase',
    phaseGroup: 'QA & Staging',
    keywords: ['WCAG', 'ARIA', 'Screen Reader', 'Keyboard Nav', 'Inclusive'],
    accent: '#06B6D4',
  },
  {
    id: 'canary-shadow-testing',
    name: 'Canary & Shadow Testing',
    subtitle: 'Validating with Live Traffic',
    description:
      'No staging environment perfectly mirrors production. Canary Testing routes a small percentage of live users (e.g., 1–5%) to a new release while monitoring error rates and latency before full rollout. Shadow Testing (dark launching) asynchronously mirrors real production requests to the new version without affecting user responses, safely comparing outputs and performance.',
    usage: [
      'Zero-downtime progressive rollouts',
      'High-risk backend or ML model migrations',
      'Validating real-world traffic patterns',
      'Automated rollback on metric spikes',
    ],
    howUsed:
      'Orchestrated at the load balancer, service mesh, or feature-flag layer with automated observability gates that promote or roll back releases based on live SLOs.',
    tools: ['Argo Rollouts', 'Istio', 'LaunchDarkly', 'Flagger', 'NGINX'],
    phase: 'Pre-Release / Production Phase',
    phaseGroup: 'Pre-Release',
    keywords: ['Progressive Delivery', 'Dark Launch', 'Traffic Mirroring', 'SLOs'],
    accent: '#7C3AED',
  },
]

