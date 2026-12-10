---
title: Streaming Replies
kind: theory_practice
xp: 10
---
=== theory
A long reply can take many seconds. Instead of making the user stare at a spinner, **stream** it: the API sends text as it's generated and you print it piece by piece.

The SDK's streaming helper is a context manager:

```python
with client.messages.stream(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Tell me about tokens"}],
) as stream:
    for text in stream.text_stream:     # small chunks of text as they arrive
        print(text, end="", flush=True)
    print()
    final = stream.get_final_message()  # the complete Message, with usage and stop_reason
```

- `stream.text_stream` yields only the text pieces, so it's perfect for printing.
- `print(text, end="")` keeps the pieces on one line; print a newline at the end.
- After the loop, `stream.get_final_message()` returns the same `Message` object you'd get from `create`, including `usage` and `stop_reason`.

Streaming takes the same parameters as `create`. It's also the recommended way to make requests with large `max_tokens`, since long non-streaming requests can hit network timeouts.
=== task
1. Write `stream_reply(prompt)` that streams the reply from `"claude-opus-5-5"` (`max_tokens=1024`), printing every chunk from `stream.text_stream` with `end=""`, then a newline, and returns the final message.
2. The demo prints a summary line from the final message. Expected output:

```
Hello! How can I help you today?
[8 tokens, end_turn]
```
=== hint
Inside `with client.messages.stream(...) as stream:` loop over `stream.text_stream`, then `print()` and `return stream.get_final_message()`.
=== starter
import anthropic

client = anthropic.Anthropic()


def stream_reply(prompt):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    print(response.content[0].text)
    return response


final = stream_reply("Hello there!")
print(f"[{final.usage.output_tokens} tokens, {final.stop_reason}]")
=== solution
import anthropic

client = anthropic.Anthropic()


def stream_reply(prompt):
    with client.messages.stream(
        model="claude-opus-5-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    ) as stream:
        for text in stream.text_stream:
            print(text, end="")
        print()
        return stream.get_final_message()


final = stream_reply("Hello there!")
print(f"[{final.usage.output_tokens} tokens, {final.stop_reason}]")
=== setup
import anthropic
=== tests
output | Streams the text and prints the summary | Hello! How can I help you today?\n[8 tokens, end_turn]
expr | The request is a streaming request | anthropic.offline.requests[0].get("stream") is True
code | Reads stream.text_stream | /\.text_stream/
expr | Returns the final Message | stream_reply("Hi").content[0].text == "Hello! How can I help you today?"
