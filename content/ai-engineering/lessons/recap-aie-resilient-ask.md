---
title: Recap: Fallback Models
kind: mastery
xp: 25
gems: 5
---
=== theory
Retries handle short hiccups. For longer outages, production apps add a **fallback chain**: if the preferred model keeps failing, try another one, and if everything fails, return a graceful message instead of crashing.

```
claude-opus-5-5  → fail, fail   (out of attempts)
claude-sonnet-5-5 → success     ✓ answer, and note which model answered
```

Decide per error type:

- **Retryable** (`RateLimitError`, `InternalServerError`, `APIConnectionError`): retry the same model a couple of times, then move on.
- **`NotFoundError`**: that model isn't available, so move to the next one immediately; retrying won't help.
- Anything else (like `BadRequestError`) is a bug in your request, so let it raise.

Returning **which model answered** matters for logging, cost tracking and quality monitoring.
=== task
Write `resilient_ask(prompt, models=MODELS, attempts_per_model=2)` that returns a tuple `(model, text)`:

1. Try each model in order, up to `attempts_per_model` times, sending the prompt with `max_tokens=200`.
2. On success, return `(model, reply_text)`.
3. On a retryable error, try again (no sleeping needed here); after the last attempt move to the next model.
4. On `NotFoundError`, move to the next model at once.
5. If every model fails, return `(None, "Service unavailable")`.

The simulator fails Opus twice with 500s. Expected output:

```
claude-sonnet-5-5: Hello from the backup!
```
=== hint
Nest two loops: `for model in models:` and `for attempt in range(attempts_per_model):`. Use `break` to leave the inner loop on `NotFoundError`, and `continue` (or just fall through) on retryable errors.
=== starter
import anthropic

client = anthropic.Anthropic(max_retries=0)
MODELS = ["claude-opus-5-5", "claude-sonnet-5-5"]
RETRYABLE = (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError)


def resilient_ask(prompt, models=MODELS, attempts_per_model=2):
    response = client.messages.create(
        model=models[0], max_tokens=200, messages=[{"role": "user", "content": prompt}]
    )
    return (models[0], "\n".join(b.text for b in response.content if b.type == "text"))


model, text = resilient_ask("Hello")
print(f"{model}: {text}")
=== solution
import anthropic

client = anthropic.Anthropic(max_retries=0)
MODELS = ["claude-opus-5-5", "claude-sonnet-5-5"]
RETRYABLE = (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError)


def resilient_ask(prompt, models=MODELS, attempts_per_model=2):
    for model in models:
        for attempt in range(attempts_per_model):
            try:
                response = client.messages.create(
                    model=model, max_tokens=200, messages=[{"role": "user", "content": prompt}]
                )
            except anthropic.NotFoundError:
                break
            except RETRYABLE:
                continue
            return (model, "\n".join(b.text for b in response.content if b.type == "text"))
    return (None, "Service unavailable")


model, text = resilient_ask("Hello")
print(f"{model}: {text}")
=== setup
import anthropic
anthropic.offline.fail(anthropic.InternalServerError, times=2)
anthropic.offline.reply("Hello from the backup!")
=== tests
output | Falls back to Sonnet | claude-sonnet-5-5: Hello from the backup!
expr | Tried Opus twice, then Sonnet | [r["model"] for r in anthropic.offline.requests] == ["claude-opus-5-5", "claude-opus-5-5", "claude-sonnet-5-5"]
expr | Unknown models are skipped immediately | resilient_ask("Hello", models=["claude-old-1", "claude-haiku-5-5"]) == ("claude-haiku-5-5", "Hello! How can I help you today?") and anthropic.offline.requests[-2]["model"] == "claude-old-1" and len(anthropic.offline.requests) == 5
expr | Total failure returns a graceful message | (anthropic.offline.fail(anthropic.RateLimitError, times=4), resilient_ask("Hello"))[1] == (None, "Service unavailable")
