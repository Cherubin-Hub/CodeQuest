# React curriculum and readiness criteria

The React journey contains **164 lessons**: 84 Beginner, 30 Intermediate, 28 Advanced and 22 Expert. Every level ends with a final project. Counts reflect pacing and scope, not equal workloads or exhaustive API coverage.

The aim is independent delivery of an accessible, tested React application, including recovery from failures and an explanation of state, data and deployment decisions. Completing the sandbox alone does not establish professional readiness. The independent delivery review below is part of the Expert assessment.

## Prerequisites and progression

Before Beginner, understand JavaScript functions, arrays, objects, immutable updates, destructuring, callbacks and ES import syntax. The JavaScript journey supplies these prerequisites. Before Intermediate, also understand promises, async/await, rejection handling and closures. Learn HTML semantics and CSS layout alongside React; this journey does not replace the dedicated HTML/CSS, JavaScript, TypeScript, backend or Next.js journeys.

| Level | Lessons | Scope and exit skills | Final assessment |
| --- | ---: | --- | --- |
| Beginner | 84 | JSX, component composition, props, conditional output, lists and keys, event handlers, state snapshots and updaters, immutable collections, controlled forms, basic validation, derived values, effect/ref basics and hook ordering | Workout Tracker, including rapid-add identity regression |
| Intermediate | 30 | Pure reducers and history, normalized selection, key-based reset, context scope, controlled contracts, slots, reusable hooks, subscription ownership, visible request states, retry, stale response protection, cancellation, reusable accessible fields and preserved drafts | Reading Planner: reducer/context, validated form, stable records, filtering and row callbacks |
| Advanced | 28 | Feature boundaries, repositories, runtime validation, public configuration, route/navigation contracts, focus after navigation, render error boundaries and recovery, transitions, deferred values, lazy/Suspense/use, measured memoization, callback identity, debounce, profiling and regression tests | Project Explorer: validated asynchronous data, retry, search, empty states, detail navigation and retained filters |
| Expert | 22 | External-store snapshots and batching, controlled/uncontrolled APIs, compound keyboard tabs, portals, imperative handles, React Actions, form status, optimistic rollback, ordered Actions, public server/client data contracts, deterministic initial rendering, authorization presentation, safe links, cache races, diagnostic privacy and release evidence | Team Workspace: independent concurrent optimistic mutations, rollback ownership, reducer invariants, validated reads, failure recovery, plus real-application delivery |

All original 76 React lesson IDs and the four course identities are retained. Eight foundation lessons are inserted after their prerequisites. Previously empty Intermediate, Advanced and Expert courses now contain written lessons and assessments. Learners retain completed lesson identities; new prerequisites still need to be completed in journey order.

## Beginner audit

The original component, prop, list, event, state, form, collection and basic effect exercises belong at Beginner level. Reducers, context, request races and performance techniques are introduced later. New foundations address state snapshots, top-level hook order, handler binding errors, explicit empty output, nested immutable updates, visible labels, validation feedback and avoiding effects for derived values.

Existing examples no longer claim that `Date.now()` guarantees a fresh list id. Guided local lists derive an unused id from current records; Workout Tracker owns a monotonic ref. Persistent or distributed data should use an appropriate data-layer identity strategy. Effect notes now explain cleanup and development Strict Mode replay instead of promising setup happens once for an application's lifetime.

## What the sandbox provides

- A real React **19.3.1** client renderer in an isolated iframe. JSX and ES imports are transformed with Sucrase. Imports support React, React DOM and its client entry; React Native has its separate adapter. These React lessons use one editor file, not a full npm application or file-system router.
- Preview, DOM queries, clicks, typing, submission, focus checks and asynchronous assertions. Each expression starts with a fresh render, and teardown unmounts effects. Component behavior is checked along with selected API/source contracts. The reference solution must pass; unfinished starter code must fail at least one check.
- A five-second run budget after the CDN runtime is ready. The first browser run downloads the pinned React runtime. The offline content checker uses the installed React packages and jsdom, with the same grading source. Form Actions use the document's FormData implementation.
- Injected repository functions and stable promises for requests and Suspense. CSP blocks live network access and ordinary form navigation. Client form Actions run locally; they are **not** Server Functions, API endpoints, authorization or durable persistence.
- In-memory navigation adapters for route and URL contracts. The exercises do **not** implement browser history, framework routing, streaming SSR, hydration or React Server Components. Server/client lessons practice safe data contracts and deterministic initial output; the real framework exercise below is required to validate those boundaries.
- No React Compiler transform, browser layout engine in the offline checker, production profiling build, real screen reader or full keyboard/browser integration suite. Memoization exercises use work counts instead of fragile elapsed-time thresholds. Actual layout, browser focus behavior and accessibility need external checks.

