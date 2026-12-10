---
title: Prompt Caching
kind: theory_practice
xp: 10
---
=== theory
Many apps send the **same big prefix** on every request: a long system prompt, a policy document, a set of tool definitions. Processing those tokens again and again is slow and expensive.

**Prompt caching** lets the API remember a prefix. Mark the end of the reusable part with `cache_control`:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=500,
    system=[
        {"type": "text", "text": "You answer questions about the policy below."},
        {"type": "text", "text": POLICY, "cache_control": {"type": "ephemeral"}},
    ],
    messages=[{"role": "user", "content": question}],
)
```

Everything up to and including the marked block is the cached prefix (the API reads tools first, then system, then messages). Note that `system` becomes a **list of text blocks** here so one block can carry the marker.

`usage` tells you what happened:

- first request: `cache_creation_input_tokens` > 0 (the prefix was written to the cache),
- later requests with the identical prefix: `cache_read_input_tokens` > 0 (read from the cache, billed at a fraction of the normal input price).

Rules of thumb: put stable content first and changing content (the user's question) last; any change inside the prefix means a cache miss; prefixes below a minimum length (1,024 tokens in the simulator) aren't cached; and caches expire after a few minutes without use.
=== task
1. Write `ask(question)` that sends the question to `"claude-opus-5-5"` (`max_tokens=500`) with `system` as a list of two text blocks: the instruction `"You answer questions about the policy below."`, then `POLICY` marked with `cache_control` `{"type": "ephemeral"}`. Return the response.
2. Ask two different questions and, for each, print `wrote X, read Y` using `cache_creation_input_tokens` and `cache_read_input_tokens`.

The first call writes the cache; the second reads it. (Exact numbers are checked by the tests.)
=== hint
Only the `POLICY` block gets `"cache_control": {"type": "ephemeral"}`. Keep the question in `messages` so the system prefix stays identical between calls.
=== starter
import anthropic

client = anthropic.Anthropic()
POLICY = "\n".join(f"Rule {i}: Refunds for order type {i} are handled by team {i % 7}." for i in range(1, 120))


def ask(question):
    return client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        system="You answer questions about the policy below.\n" + POLICY,
        messages=[{"role": "user", "content": question}],
    )


for q in ["Who handles order type 3?", "Who handles order type 40?"]:
    usage = ask(q).usage
    print(f"wrote {usage.cache_creation_input_tokens}, read {usage.cache_read_input_tokens}")
=== solution
import anthropic

client = anthropic.Anthropic()
POLICY = "\n".join(f"Rule {i}: Refunds for order type {i} are handled by team {i % 7}." for i in range(1, 120))


def ask(question):
    return client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        system=[
            {"type": "text", "text": "You answer questions about the policy below."},
            {"type": "text", "text": POLICY, "cache_control": {"type": "ephemeral"}},
        ],
        messages=[{"role": "user", "content": question}],
    )


for q in ["Who handles order type 3?", "Who handles order type 40?"]:
    usage = ask(q).usage
    print(f"wrote {usage.cache_creation_input_tokens}, read {usage.cache_read_input_tokens}")
=== setup
import anthropic
=== tests
expr | The policy block carries cache_control | anthropic.offline.requests[0]["system"][1] == {"type": "text", "text": POLICY, "cache_control": {"type": "ephemeral"}}
expr | The instruction comes first as its own block | anthropic.offline.requests[0]["system"][0] == {"type": "text", "text": "You answer questions about the policy below."}
expr | The first call writes the cache | anthropic.offline.responses[0].usage.cache_creation_input_tokens > 1000 and anthropic.offline.responses[0].usage.cache_read_input_tokens == 0
expr | The second call reads it | anthropic.offline.responses[1].usage.cache_read_input_tokens == anthropic.offline.responses[0].usage.cache_creation_input_tokens
includes | Prints the cache usage | read 0
