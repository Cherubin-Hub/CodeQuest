---
title: Reading Responses Safely
kind: theory_practice
xp: 10
---
=== theory
`message.content[0].text` works for a simple question, but it is a trap in real apps. `content` is a **list of blocks**, and the first block is not always text:

| `block.type` | What it is | Useful attributes |
|---|---|---|
| `"text"` | Words for the user | `.text` |
| `"tool_use"` | The model wants to call one of your tools | `.id`, `.name`, `.input` |
| `"thinking"` | The model's reasoning (when thinking is on) | `.thinking` |

With adaptive thinking turned on (`thinking={"type": "adaptive"}`), a reply often starts with a thinking block, so `content[0].text` raises `AttributeError`. And the list can even be **empty**, for example when `stop_reason` is `"refusal"`, so `content[0]` raises `IndexError`.

The safe pattern: **narrow by `block.type` before reading `.text`**, and collect every text block:

```python
parts = [block.text for block in message.content if block.type == "text"]
text = "\n".join(parts)
```

This never crashes, works with any mix of blocks, and gives `""` when there is no text.
=== task
1. Write `get_text(message)` that returns the text of **all** text blocks joined with `"\n"`, or `""` if there are none.
2. Send `"What is the capital of Japan?"` to `"claude-opus-5-5"` with `max_tokens=1024` and `thinking={"type": "adaptive"}`. Print `get_text(response)`.

Expected output:

```
The capital of Japan is Tokyo.
```
=== hint
`"\n".join(block.text for block in message.content if block.type == "text")` already returns `""` for an empty list.
=== starter
import anthropic

client = anthropic.Anthropic()


def get_text(message):
    return message.content[0].text


response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    thinking={"type": "adaptive"},
    messages=[{"role": "user", "content": "What is the capital of Japan?"}],
)
print(get_text(response))
=== solution
import anthropic

client = anthropic.Anthropic()


def get_text(message):
    return "\n".join(block.text for block in message.content if block.type == "text")


response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    thinking={"type": "adaptive"},
    messages=[{"role": "user", "content": "What is the capital of Japan?"}],
)
print(get_text(response))
=== setup
import anthropic
from anthropic.types import Message as _M, TextBlock as _T, ToolUseBlock as _U, ThinkingBlock as _K
=== tests
output | Prints only the answer text | The capital of Japan is Tokyo.
expr | Turns on adaptive thinking | anthropic.offline.requests[0].get("thinking") == {"type": "adaptive"}
expr | Skips non-text blocks and joins all text | get_text(_M(content=[_K(thinking="hmm", signature="s"), _T(text="A"), _U(id="toolu_1", name="t", input={}), _T(text="B")])) == "A\nB"
expr | Empty content gives an empty string | get_text(_M(content=[], stop_reason="refusal")) == ""
