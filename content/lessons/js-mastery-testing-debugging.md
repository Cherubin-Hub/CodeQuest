---
title: Mini Test Runner
kind: mastery
---
=== theory
🧪 Your team's checkout has a discount bug that slipped past a demo. Build a tiny table-driven test runner with an injected logger so the bug shows up as a clear, reproducible failure instead of a silent pass.
=== task
Write `async runCases(fn, cases, log)`. Each case is `{ name, input, expected }` or `{ name, input, throws: true }`. Run the cases in order; `fn` may be sync or async, and one failing case must not stop the others.

- A value case passes when `Object.is(await fn(input), expected)`; otherwise log `FAIL <name>: expected <expected>, got <actual>`.
- A `throws` case passes when `fn` throws or rejects; otherwise log `FAIL <name>: expected an error, got <actual>`.
- An unexpected error logs `FAIL <name>: threw <message>`.
- A passing case logs `PASS <name>`.

Write every line through the injected `log` (not `console.log`), and return `{ passed, failed }` where `passed` is a count and `failed` is an array of failing case names.

The starter prints:

```
PASS small order
FAIL boundary gets 10% off: expected 45, got 50
PASS large order
PASS rejects negative totals
FAIL rejects text totals: threw Invalid total
3 passed, failed: boundary gets 10% off, rejects text totals
```
=== hint
Wrap each case in its own try/catch around `await fn(case.input)`. Decide the message inside the try (value or missing error) and inside the catch (expected or unexpected error).
=== starter
function discounted(total) {
  if (typeof total !== "number" || total < 0) throw new RangeError("Invalid total");
  return total > 50 ? total * 0.9 : total;
}

const cases = [
  { name: "small order", input: 20, expected: 20 },
  { name: "boundary gets 10% off", input: 50, expected: 45 },
  { name: "large order", input: 100, expected: 90 },
  { name: "rejects negative totals", input: -1, throws: true },
  { name: "rejects text totals", input: "80", expected: 72 },
];

async function runCases(fn, cases, log) {
  // Your code here
}

const summary = await runCases(discounted, cases, console.log);
console.log(`${summary.passed} passed, failed: ${summary.failed.join(", ")}`);
=== solution
function discounted(total) {
  if (typeof total !== "number" || total < 0) throw new RangeError("Invalid total");
  return total > 50 ? total * 0.9 : total;
}

const cases = [
  { name: "small order", input: 20, expected: 20 },
  { name: "boundary gets 10% off", input: 50, expected: 45 },
  { name: "large order", input: 100, expected: 90 },
  { name: "rejects negative totals", input: -1, throws: true },
  { name: "rejects text totals", input: "80", expected: 72 },
];

async function runCases(fn, cases, log) {
  let passed = 0;
  const failed = [];
  for (const testCase of cases) {
    let problem = null;
    try {
      const actual = await fn(testCase.input);
      if (testCase.throws) problem = `expected an error, got ${actual}`;
      else if (!Object.is(actual, testCase.expected)) problem = `expected ${testCase.expected}, got ${actual}`;
    } catch (error) {
      if (!testCase.throws) problem = `threw ${error.message}`;
    }
    if (problem === null) {
      passed++;
      log(`PASS ${testCase.name}`);
    } else {
      failed.push(testCase.name);
      log(`FAIL ${testCase.name}: ${problem}`);
    }
  }
  return { passed, failed };
}

const summary = await runCases(discounted, cases, console.log);
console.log(`${summary.passed} passed, failed: ${summary.failed.join(", ")}`);
=== tests
output | Reports the discount bug clearly | PASS small order\nFAIL boundary gets 10% off: expected 45, got 50\nPASS large order\nPASS rejects negative totals\nFAIL rejects text totals: threw Invalid total\n3 passed, failed: boundary gets 10% off, rejects text totals
expr | Logs only through the injected logger | await (async()=>{const lines=[];const r=await runCases(n=>n+1,[{name:"one",input:1,expected:2}],l=>lines.push(l));return lines.join()==="PASS one"&&r.passed===1&&r.failed.length===0;})()
expr | Awaits async functions and rejections | await (async()=>{const lines=[];const r=await runCases(async n=>{if(n<0)throw new Error("neg");return n;},[{name:"a",input:3,expected:3},{name:"b",input:-1,throws:true},{name:"c",input:-2,expected:0}],l=>lines.push(l));return r.passed===2&&r.failed.join()==="c"&&lines[2]==="FAIL c: threw neg";})()
expr | Fails throws-cases that return normally | await (async()=>{const lines=[];const r=await runCases(n=>n*2,[{name:"x",input:4,throws:true}],l=>lines.push(l));return r.failed.join()==="x"&&lines[0]==="FAIL x: expected an error, got 8";})()
expr | Compares with Object.is | await (async()=>{const r=await runCases(n=>n,[{name:"nan",input:NaN,expected:NaN},{name:"zero",input:-0,expected:0}],()=>{});return r.passed===1&&r.failed.join()==="zero";})()
expr | Handles an empty table | await (async()=>{const lines=[];const r=await runCases(()=>{throw new Error("never");},[],l=>lines.push(l));return r.passed===0&&r.failed.length===0&&lines.length===0;})()
