---
title: Reading: The Wrong Cost Report
kind: theory_practice
xp: 10
---
=== theory
Cost scripts are where small mistakes turn into big surprises on the invoice. Things to check when reading one:

- **Units.** Prices are per **million** tokens. Dividing by 1,000 makes every estimate 1,000 times too high (or, the other way round, too low).
- **Both directions.** Input and output tokens are billed at different prices; summing only one side underestimates the cost.
- **Request parameters that don't belong.** Older tutorials pass `temperature`, `top_p` or `top_k`. On the current API version these return a 400 `BadRequestError`; steer the model with clear instructions (and `output_config` effort) instead.
=== task
The nightly cost report crashes, and even when it ran, its numbers were wrong. Fix **all three** bugs:

1. Remove the `temperature` argument (the API rejects it).
2. Prices are per 1M tokens: divide by `1_000_000`, not `1_000`.
3. Count **both** input and output tokens in `request_cost`.

Expected output:

```
3 requests, 36 input + 18 output tokens
Total: $0.000418
```
=== hint
`request_cost` should be `(usage.input_tokens * in_price + usage.output_tokens * out_price) / 1_000_000`.
=== starter
import anthropic

client = anthropic.Anthropic()
PRICES = {"claude-opus-5-5": (4.00, 20.00), "claude-haiku-5-5": (0.10, 0.50)}
JOBS = [
    ("claude-opus-5-5", "Summarize: The meeting moved to Friday. Bring the slides."),
    ("claude-haiku-5-5", "What is 7 * 8?"),
    ("claude-opus-5-5", "What is the capital of Kenya?"),
]


def request_cost(model, usage):
    in_price, out_price = PRICES[model]
    return usage.output_tokens * out_price / 1_000


total_in = total_out = 0
total_cost = 0.0
for model, prompt in JOBS:
    response = client.messages.create(
        model=model,
        max_tokens=300,
        temperature=0,
        messages=[{"role": "user", "content": prompt}],
    )
    total_in += response.usage.input_tokens
    total_out += response.usage.output_tokens
    total_cost += request_cost(model, response.usage)

print(f"{len(JOBS)} requests, {total_in} input + {total_out} output tokens")
print(f"Total: ${total_cost:.6f}")
=== solution
import anthropic

client = anthropic.Anthropic()
PRICES = {"claude-opus-5-5": (4.00, 20.00), "claude-haiku-5-5": (0.10, 0.50)}
JOBS = [
    ("claude-opus-5-5", "Summarize: The meeting moved to Friday. Bring the slides."),
    ("claude-haiku-5-5", "What is 7 * 8?"),
    ("claude-opus-5-5", "What is the capital of Kenya?"),
]


def request_cost(model, usage):
    in_price, out_price = PRICES[model]
    return (usage.input_tokens * in_price + usage.output_tokens * out_price) / 1_000_000


total_in = total_out = 0
total_cost = 0.0
for model, prompt in JOBS:
    response = client.messages.create(
        model=model,
        max_tokens=300,
        messages=[{"role": "user", "content": prompt}],
    )
    total_in += response.usage.input_tokens
    total_out += response.usage.output_tokens
    total_cost += request_cost(model, response.usage)

print(f"{len(JOBS)} requests, {total_in} input + {total_out} output tokens")
print(f"Total: ${total_cost:.6f}")
=== setup
import anthropic
from anthropic.types import Usage as _U
=== tests
output | Prints the corrected report | 3 requests, 36 input + 18 output tokens\nTotal: $0.000418
expr | No sampling parameters are sent | all("temperature" not in r and "top_p" not in r and "top_k" not in r for r in anthropic.offline.requests)
expr | request_cost uses per-1M prices for both directions | abs(request_cost("claude-opus-5-5", _U(input_tokens=1000, output_tokens=1000)) - 0.024) < 1e-12