## Required independent delivery review

After the Team Workspace lab, build and deliver a separate application in a real repository. Another developer must be able to reproduce the following from its README and evidence:

1. **Reproducible setup.** Use a documented current React build tool or framework, a pinned/locked dependency set, development/build/start scripts, an environment example containing public placeholders and clear prerequisites. Explain where secrets live. Install and run from a fresh checkout.
2. **Working feature.** Provide real create, read, edit and delete flows against an API or documented persistence adapter. Include controlled forms, validation, loading, empty and error states, retry, stable record identities and a deliberate policy for stale requests and optimistic failures.
3. **Real routing.** Use a supported router or framework router. Demonstrate direct nested URLs, refresh, back/forward, search parameters, unknown routes, navigation focus and meaningful page titles. Explain which state belongs in the URL, component tree or data cache.
4. **Trusted boundaries.** Authenticate and authorize mutations on the server, including attempts using another account's record id. Validate inbound data, project public props and prevent private credentials or raw user content from entering client bundles and diagnostics. Hiding a button does not satisfy this requirement.
5. **Server/client rendering.** In an appropriate framework example, keep interactive state in a client boundary and trusted reads in server code. Demonstrate matching initial server/client output and no hydration warnings. Explain SSR versus Server Components, serializable public data, Server Function validation, cache scope and request isolation. The in-browser lab cannot certify this work.
6. **Testing and debugging.** Run domain unit tests, component interaction tests with a standard React testing library, and real-browser end-to-end tests. Include an out-of-order response, a rejected mutation with rollback, duplicate clicks, cleanup/remount, a validation failure and an empty response. Show a minimal reproduction and regression test for one defect you repaired. Treat Strict Mode and hook/dependency lint findings as feedback to resolve.
7. **Accessibility.** Review semantic headings and controls, labels/descriptions, validation messages, keyboard-only forms, tabs, navigation and any modal. For a modal, demonstrate accessible naming, focus containment, Escape, inert background and restored focus. Check contrast and a screen-reader flow in a real browser. This curriculum's portal notice is nonmodal and supplies none of those modal guarantees.
8. **Performance.** Capture a representative interaction with React/browser profiling tools. Identify the work or network bottleneck, apply one justified change and compare evidence. Explain whether state placement, code splitting, data caching, virtualization or memoization is appropriate. If React Compiler is configured, explain what it does and what correctness responsibilities remain.
9. **Types and maintenance.** Apply the TypeScript journey to type at least one reusable component and an asynchronous result with explicit success/error variants. Keep runtime validation at untrusted boundaries. Document component contracts, hook cleanup, cache invalidation and deliberate tradeoffs; add CI commands for types, lint, meaningful tests and production build.
10. **Release and rollback.** Deploy a production build, verify routes and real data operations, collect smoke-test results, document an actionable rollback and confirm it against a preview or prior artifact. Provide the commit, deployment URL and test/build evidence. Use remaining failures to plan further practice.

Passing the editor tests is the first stage. The application, failure demonstrations and independent review establish whether the learner can deliver these skills outside a controlled exercise.

## Verification and source material

Run `npm run content:verify:react` for all solutions, starters and level structure. Run `npm run test:react-runner` for recovered/uncaught errors, form Actions, pending state and optimistic rollback. Generate database content with `npm run seed:generate`; then apply it through `npm run db:apply`. Generated SQL omits reference solutions and updates existing rows by identity.

The curriculum follows the official React documentation: [Learning React](https://react.dev/learn), [state identity](https://react.dev/learn/preserving-and-resetting-state), [avoiding unnecessary effects](https://react.dev/learn/you-might-not-need-an-effect), [external stores](https://react.dev/reference/react/useSyncExternalStore), [Suspense](https://react.dev/reference/react/Suspense), [form Actions](https://react.dev/reference/react-dom/components/form), [useActionState](https://react.dev/reference/react/useActionState), [optimistic UI](https://react.dev/reference/react/useOptimistic), [Server Components](https://react.dev/reference/rsc/server-components) and [React Compiler](https://react.dev/learn/react-compiler/introduction). Framework-specific details must be checked against that framework's installed documentation during the independent project.
