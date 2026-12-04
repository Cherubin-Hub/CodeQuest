// Checks every lesson: the solution must pass all tests and the starter code must not.
// Run: npm run content:verify
import { RUNNER_SOURCE, type RunResult, type LessonTest } from "../lib/runner/harness.ts";
import { loadContent } from "./content.ts";

const runLesson = new Function(`${RUNNER_SOURCE}; return __runLesson;`)() as (code: string, tests: LessonTest[]) => RunResult;

let failures = 0;
for (const course of loadContent().courses) {
  for (const ch of course.chapters) {
    for (const l of ch.lessons) {
      const sol = runLesson(l.solution, l.tests);
      const failed = sol.results.filter((r) => !r.passed);
      if (sol.error || failed.length) {
        failures++;
        console.error(`✗ ${l.slug}: solution fails`, sol.error ?? "", failed.map((f) => f.name), "\n  output:", sol.logs);
      }
      const start = runLesson(l.starter, l.tests);
      if (start.results.every((r) => r.passed)) {
        failures++;
        console.error(`✗ ${l.slug}: starter code already passes every test`);
      }
    }
  }
}

if (failures) {
  console.error(`\n${failures} problem(s) found`);
  process.exit(1);
}
console.log("✓ All lessons verified");
