---
title: Final: Smart Model Router
kind: mastery
xp: 40
gems: 10
---
=== theory
Welcome to the final challenges! Each one mixes several skills from the journey.

First up: a **model router**. Sending every request to the biggest model is simple but wasteful; sending everything to the smallest model saves money but hurts quality on hard tasks. A router looks at each request and picks the model that fits:

- long or code-related requests → `claude-opus-5-5`
- simple, mechanical jobs (classify, translate) → `claude-haiku-5-5`
- everything else → `claude-sonnet-5-5`

Measure "long" with real token counts from `count_tokens` (counting is free and fast; use the cheap model's ID for it), not with character lengths.
=== task
1. Write `pick_model(question)`:
   - count the question's tokens with `client.messages.count_tokens` (model `"claude-haiku-5-5"`, the question as one user message),
   - return `"claude-opus-5-5"` if the count is greater than `40` **or** the lowercased question contains `"code"`,
   - else `"claude-haiku-5-5"` if it contains `"classify"` or `"translate"`,
   - else `"claude-sonnet-5-5"`.
2. Write `route(question)` that sends the question to the picked model (`max_tokens=500`) and returns `(model, reply_text)`.
3. Print `MODEL: REPLY` for each question in `QUESTIONS`.

Expected output:

```
claude-haiku-5-5: This is the offline simulator's reply to: "Classify this review: The battery died fast."
claude-sonnet-5-5: The capital of Egypt is Cairo.
claude-opus-5-5: This is the offline simulator's reply to: "Write code that reverses a list in Python."
```
=== hint
Compute `lowered = question.lower()` once. `route` calls `pick_model` first, then `client.messages.create(model=model, ...)`.
=== starter
import anthropic

client = anthropic.Anthropic()

QUESTIONS = [
    "Classify this review: The battery died fast.",
    "What is the capital of Egypt?",
    "Write code that reverses a list in Python.",
]


def pick_model(question):
    pass


def route(question):
    pass


for q in QUESTIONS:
    model, text = route(q)
    print(f"{model}: {text}")
=== solution
import anthropic

client = anthropic.Anthropic()

QUESTIONS = [
    "Classify this review: The battery died fast.",
    "What is the capital of Egypt?",
    "Write code that reverses a list in Python.",
]


def pick_model(question):
    tokens = client.messages.count_tokens(
        model="claude-haiku-5-5",
        messages=[{"role": "user", "content": question}],
    ).input_tokens
    lowered = question.lower()
    if tokens > 40 or "code" in lowered:
        return "claude-opus-5-5"
    if "classify" in lowered or "translate" in lowered:
        return "claude-haiku-5-5"
    return "claude-sonnet-5-5"


def route(question):
    model = pick_model(question)
    response = client.messages.create(
        model=model,
        max_tokens=500,
        messages=[{"role": "user", "content": question}],
    )
    return (model, "\n".join(b.text for b in response.content if b.type == "text"))


for q in QUESTIONS:
    model, text = route(q)
    print(f"{model}: {text}")
=== setup
import anthropic
=== tests
output | Routes each question | claude-haiku-5-5: This is the offline simulator's reply to: "Classify this review: The battery died fast."\nclaude-sonnet-5-5: The capital of Egypt is Cairo.\nclaude-opus-5-5: This is the offline simulator's reply to: "Write code that reverses a list in Python."
expr | Sends each request to its routed model | [r["model"] for r in anthropic.offline.requests] == ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"]
expr | Counts tokens with Haiku for every question | len(anthropic.offline.token_count_requests) == 3 and all(r["model"] == "claude-haiku-5-5" for r in anthropic.offline.token_count_requests)
expr | Long questions go to Opus | pick_model("Please tell me about " + "history " * 30) == "claude-opus-5-5"
expr | Translation goes to Haiku | pick_model("Translate 'hello' to Spanish") == "claude-haiku-5-5"
