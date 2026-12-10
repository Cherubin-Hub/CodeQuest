---
title: Usage and Cost Estimates
kind: theory_practice
xp: 10
---
=== theory
Every response tells you exactly how many tokens it used:

```python
response.usage.input_tokens    # tokens you sent (system + messages + tools)
response.usage.output_tokens   # tokens the model wrote
```

Prices are quoted **per million tokens (1M)**, with output tokens costing more than input tokens. Current prices (input / output per 1M tokens):

| Model | Input | Output |
|---|---|---|
| `claude-opus-5-5` | $4.00 | $20.00 |
| `claude-sonnet-5-5` | $2.00 | $10.00 |
| `claude-haiku-5-5` | $0.10 | $0.50 |
| `claude-fable-5-2` | $8.00 | $40.00 |

So the cost of one request is:

```
cost = input_tokens * input_price / 1_000_000 + output_tokens * output_price / 1_000_000
```

Track this from day one. A prototype that costs a fraction of a cent per call can still cost real money at thousands of users. (Cached prompt tokens are billed differently; you'll meet `cache_read_input_tokens` later.)
=== task
1. Write `estimate_cost(model, usage)` that returns the dollar cost of a request using the `PRICES` table (input, output per 1M tokens) and the `usage` object's `input_tokens` and `output_tokens`.
2. Send `"Write a short story about a robot."` to `"claude-sonnet-5-5"` with `max_tokens=500`.
3. Print `Tokens: X in / Y out` and then `Cost: $Z` with 6 decimals.

Expected output:

```
Tokens: 12 in / 500 out
Cost: $0.005024
```
=== hint
`input_price, output_price = PRICES[model]`, then `usage.input_tokens * input_price / 1_000_000 + usage.output_tokens * output_price / 1_000_000`. Format with `f"{cost:.6f}"`.
=== starter
import anthropic

client = anthropic.Anthropic()

# (input, output) dollars per 1M tokens
PRICES = {
    "claude-opus-5-5": (4.00, 20.00),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-haiku-5-5": (0.10, 0.50),
    "claude-fable-5-2": (8.00, 40.00),
}


def estimate_cost(model, usage):
    pass


# Send the request, then print the tokens and the cost
=== solution
import anthropic

client = anthropic.Anthropic()

# (input, output) dollars per 1M tokens
PRICES = {
    "claude-opus-5-5": (4.00, 20.00),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-haiku-5-5": (0.10, 0.50),
    "claude-fable-5-2": (8.00, 40.00),
}


def estimate_cost(model, usage):
    input_price, output_price = PRICES[model]
    return usage.input_tokens * input_price / 1_000_000 + usage.output_tokens * output_price / 1_000_000


response = client.messages.create(
    model="claude-sonnet-5-5",
    max_tokens=500,
    messages=[{"role": "user", "content": "Write a short story about a robot."}],
)
print(f"Tokens: {response.usage.input_tokens} in / {response.usage.output_tokens} out")
print(f"Cost: ${estimate_cost('claude-sonnet-5-5', response.usage):.6f}")
=== setup
import anthropic
from anthropic.types import Usage as _U
=== tests
output | Prints tokens and cost | Tokens: 12 in / 500 out\nCost: $0.005024
expr | One million of each on Opus costs $24 | abs(estimate_cost("claude-opus-5-5", _U(input_tokens=1_000_000, output_tokens=1_000_000)) - 24.0) < 1e-9
expr | Small Haiku request | abs(estimate_cost("claude-haiku-5-5", _U(input_tokens=2000, output_tokens=400)) - 0.0004) < 1e-12
expr | Output tokens use the output price | abs(estimate_cost("claude-fable-5-2", _U(input_tokens=0, output_tokens=1000)) - 0.04) < 1e-12
expr | Sends the request to Sonnet 5.5 | anthropic.offline.requests[0]["model"] == "claude-sonnet-5-5" and anthropic.offline.requests[0]["max_tokens"] == 500
