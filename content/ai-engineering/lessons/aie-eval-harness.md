---
title: A Tiny Eval Harness
kind: theory_practice
xp: 10
---
=== theory
How do you know a prompt change made your app **better**, not just different? You can't eyeball a few replies and hope. You need an **eval**: a fixed set of test cases, an automatic check for each, and a score.

```python
CASES = [
    {"input": "What is 2 + 2?", "expected": "4"},
    {"input": "What is the capital of France?", "expected": "Paris"},
]
```

An eval harness:

1. runs every case through the **same** function your app uses,
2. checks each output (here: does the reply contain the expected text, ignoring case?),
3. reports the **pass rate** and lists the failures so you can inspect them.

Run it before and after every prompt or model change. If the pass rate drops, you caught a regression before your users did. Start small (10–20 cases from real usage) and add a case every time you find a bug.
=== task
1. Write `run_eval(cases)` that calls `ask(case["input"])` for each case and returns a dict:
   - `"passed"`: number of cases whose reply contains `case["expected"]` (case-insensitive),
   - `"total"`: number of cases,
   - `"pass_rate"`: `passed / total` (use `0.0` for an empty list),
   - `"failures"`: the inputs of the failing cases, in order.
2. Run it on `CASES` and print `Pass rate: N%` (rounded to a whole number, e.g. with `:.0%`), then each failure on its own line prefixed with `FAIL: `.

Expected output:

```
Pass rate: 75%
FAIL: What is the capital of Peru?
```
=== hint
`ok = case["expected"].lower() in ask(case["input"]).lower()`. Format the rate with `f"{report['pass_rate']:.0%}"`.
=== starter
import anthropic

client = anthropic.Anthropic()

CASES = [
    {"input": "What is 2 + 2?", "expected": "4"},
    {"input": "What is the capital of France?", "expected": "Paris"},
    {"input": "What is the capital of Japan?", "expected": "tokyo"},
    {"input": "What is the capital of Peru?", "expected": "Lima"},
]


def ask(question):
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": question}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


def run_eval(cases):
    pass


report = run_eval(CASES)
=== solution
import anthropic

client = anthropic.Anthropic()

CASES = [
    {"input": "What is 2 + 2?", "expected": "4"},
    {"input": "What is the capital of France?", "expected": "Paris"},
    {"input": "What is the capital of Japan?", "expected": "tokyo"},
    {"input": "What is the capital of Peru?", "expected": "Lima"},
]


def ask(question):
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": question}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


def run_eval(cases):
    passed = 0
    failures = []
    for case in cases:
        output = ask(case["input"])
        if case["expected"].lower() in output.lower():
            passed += 1
        else:
            failures.append(case["input"])
    total = len(cases)
    return {
        "passed": passed,
        "total": total,
        "pass_rate": passed / total if total else 0.0,
        "failures": failures,
    }


report = run_eval(CASES)
print(f"Pass rate: {report['pass_rate']:.0%}")
for failure in report["failures"]:
    print(f"FAIL: {failure}")
=== setup
import anthropic
=== tests
output | Prints the pass rate and the failure | Pass rate: 75%\nFAIL: What is the capital of Peru?
expr | Report counts are correct | report["passed"] == 3 and report["total"] == 4 and report["pass_rate"] == 0.75
expr | Runs every case through the model | len(anthropic.offline.requests) == 4
expr | Matching ignores case | run_eval([{"input": "Hello", "expected": "HELLO!"}])["passed"] == 1
expr | Empty case lists don't crash | run_eval([]) == {"passed": 0, "total": 0, "pass_rate": 0.0, "failures": []}
