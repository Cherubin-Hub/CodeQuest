# JavaScript curriculum and readiness criteria

The target is independent development of small JavaScript applications: understand the language, build an accessible browser interface, work with asynchronous data, test and debug failures, and explain design decisions. Completing exercises does not establish exhaustive API knowledge or substitute for maintaining a real application.

This journey focuses on core JavaScript and browser development. HTML semantics are explained in the DOM exercises and fixtures; the separate HTML/CSS journey provides deeper layout and styling practice. Backend frameworks, databases, TypeScript, React, infrastructure, and other languages have separate journeys. They are useful next steps, not skills this JavaScript course silently claims to teach.

## Progression

| Level | Lessons | Prerequisites and exit skills | Assessment |
| --- | ---: | --- | --- |
| Beginner | 92 | No programming prerequisite. Trace execution; read syntax/runtime errors; use variables, types, expressions, conditions, loops, functions and arrays; define boundary and empty-input behavior; separate returned calculations from output. | Guided mini-projects, debugging repairs, mastery exercises, and Expense Tracker final project. |
| Intermediate | 45 | Beginner skills. Model records; understand references and shallow copies; transform collections; validate JSON and text; use closures/classes; organize ES modules; build DOM forms, event handlers, accessible controls and persistent state. | Inventory Manager mastery project and Accessible Task Board final project. |
| Advanced | 44 | Intermediate skills. Reason about Promise settlement and event ordering; request/validate HTTP data; model loading/errors; avoid stale results; implement retry/cancellation; choose data structures; understand scope, prototypes, descriptors, iterables and numeric limits; test injected boundaries. | Event emitter/cache mastery, debugging/testing exercises, and Bounded Task Pool final project. |
| Expert | 29 | Advanced skills. Explain algorithmic complexity and graph invariants; own resource lifetimes; design caches/middleware/state boundaries; apply narrow security policies; measure work; configure repeatable tooling; deliver and document an independently reviewable application. | Workflow Engine final project and an independent delivery rubric covering a real browser UI, tests, debugging, documentation and release evidence. |

Counts measure pacing, not rank or equal workload. Beginner uses smaller guided steps; later exercises combine prerequisites and require more independent implementation. Every written level ends with one final project, and lessons unlock in journey order.

## Beginner audit

All original 82 lesson IDs are retained. The original material covers introductory programming and does not require promises, classes, modules or graph algorithms. Strict equality now precedes the even/odd exercise that uses it. New exercises teach execution tracing, error diagnosis, input cleanup, boundary testing, empty-array contracts, return-versus-log, off-by-one repair and pure calculations. Reference-error practice follows variable declarations; function/array practice follows those prerequisites.

The guided trip, shipping and to-do projects intentionally integrate only already introduced basics. The Expense Tracker remains a console exercise using arrays and functions. Objects replace parallel arrays later, after the learner understands named records.

## Coverage map

| Area | Main lesson groups |
| --- | --- |
| Execution and debugging | Reading/tracing, syntax and reference errors, loop repair, minimal reproductions, error causes, independent DevTools rubric |
| Language and data | Objects/references, destructuring/spread, array pipelines, Date/UTC, Intl, Unicode code points, scope/TDZ, this/bind, classes/inheritance, prototypes, descriptors, Symbols, iterables, BigInt and integer money |
| Browser interfaces | Selection, safe node creation, classes/ARIA, live input values, clicks, form submit, delegation, Escape/focus restoration, cleanup, Storage, and interactive Task Board |
| Code organization | Named/default exports, aliases/re-exports, cached module state, pure domain modules, repository adapters, package commands and public configuration |
| Async data | Promises, chains, await, microtasks, all/allSettled/race, callback adaptation, sequential loops, HTTP GET/POST/status/shape, URL encoding, loading/error states, stale response guards, pagination, retry and cooperative cancellation |
| Testing and reliability | Assertions, table cases, rejection assertions, dependency injection, regression repairs, result contracts, invariants, partial failures, bounded concurrency, isolated storage and cleanup |
| Design, performance and security | Search/sort/graph/DP algorithms, LRU, middleware, reducers, atomic updates, debounce/throttle, WeakMap ownership, timing instrumentation, safe rendering/navigation, allowlisted updates, secret-free logs/configuration |
| Delivery | Repeatable package scripts, lockfile purpose, feature detection, release gates, manual unit/integration/browser testing, Git review, README reproducibility, deployment and rollback evidence |

## What the exercise runtime actually provides

- Console exercises run in a fresh Web Worker with a three-second limit and blocked network APIs. Top-level `await` is supported by the learning harness; this is not a statement that every script environment supports it.
- Browser exercises run JavaScript against a real DOM in an iframe without `allow-same-origin`. CSP blocks network and form submissions. HTML fixtures live in lesson setup, not in the learner's JavaScript editor. The content checker uses jsdom and the same grading source; layout, focus behavior across actual browsers, and accessibility still need real-browser testing.
- Storage is an isolated in-memory implementation of the exercised Storage interface. It resets between runs and never accesses the learner's actual account or draft storage.
- Fetch is a fixture adapter for the exercised response interface, not a live HTTP client or a complete implementation of Response. Request options are inspected with injected test doubles. Lessons explicitly distinguish transport errors from HTTP statuses.
- Multi-file module exercises compile static ES import/export syntax into an isolated module loader. They support relative JavaScript files and cached state. They do not implement npm resolution, import maps, dynamic import, native module URL semantics, or top-level await inside module files. A local real-project delivery exercise is required to practice standard tooling outside this lab.

## Verification and acceptance

Run `npm run content:verify:javascript` to check reference solutions, unfinished starters, and level structure. Run `npm run test:js-runner` and `npm run test:js-labs` for grading behavior, DOM events, module caching, fixture requests and the generated preview message protocol. TypeScript and ESLint check application changes.

Automated checks establish the tested behavior, not curriculum completeness or job readiness by themselves. The Expert final project's delivery rubric requires another developer to run a real application from its README, exercise a failure, and review keyboard behavior, test/build results and configuration boundaries. Use those outcomes to identify remaining learning needs.
