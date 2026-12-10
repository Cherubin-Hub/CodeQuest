---
title: Retries with Exponential Backoff
kind: theory_practice
xp: 10
---
=== theory
Some errors are **temporary**: rate limits (429), overloaded or failing servers (5xx), dropped connections. The right response is to wait and try again. Others are **permanent**: a 400 bad request will fail the same way forever, so retrying just wastes time.

**Exponential backoff** doubles the wait after each failure, giving a busy service room to recover:

```
attempt 1 fails → wait base
attempt 2 fails → wait base * 2
attempt 3 fails → wait base * 4
...
```

```python
RETRYABLE = (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError)

for attempt in range(max_attempts):
    try:
        return fn()
    except RETRYABLE:
        if attempt == max_attempts - 1:
            raise                      # out of attempts: let the caller see the error
        delay = base_delay * 2 ** attempt
        time.sleep(delay)
```

The SDK does this for you (`max_retries`, default 2), so why learn it? Because you often need your own policy: more attempts for a nightly batch job, a fallback model, logging each retry, or retrying when the *content* is bad (like invalid JSON). Production code also adds random **jitter** to delays so many clients don't retry in lockstep.
=== task
Write `with_retries(fn, max_attempts=4, base_delay=0.01)`:

1. Call `fn()` and return its result.
2. On a `RateLimitError`, `InternalServerError` or `APIConnectionError`: if attempts remain, append the delay `base_delay * 2 ** attempt` to the global `delays` list, `time.sleep` it, and try again; on the last attempt, re-raise.
3. Any other error (like `BadRequestError`) is raised immediately, with no retry.

The client has `max_retries=0` so your function does all the retrying. The simulator fails twice with 429 before answering. Expected output:

```
Hello! How can I help you today?
[0.01, 0.02]
```
=== hint
Use `for attempt in range(max_attempts):` with `try: return fn()` and `except RETRYABLE:`. Only catch the retryable classes, so other errors pass straight through.
=== starter
import time
import anthropic

client = anthropic.Anthropic(max_retries=0)
RETRYABLE = (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError)
delays = []


def with_retries(fn, max_attempts=4, base_delay=0.01):
    return fn()


def ask():
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": "Hello"}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(with_retries(ask))
print(delays)
=== solution
import time
import anthropic

client = anthropic.Anthropic(max_retries=0)
RETRYABLE = (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError)
delays = []


def with_retries(fn, max_attempts=4, base_delay=0.01):
    for attempt in range(max_attempts):
        try:
            return fn()
        except RETRYABLE:
            if attempt == max_attempts - 1:
                raise
            delay = base_delay * 2 ** attempt
            delays.append(delay)
            time.sleep(delay)


def ask():
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": "Hello"}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(with_retries(ask))
print(delays)
=== setup
import anthropic
anthropic.offline.fail(anthropic.RateLimitError, times=2)


def _raised(fn):
    try:
        fn()
    except Exception as e:
        return type(e).__name__
    return None
=== tests
output | Succeeds after two backoffs | Hello! How can I help you today?\n[0.01, 0.02]
expr | Made three attempts | len(anthropic.offline.requests) == 3
expr | Gives up after max_attempts and re-raises | (anthropic.offline.fail(anthropic.InternalServerError, times=3), _raised(lambda: with_retries(ask, max_attempts=3, base_delay=0)))[1] == "InternalServerError" and len(anthropic.offline.requests) == 6
expr | Bad requests are not retried | (anthropic.offline.fail(anthropic.BadRequestError), _raised(lambda: with_retries(ask, base_delay=0)))[1] == "BadRequestError" and len(anthropic.offline.requests) == 7
