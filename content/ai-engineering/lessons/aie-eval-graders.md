---
title: Graders for Evals
kind: theory_practice
xp: 10
---
=== theory
"Contains the expected text" is only one way to grade. Different features need different checks, called **graders**:

| Grader | Passes when | Good for |
|---|---|---|
| `exact` | output (stripped) equals the value | labels like `positive` |
| `contains` | value appears in the output (case-insensitive) | facts in free text |
| `regex` | the regex finds a match | formats: dates, order ids |
| `json_keys` | output is valid JSON with all listed keys | structured outputs |
| `max_words` | output has at most N words | "keep it short" rules |

Code-based graders like these are fast, free and deterministic, so use them wherever you can. For fuzzy qualities ("is this answer polite and correct?") teams add **model-graded** evals, where another Claude call judges the output against a rubric; you'll see those in later levels.

A neat design is one `grade(case, output)` function that dispatches on `case["check"]`, so test cases are pure data:

```python
{"input": "...", "check": "max_words", "value": 12}
```
=== task
Write `grade(case, output)` returning `True`/`False` based on `case["check"]`:

- `"exact"`: `output.strip() == case["value"]`
- `"contains"`: `case["value"].lower() in output.lower()`
- `"regex"`: `re.search(case["value"], output)` finds a match
- `"json_keys"`: `output` parses as a JSON object containing every key in `case["value"]` (invalid JSON → `False`)
- `"max_words"`: `len(output.split()) <= case["value"]`
- anything else: raise `ValueError("Unknown check: NAME")`

The program grades the model's replies to `CASES` and prints each result. Expected output:

```
PASS exact
PASS contains
PASS regex
FAIL max_words
PASS json_keys
```
=== hint
For `json_keys`, wrap `json.loads(output)` in `try` / `except json.JSONDecodeError: return False`, then check `isinstance(data, dict) and all(k in data for k in case["value"])`.
=== starter
import json
import re
import anthropic

client = anthropic.Anthropic()

CASES = [
    {"input": "What is the sentiment of: I love it, great job!", "check": "exact", "value": "positive"},
    {"input": "What is the capital of Japan?", "check": "contains", "value": "tokyo"},
    {"input": "What is 3 * 4?", "check": "regex", "value": r"= \d+$"},
    {"input": "Write a story about a dragon.", "check": "max_words", "value": 50},
]


def ask(question, **kwargs):
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=300,
        messages=[{"role": "user", "content": question}],
        **kwargs,
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


def grade(case, output):
    pass


for case in CASES:
    print(("PASS " if grade(case, ask(case["input"])) else "FAIL ") + case["check"])

schema = {"type": "object", "properties": {"city": {"type": "string"}, "country": {"type": "string"}},
          "required": ["city", "country"], "additionalProperties": False}
reply = ask("Where is the Eiffel Tower?", output_config={"format": {"type": "json_schema", "schema": schema}})
print(("PASS " if grade({"check": "json_keys", "value": ["city", "country"]}, reply) else "FAIL ") + "json_keys")
=== solution
import json
import re
import anthropic

client = anthropic.Anthropic()

CASES = [
    {"input": "What is the sentiment of: I love it, great job!", "check": "exact", "value": "positive"},
    {"input": "What is the capital of Japan?", "check": "contains", "value": "tokyo"},
    {"input": "What is 3 * 4?", "check": "regex", "value": r"= \d+$"},
    {"input": "Write a story about a dragon.", "check": "max_words", "value": 50},
]


def ask(question, **kwargs):
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=300,
        messages=[{"role": "user", "content": question}],
        **kwargs,
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


def grade(case, output):
    check, value = case["check"], case["value"]
    if check == "exact":
        return output.strip() == value
    if check == "contains":
        return value.lower() in output.lower()
    if check == "regex":
        return re.search(value, output) is not None
    if check == "json_keys":
        try:
            data = json.loads(output)
        except json.JSONDecodeError:
            return False
        return isinstance(data, dict) and all(k in data for k in value)
    if check == "max_words":
        return len(output.split()) <= value
    raise ValueError(f"Unknown check: {check}")


for case in CASES:
    print(("PASS " if grade(case, ask(case["input"])) else "FAIL ") + case["check"])

schema = {"type": "object", "properties": {"city": {"type": "string"}, "country": {"type": "string"}},
          "required": ["city", "country"], "additionalProperties": False}
reply = ask("Where is the Eiffel Tower?", output_config={"format": {"type": "json_schema", "schema": schema}})
print(("PASS " if grade({"check": "json_keys", "value": ["city", "country"]}, reply) else "FAIL ") + "json_keys")
=== setup
import anthropic


def _err(case):
    try:
        grade(case, "x")
    except ValueError as e:
        return str(e)
=== tests
output | Grades every case | PASS exact\nPASS contains\nPASS regex\nFAIL max_words\nPASS json_keys
expr | exact strips whitespace but is case-sensitive | grade({"check": "exact", "value": "yes"}, " yes\n") is True and grade({"check": "exact", "value": "yes"}, "Yes") is False
expr | regex grader | grade({"check": "regex", "value": r"A\d{3}"}, "Order A123 shipped") is True and grade({"check": "regex", "value": r"A\d{3}"}, "none") is False
expr | json_keys handles bad JSON and missing keys | grade({"check": "json_keys", "value": ["a"]}, "not json") is False and grade({"check": "json_keys", "value": ["a", "b"]}, '{"a": 1}') is False and grade({"check": "json_keys", "value": ["a"]}, '[1]') is False
expr | max_words counts words | grade({"check": "max_words", "value": 3}, "one two three") is True and grade({"check": "max_words", "value": 2}, "one two three") is False
expr | Unknown checks raise ValueError | _err({"check": "vibes", "value": 1}) == "Unknown check: vibes"
