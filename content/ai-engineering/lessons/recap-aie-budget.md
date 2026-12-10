---
title: Recap: A Spending Guard
kind: mastery
xp: 25
gems: 5
---
=== theory
Let's combine tokens, prices, `max_tokens` and model choice into a guard that stops an app from overspending.

Before a request you don't know the output length, but you know the **worst case**: the model can't write more than `max_tokens`. So:

```
worst_case = cost(model, input_tokens, max_tokens)
```

where `input_tokens` comes from `client.messages.count_tokens`. If `spent + worst_case` would go over the limit, don't send the request at all. After a request, add the **actual** cost from `response.usage`, which is usually much less than the worst case.

This is a conservative, simple policy, and it's exactly how many production apps enforce per-user or per-day budgets.
=== task
1. `cost(model, input_tokens, output_tokens)` returns the dollar cost using `PRICES` (per 1M tokens).
2. `Budget(limit)` starts with `spent = 0.0`.
3. `Budget.ask(prompt, model="claude-haiku-5-5", max_tokens=200)`:
   - counts the prompt's input tokens with `client.messages.count_tokens` (same model, the prompt as one user message),
   - if `spent + cost(model, input_tokens, max_tokens)` is greater than `limit`, returns `None` **without** calling `messages.create`,
   - otherwise sends the request, adds the actual cost from `response.usage` to `spent`, and returns the reply text.

Expected output:

```
Hello! How can I help you today?
None
2 + 2 = 4
Spent: $0.000182
```
=== hint
Use `self.limit` and `self.spent`. The worst case uses `max_tokens` as the output token count; the actual cost uses `response.usage.output_tokens`.
=== starter
import anthropic

client = anthropic.Anthropic()

PRICES = {
    "claude-opus-5-5": (4.00, 20.00),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-haiku-5-5": (0.10, 0.50),
}


def cost(model, input_tokens, output_tokens):
    pass


class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.spent = 0.0

    def ask(self, prompt, model="claude-haiku-5-5", max_tokens=200):
        response = client.messages.create(
            model=model,
            max_tokens=max_tokens,
            messages=[{"role": "user", "content": prompt}],
        )
        return "\n".join(b.text for b in response.content if b.type == "text")


budget = Budget(0.004)
print(budget.ask("Hello", model="claude-opus-5-5", max_tokens=100))
print(budget.ask("Write a story", model="claude-opus-5-5", max_tokens=200))
print(budget.ask("What is 2 + 2?"))
print(f"Spent: ${budget.spent:.6f}")
=== solution
import anthropic

client = anthropic.Anthropic()

PRICES = {
    "claude-opus-5-5": (4.00, 20.00),
    "claude-sonnet-5-5": (2.00, 10.00),
    "claude-haiku-5-5": (0.10, 0.50),
}


def cost(model, input_tokens, output_tokens):
    input_price, output_price = PRICES[model]
    return (input_tokens * input_price + output_tokens * output_price) / 1_000_000


class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.spent = 0.0

    def ask(self, prompt, model="claude-haiku-5-5", max_tokens=200):
        messages = [{"role": "user", "content": prompt}]
        input_tokens = client.messages.count_tokens(model=model, messages=messages).input_tokens
        if self.spent + cost(model, input_tokens, max_tokens) > self.limit:
            return None
        response = client.messages.create(model=model, max_tokens=max_tokens, messages=messages)
        self.spent += cost(model, response.usage.input_tokens, response.usage.output_tokens)
        return "\n".join(b.text for b in response.content if b.type == "text")


budget = Budget(0.004)
print(budget.ask("Hello", model="claude-opus-5-5", max_tokens=100))
print(budget.ask("Write a story", model="claude-opus-5-5", max_tokens=200))
print(budget.ask("What is 2 + 2?"))
print(f"Spent: ${budget.spent:.6f}")
=== setup
import anthropic
=== tests
output | Blocks the expensive request | Hello! How can I help you today?\nNone\n2 + 2 = 4\nSpent: $0.000182
expr | The blocked request was never sent | len(anthropic.offline.requests) == 2
expr | Counts tokens before every ask | len(anthropic.offline.token_count_requests) == 3
expr | Cost formula uses per-1M prices | abs(cost("claude-opus-5-5", 1000, 1000) - 0.024) < 1e-12
expr | A fresh budget with room sends the request | Budget(1.0).ask("Hello") == "Hello! How can I help you today?"
expr | A zero budget never sends | Budget(0).ask("Hello") is None
