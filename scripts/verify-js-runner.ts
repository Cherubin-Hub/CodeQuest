import assert from "node:assert/strict";
import { test } from "node:test";
import { RUNNER_SOURCE, type LessonTest, type RunResult } from "../lib/runner/harness.ts";

const run = new Function(`${RUNNER_SOURCE}; return __runLesson;`)() as (
  code: string, tests: LessonTest[], asyncMode?: boolean,
) => RunResult | Promise<RunResult>;
const expr = (value: string): LessonTest => ({ type: "expr", name: value, value });

test("synchronous callers retain synchronous results and output snapshots", () => {
  const result = run('const items = [1]; console.log(items.length);', [
    expr('(items.push(2), items.length === 2)'),
    { type: "output", name: "original output", value: "1" },
  ]) as RunResult;
  assert.equal(result instanceof Promise, false);
  assert.equal(result.error, undefined);
  assert.ok(result.results.every(r => r.passed));
});

test("awaits learner code and expression tests before grading", async () => {
  const result = await run('const value = await Promise.resolve(7); console.log(value);', [
    expr('(await Promise.resolve(value)) === 7'),
    expr('(await Promise.resolve(false))'),
    { type: "output", name: "awaited output", value: "7" },
  ], true);
  assert.equal(result.error, undefined);
  assert.deepEqual(result.results.map(r => r.passed), [true, false, true]);
});

test("isolates rejected async checks and continues later checks", async () => {
  const result = await run('const value = 4;', [
    expr('await Promise.reject(new Error("check failed"))'),
    expr('value === 4'),
  ], true);
  assert.equal(result.error, undefined);
  assert.equal(result.results[0].passed, false);
  assert.equal(result.results[0].message, "check failed");
  assert.equal(result.results[1].passed, true);
});

test("reports learner rejections and syntax errors as failed runs", async () => {
  for (const code of ['await Promise.reject(new Error("loader failed"));', 'const = ;']) {
    const result = await run(code, [expr('true')], true);
    assert.ok(result.error);
    assert.equal(result.results[0].passed, false);
  }
});

test("awaited tests run sequentially and do not change the output assertion", async () => {
  const result = await run('let n = 0; console.log("lesson");', [
    expr('await (async () => { await Promise.resolve(); n++; console.log("test"); return n === 1; })()'),
    expr('n === 1'),
    { type: "output", name: "learner output", value: "lesson" },
  ], true);
  assert.ok(result.results.every(r => r.passed));
});

test("each execution gets fresh lexical state", async () => {
  const results = await Promise.all([1, 2].map(value => run(
    `let count = ${value}; await Promise.resolve();`, [expr(`++count === ${value + 1}`)], true,
  )));
  assert.ok(results.every(result => result.results[0].passed));
});
