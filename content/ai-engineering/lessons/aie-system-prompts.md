---
title: System Prompts
kind: theory_practice
xp: 10
---
=== theory
A **system prompt** sets the model's role, rules and tone for the whole conversation: "You are a support agent for Acme. Answer in two sentences. Never promise refunds."

In the Claude API the system prompt is a **top-level `system` parameter**, not a message:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    system="You are a friendly tutor. Keep answers short.",
    messages=[{"role": "user", "content": "What is a token?"}],
)
```

There is no `"system"` role inside `messages`; only `"user"` and `"assistant"` are allowed, and the API rejects anything else with a `BadRequestError`.

Tips for good system prompts:

- Say **who** the model is and **who** it is talking to.
- Give concrete rules ("reply in one sentence") rather than vague wishes ("be good").
- Keep user input out of the system prompt; it belongs in the user message.

> The offline simulator understands a few simple instructions so you can see the effect: it keeps only the first sentence for "short", "brief", "concise" or "one sentence", talks like a pirate for "pirate", and shouts for "uppercase". Real Claude follows far richer instructions.
=== task
1. Write `ask(question, persona)` that sends `question` as the user message with `persona` as the **system prompt** (model `"claude-opus-5-5"`, `max_tokens=500`) and returns the reply text (narrow by block type).
2. Print `ask("What is the capital of Italy?", PIRATE)`.

Expected output:

```
Arr! The capital of Italy is Rome.
```
=== hint
Pass `system=persona` next to `messages=[{"role": "user", "content": question}]`, then join the text blocks.
=== starter
import anthropic

client = anthropic.Anthropic()
PIRATE = "You are a cheerful pirate. Keep answers short."


def ask(question, persona):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": persona + "\n" + question}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(ask("What is the capital of Italy?", PIRATE))
=== solution
import anthropic

client = anthropic.Anthropic()
PIRATE = "You are a cheerful pirate. Keep answers short."


def ask(question, persona):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        system=persona,
        messages=[{"role": "user", "content": question}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(ask("What is the capital of Italy?", PIRATE))
=== setup
import anthropic
=== tests
output | The pirate persona answers | Arr! The capital of Italy is Rome.
expr | Uses the top-level system parameter | anthropic.offline.requests[0].get("system") == PIRATE
expr | The user message holds only the question | anthropic.offline.requests[0]["messages"] == [{"role": "user", "content": "What is the capital of Italy?"}]
expr | Works with another persona | ask("Hello", "Answer in uppercase.") == "HELLO! HOW CAN I HELP YOU TODAY?"
