---
title: Reading: The Crashing FAQ Bot
kind: theory_practice
xp: 10
---
=== theory
Reading other people's LLM code is a core skill. Most bugs in these apps are not exotic; they're the same handful of mistakes again and again:

- reading `content[0].text` without checking the block type,
- a model ID that doesn't exist (`claude-opus-5.5` with a dot, or an old dated name),
- forgetting that the reply might be empty or cut off.

When you read a script like the one below, trace a request from top to bottom: **what is sent** (model, system, messages, extra options), and **how the reply is read**. Then compare each step with what the API actually returns.

Tip: an error like `AttributeError: 'ThinkingBlock' object has no attribute 'text'` tells you exactly which assumption broke.
=== task
A teammate's FAQ bot crashes. Read it, then fix **both** bugs:

1. The model ID is wrong (the API answers 404). Use `"claude-opus-5-5"`.
2. `reply_text` assumes the first block is text, but thinking is enabled, so the first block is a thinking block. Make it return all text blocks joined with `"\n"` (and `""` when there are none).

Don't change the questions or the `thinking` setting. Expected output:

```
Q: What is the capital of Spain?
A: The capital of Spain is Madrid.
Q: What is 15 + 27?
A: 15 + 27 = 42
```
=== hint
`"\n".join(b.text for b in response.content if b.type == "text")`.
=== starter
import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5.5"
FAQ = ["What is the capital of Spain?", "What is 15 + 27?"]


def reply_text(response):
    return response.content[0].text


def answer(question):
    response = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        thinking={"type": "adaptive"},
        system="You answer FAQ questions accurately.",
        messages=[{"role": "user", "content": question}],
    )
    return reply_text(response)


for q in FAQ:
    print(f"Q: {q}")
    print(f"A: {answer(q)}")
=== solution
import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"
FAQ = ["What is the capital of Spain?", "What is 15 + 27?"]


def reply_text(response):
    return "\n".join(b.text for b in response.content if b.type == "text")


def answer(question):
    response = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        thinking={"type": "adaptive"},
        system="You answer FAQ questions accurately.",
        messages=[{"role": "user", "content": question}],
    )
    return reply_text(response)


for q in FAQ:
    print(f"Q: {q}")
    print(f"A: {answer(q)}")
=== setup
import anthropic
from anthropic.types import Message as _M, ThinkingBlock as _K, TextBlock as _T
=== tests
output | The bot answers both questions | Q: What is the capital of Spain?\nA: The capital of Spain is Madrid.\nQ: What is 15 + 27?\nA: 15 + 27 = 42
expr | Uses a valid model ID | MODEL == "claude-opus-5-5"
expr | Keeps adaptive thinking on | all(r.get("thinking") == {"type": "adaptive"} for r in anthropic.offline.requests)
expr | reply_text skips thinking blocks | reply_text(_M(content=[_K(thinking="x", signature="s"), _T(text="Hi")])) == "Hi" and reply_text(_M(content=[])) == ""
