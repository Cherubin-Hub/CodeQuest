---
title: Handling API Errors
kind: theory_practice
xp: 10
---
=== theory
Network calls fail. The SDK turns every failure into an exception from one family tree:

```
anthropic.APIError
├── anthropic.APIConnectionError        (network down, DNS, ...)
│   └── anthropic.APITimeoutError       (no answer in time)
└── anthropic.APIStatusError            (the API answered with an error; has .status_code)
    ├── BadRequestError        400  invalid request: fix your code
    ├── AuthenticationError    401  missing or wrong API key
    ├── PermissionDeniedError  403
    ├── NotFoundError          404  e.g. unknown model
    ├── RateLimitError         429  too many requests: slow down
    └── InternalServerError    5xx  temporary problem on the server
```

Catch **specific errors first**, then broader ones. Python checks `except` clauses top to bottom, so `except anthropic.APIStatusError` placed first would swallow `RateLimitError` too.

```python
try:
    response = client.messages.create(...)
except anthropic.RateLimitError:
    ...                                   # back off and retry later
except anthropic.APIStatusError as e:
    print("API error", e.status_code)     # any other HTTP error
except anthropic.APIConnectionError:
    ...                                   # network problem
```

By default the client already **retries** connection errors, 429s and 5xx errors twice with backoff (`max_retries=2`). Pass `anthropic.Anthropic(max_retries=0)` to turn that off, as this lesson does so you can see each error directly.
=== task
Write `safe_ask(prompt)` that sends the prompt to `"claude-opus-5-5"` (`max_tokens=200`) and returns:

- the reply text on success,
- `"Busy, please try again soon."` for a `RateLimitError`,
- `"API error CODE"` for any other `APIStatusError` (use `e.status_code`),
- `"Network problem."` for an `APIConnectionError` (timeouts included).

The client is created with `max_retries=0`, and the simulator is scripted to fail with a 429, a 500 and a connection error before succeeding. Expected output:

```
Busy, please try again soon.
API error 500
Network problem.
Hello! How can I help you today?
```
=== hint
Order the `except` clauses: `RateLimitError`, then `APIStatusError as e`, then `APIConnectionError`.
=== starter
import anthropic

client = anthropic.Anthropic(max_retries=0)


def safe_ask(prompt):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": prompt}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


for _ in range(4):
    print(safe_ask("Hello"))
=== solution
import anthropic

client = anthropic.Anthropic(max_retries=0)


def safe_ask(prompt):
    try:
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=200,
            messages=[{"role": "user", "content": prompt}],
        )
    except anthropic.RateLimitError:
        return "Busy, please try again soon."
    except anthropic.APIStatusError as e:
        return f"API error {e.status_code}"
    except anthropic.APIConnectionError:
        return "Network problem."
    return "\n".join(b.text for b in response.content if b.type == "text")


for _ in range(4):
    print(safe_ask("Hello"))
=== setup
import anthropic
anthropic.offline.fail(anthropic.RateLimitError)
anthropic.offline.fail(anthropic.InternalServerError)
anthropic.offline.fail(anthropic.APIConnectionError)
=== tests
output | Handles each failure | Busy, please try again soon.\nAPI error 500\nNetwork problem.\nHello! How can I help you today?
expr | Bad requests report their status code | safe_ask("") == "API error 400"
expr | Timeouts count as network problems | (anthropic.offline.fail(anthropic.APITimeoutError), safe_ask("Hi"))[1] == "Network problem."
expr | Not-found errors report 404 | (anthropic.offline.fail(anthropic.NotFoundError), safe_ask("Hi"))[1] == "API error 404"
