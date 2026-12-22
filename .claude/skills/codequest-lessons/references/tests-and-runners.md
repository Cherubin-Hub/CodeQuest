# Tests and runners

## Test line format

```
type | Name shown to the learner | value
```

The valid types are the `TEST_TYPES` set in `scripts/content.ts`, defined in `lib/runner/harness.ts` (`LessonTest`). Not every runner supports every type. Check the runner's harness before using one.

| Type | Value | Where |
|---|---|---|
| `output` | The whole printed output. Use `\n` between lines; trailing spaces are trimmed. | All code runners |
| `includes` | Text that the output must contain | All code runners |
| `expr` | A boolean expression that must be truthy, run after the program in the learner's scope. JavaScript-family runners allow `await` and `$helpers`. | Most runners; see the harness |
| `code` | `/regex/flags` that must match the learner's source (all files) | All |
| `nocode` | `/regex/flags` that must NOT match | All |
| `result` | SQL: the last result table equals the reference script's, in order | SQL, PostgreSQL |
| `rows` | SQL: the same, in any row order | SQL, PostgreSQL |
| `columns` | SQL: the last result's column names, comma-separated | SQL, PostgreSQL |
| `typeok` | TypeScript: learner code plus this line type-checks | TypeScript |
| `typeerror` | TypeScript: learner code plus this line has a type error in that line | TypeScript |
| `exitcode` | The process exit code | Node.js |

Guidelines:

- 3–5 tests per lesson; a final project may have more, one per requirement.
- Test names are what the learner sees, so phrase them as requirements: "Prints the total", "GET /books/2 returns 404".
- Check behaviour first, using output, values, HTTP responses or files. Then add one `code` or `nocode` test that requires the concept being taught (for example `/\.map\(/` or `nocode | No readFileSync | /readFileSync/`).
- Avoid `output` tests on long objects or arrays whose formatting may wrap. Print individual fields or `JSON.stringify` instead.
- Regexes must allow harmless variations in whitespace, quotes and names that the task didn't fix: write `/levels\[\s*levels\.length\s*-\s*1\s*\]/`, not an exact string.
- Each starter must fail at least one test, but should still run without crashing where possible, so the learner sees helpful output.
- For a server lesson, keep each `$req` test independent where possible. State carries over between tests, in order.

## Which runner grades which journey

`language` in `course.json` picks the runner. `scripts/verify-content.ts` dispatches to the same runners the app uses. The harness's top comment is the reference for what the sandbox supports, its `$helpers` and its quirks. Read it before writing for a journey.

| Language (journeys) | Harness to read |
|---|---|
| (none) → javascript (main `content/` journey) | `lib/runner/harness.ts`, `lib/runner/javascriptLab.ts` |
| python (python, machine-learning, pyspark, ai-engineering) | `lib/runner/pyHarness.ts` (+ `pyModules.ts`, `pysparkShim.ts`, `anthropicShim.ts`) |
| sql | `lib/runner/sqlHarness.ts` |
| react, react-native | `lib/runner/reactHarness.ts` |
| typescript | `lib/runner/tsHarness.ts` |
| html (html-css) | `lib/runner/htmlHarness.ts` |
| tailwind | `lib/runner/tailwindHarness.ts` |
| node (nodejs) | `lib/runner/nodeHarness.ts` |
| nextjs | `lib/runner/nextHarness.ts` |
| angular, vue | `angularHarness.ts`, `vueHarness.ts` |
| php, django, aspnet | `phpHarness.ts`, `djangoHarness.ts`, `aspnetHarness.ts` |
| terminal, powershell, git, docker, kubernetes | `terminalHarness.ts`, `powershellHarness.ts`, `gitHarness.ts`, `dockerHarness.ts`, `k8sHarness.ts` |
| dart, flutter, swift, swiftui, kotlin, java, csharp, go, ruby, lua | `<lang>Harness.ts` (+ `<lang>Engine.ts`) |
| postgresql, r, excel, powerbi, prompt | `lib/runner/extraLanguages.ts`, then `pgHarness.ts`, `rHarness.ts`, `excelHarness.ts`, `powerbiHarness.ts`, `promptHarness.ts` |

All of these are simulations, not the real runtime. They support the subset the journey teaches. When a lesson needs something a simulator doesn't support, prefer a different example. If the gap is a real bug (it behaves differently from the real runtime), report it, and fix it only when the user wants runner work. Each runner with tests has an `npm run test:*` script (see `package.json`). Run it after any runner change.

## Python runner notes (Pyodide, Python 3.14)

- One file, `main.py`, run as a real `__main__` module (so `doctest.testmod()`, `patch("__main__.x")` and tracebacks with source lines all work). Only stdout is captured; `input()` raises.
- To check in an `expr` test that something raises (an expression can't contain `try`): `__import__("unittest").TestCase().assertRaisesRegex(ValueError, "^msg$", func, arg) is None`.
- In test regexes, a bare `|` means "or" (lines split only on ` | ` with spaces). `\|` is a literal pipe.
- Each run starts in a fresh, empty working folder. Create input files in `=== setup`, which is hidden and runs in the learner's globals. Prefix setup names with `_` and `del` them at the end. Show the file's contents in the task.
- Stand-in modules: in setup, `types.ModuleType("name")` + `exec(src, m.__dict__)` + `sys.modules["name"] = m`.
- `asyncio.run` uses a simulated clock: sleeps are instant but correctly ordered, and `loop.time()` is simulated. `expr` tests can't `await`, but can call `asyncio.run(...)`.
- logging: `basicConfig(stream=sys.stdout, ...)`, otherwise nothing shows. The runner resets logging before each run.
- unittest: run the suite into `io.StringIO()` and print your own summary. The `Ran N tests in 0.001s` line is non-deterministic, and `unittest.main()` exits.
- Sets print in an unpredictable order: print `sorted(...)`. Avoid `date.today()`/`now()` in output, and seed `random`.

## Reading `content:verify` failures

- `✗ slug: solution fails [names] output: […]`: the reference solution fails those tests. Either the solution or the test is wrong, or the runner lacks the feature. Read the printed output first.
- `✗ slug: starter code already passes every test`: the starter is too complete, or the tests are too weak. Remove the work from the starter, or add a test for what the task asks.
- Parse errors (`bad test line`, `unknown test type`, `missing === starter`, quiz errors) come from `scripts/content.ts`. The message names the slug and the problem.
- Level problems (`has 0 final projects`, `must end with its final project`) come from `checkLevels`. They are only checked when you run a whole journey (`--path <journey>` with no slugs) or everything.
