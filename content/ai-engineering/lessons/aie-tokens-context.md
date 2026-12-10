---
title: Tokens and the Context Window
kind: theory_practice
xp: 10
---
=== theory
Models don't read characters or words; they read **tokens**, small chunks of text. In English a token is roughly 3–4 characters, so `"Hello, Claude!"` is about 4 tokens. Tokens matter for three reasons:

- **Cost.** You pay per input token (what you send) and per output token (what the model writes).
- **Speed.** More output tokens take longer to generate.
- **The context window.** Each model can only look at a limited number of tokens at once. The prompt you send **plus** the reply it writes must fit inside that window.

So before sending a big prompt, a careful app checks: *input tokens + max_tokens ≤ context window*.

You don't have to guess the count. The API can count for you without generating anything:

```python
count = client.messages.count_tokens(
    model="claude-opus-5-5",
    messages=[{"role": "user", "content": prompt}],
)
print(count.input_tokens)
```

It takes the same `model`, `messages` (and optional `system`, `tools`) as `messages.create`, but no `max_tokens`, and returns an object with `.input_tokens`.

> The offline simulator uses a documented approximation: `ceil(len(text) / 4)` tokens per piece of text plus 3 tokens per message. The real tokenizer gives different numbers, so never hard-code counts; always ask `count_tokens`.
=== task
1. Write `count_prompt_tokens(prompt)` that uses `client.messages.count_tokens` with model `"claude-opus-5-5"` and the prompt as a single user message, and returns the `input_tokens` number.
2. Write `fits(prompt, max_tokens, context_window)` that returns `True` when the prompt's input tokens plus `max_tokens` is **less than or equal to** `context_window`, otherwise `False`.
3. For the given `prompt`, print `Input tokens: N`, then print `fits(prompt, 1024, 2000)`.

Expected output:

```
Input tokens: 11
True
```
=== hint
`return client.messages.count_tokens(model="claude-opus-5-5", messages=[{"role": "user", "content": prompt}]).input_tokens`. Then `fits` is one comparison: `count_prompt_tokens(prompt) + max_tokens <= context_window`.
=== starter
import anthropic

client = anthropic.Anthropic()
prompt = "Explain tokens in one paragraph."


def count_prompt_tokens(prompt):
    pass


def fits(prompt, max_tokens, context_window):
    pass


# Print the token count and whether it fits
=== solution
import anthropic

client = anthropic.Anthropic()
prompt = "Explain tokens in one paragraph."


def count_prompt_tokens(prompt):
    count = client.messages.count_tokens(
        model="claude-opus-5-5",
        messages=[{"role": "user", "content": prompt}],
    )
    return count.input_tokens


def fits(prompt, max_tokens, context_window):
    return count_prompt_tokens(prompt) + max_tokens <= context_window


print(f"Input tokens: {count_prompt_tokens(prompt)}")
print(fits(prompt, 1024, 2000))
=== setup
import anthropic
=== tests
output | Prints the count and the check | Input tokens: 11\nTrue
expr | Counts with messages.count_tokens | count_prompt_tokens("abcd" * 10) == 13 and len(anthropic.offline.token_count_requests) >= 1
expr | Counts with the right model and a user message | anthropic.offline.token_count_requests[0]["model"] == "claude-opus-5-5" and anthropic.offline.token_count_requests[0]["messages"][0]["role"] == "user"
expr | Fits when there is room | fits("hi", 100, 200) is True
expr | Exactly at the limit still fits | fits("abcd", 96, 100) is True
expr | Too big does not fit | fits("x" * 400, 100, 150) is False
expr | Never generates a reply just to count | len(anthropic.offline.requests) == 0
