---
title: max_tokens and Stop Reasons
kind: theory_practice
xp: 10
---
=== theory
`max_tokens` is a hard ceiling on the reply. If the model hits it mid-sentence, it simply stops, and your app must notice. That's what `response.stop_reason` is for:

| `stop_reason` | Meaning |
|---|---|
| `"end_turn"` | The model finished naturally |
| `"max_tokens"` | Cut off by your `max_tokens` limit; the text is incomplete |
| `"stop_sequence"` | It produced one of your `stop_sequences`; `response.stop_sequence` says which |
| `"tool_use"` | It wants to call a tool (next chapter) |
| `"pause_turn"` | A long server-side turn was paused; send the conversation back to continue |
| `"refusal"` | The model declined to answer |

**Stop sequences** are strings that end generation early. The matched text itself is *not* included in the reply:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=300,
    stop_sequences=["END"],
    messages=[...],
)
if response.stop_reason == "stop_sequence":
    print("stopped at", response.stop_sequence)
```

Never show a `"max_tokens"` reply as if it were complete: raise the limit, ask for something shorter, or tell the user the answer was cut off.
=== task
1. Write `complete(prompt, max_tokens, stop_sequences=None)` that sends the prompt to `"claude-opus-5-5"` and returns the response. Only pass `stop_sequences` when it isn't `None`.
2. Write `status(response)` that returns:
   - `"complete"` for `"end_turn"`,
   - `"truncated"` for `"max_tokens"`,
   - `"stopped at 'X'"` for `"stop_sequence"`, where `X` is `response.stop_sequence` (use `repr`, i.e. `!r`),
   - otherwise the `stop_reason` itself.
3. The demo prints the status of three requests. Expected output:

```
truncated
complete
stopped at 'harbour'
```
=== hint
Build the keyword arguments in a dict: `kwargs = {}`; `if stop_sequences is not None: kwargs["stop_sequences"] = stop_sequences`; then `client.messages.create(..., **kwargs)`. For the third case: `f"stopped at {response.stop_sequence!r}"`.
=== starter
import anthropic

client = anthropic.Anthropic()


def complete(prompt, max_tokens, stop_sequences=None):
    pass


def status(response):
    pass


print(status(complete("Write a story about a robot.", 30)))
print(status(complete("Hello!", 100)))
print(status(complete("Write a story about a lighthouse.", 300, ["harbour"])))
=== solution
import anthropic

client = anthropic.Anthropic()


def complete(prompt, max_tokens, stop_sequences=None):
    kwargs = {}
    if stop_sequences is not None:
        kwargs["stop_sequences"] = stop_sequences
    return client.messages.create(
        model="claude-opus-5-5",
        max_tokens=max_tokens,
        messages=[{"role": "user", "content": prompt}],
        **kwargs,
    )


def status(response):
    if response.stop_reason == "end_turn":
        return "complete"
    if response.stop_reason == "max_tokens":
        return "truncated"
    if response.stop_reason == "stop_sequence":
        return f"stopped at {response.stop_sequence!r}"
    return response.stop_reason


print(status(complete("Write a story about a robot.", 30)))
print(status(complete("Hello!", 100)))
print(status(complete("Write a story about a lighthouse.", 300, ["harbour"])))
=== setup
import anthropic
from anthropic.types import Message as _M
=== tests
output | Reports each stop reason | truncated\ncomplete\nstopped at 'harbour'
expr | Passes max_tokens through | [r["max_tokens"] for r in anthropic.offline.requests] == [30, 100, 300]
expr | Sends stop_sequences only when given | "stop_sequences" not in anthropic.offline.requests[0] and anthropic.offline.requests[2]["stop_sequences"] == ["harbour"]
expr | Formats any stop sequence | status(_M(stop_reason="stop_sequence", stop_sequence="END")) == "stopped at 'END'"
expr | Falls back to the raw reason | status(_M(stop_reason="refusal")) == "refusal" and status(_M(stop_reason="tool_use")) == "tool_use"
