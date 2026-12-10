---
title: Choosing a Model
kind: theory_practice
xp: 10
---
=== theory
The `model` string picks which Claude answers. Current model IDs (exact strings, no date suffixes):

| Model ID | When to reach for it |
|---|---|
| `claude-opus-5-5` | The default choice: the most capable everyday model, best for hard reasoning, coding and agents |
| `claude-sonnet-5-5` | A strong balance of quality, speed and price |
| `claude-haiku-5-5` | Fastest and cheapest; great for high-volume simple jobs like classification and extraction |
| `claude-fable-5-2` | The highest-priced model in the lineup; use it only where you've measured that it helps |

Older models such as `claude-opus-5`, `claude-sonnet-5`, `claude-opus-4-8` and `claude-haiku-4-5` are still served, but new code should use the current ones.

A common pattern is **routing**: send cheap, simple tasks to a small model and hard ones to a big one. Keep the mapping in one dictionary so it's easy to change.

A typo or retired model name doesn't silently fall back. The API answers with HTTP 404, which the SDK raises as `anthropic.NotFoundError`:

```python
try:
    client.messages.create(model="claude-opus-5.5", ...)   # dot instead of dash
except anthropic.NotFoundError as e:
    print(e.status_code)   # 404
```
=== task
1. Write `pick_model(task_type)` using the `ROUTES` dictionary; unknown task types get `"claude-opus-5-5"`.
2. Write `safe_create(model, prompt)` that sends the prompt (`max_tokens=200`) with the given model and returns the response. If the API raises `anthropic.NotFoundError`, retry once with `"claude-opus-5-5"` and return that response instead.
3. The demo prints which model actually answered and a route. Expected output:

```
claude-opus-5-5
claude-haiku-5-5
```
=== hint
`ROUTES.get(task_type, "claude-opus-5-5")`. In `safe_create`, wrap the call in `try:` / `except anthropic.NotFoundError:` and call `create` again with the default model.
=== starter
import anthropic

client = anthropic.Anthropic()

ROUTES = {
    "classification": "claude-haiku-5-5",
    "summary": "claude-sonnet-5-5",
    "coding": "claude-opus-5-5",
}


def pick_model(task_type):
    return ROUTES[task_type]


def safe_create(model, prompt):
    return client.messages.create(
        model=model,
        max_tokens=200,
        messages=[{"role": "user", "content": prompt}],
    )


response = safe_create("claude-3-opus-latest", "Hello")
print(response.model)
print(pick_model("classification"))
=== solution
import anthropic

client = anthropic.Anthropic()

ROUTES = {
    "classification": "claude-haiku-5-5",
    "summary": "claude-sonnet-5-5",
    "coding": "claude-opus-5-5",
}


def pick_model(task_type):
    return ROUTES.get(task_type, "claude-opus-5-5")


def safe_create(model, prompt):
    messages = [{"role": "user", "content": prompt}]
    try:
        return client.messages.create(model=model, max_tokens=200, messages=messages)
    except anthropic.NotFoundError:
        return client.messages.create(model="claude-opus-5-5", max_tokens=200, messages=messages)


response = safe_create("claude-3-opus-latest", "Hello")
print(response.model)
print(pick_model("classification"))
=== setup
import anthropic
=== tests
output | Falls back and routes | claude-opus-5-5\nclaude-haiku-5-5
expr | Tried the requested model first, then the default | [r["model"] for r in anthropic.offline.requests] == ["claude-3-opus-latest", "claude-opus-5-5"]
expr | Unknown task types use Opus 5.5 | pick_model("poetry") == "claude-opus-5-5" and pick_model("summary") == "claude-sonnet-5-5"
expr | Valid models are used as-is | safe_create("claude-haiku-5-5", "Hi").model == "claude-haiku-5-5"
