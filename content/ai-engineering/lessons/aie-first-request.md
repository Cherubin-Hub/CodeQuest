---
title: Your First Claude Request
kind: theory_practice
xp: 10
---
=== theory
An **LLM application** is ordinary code that sends text to a large language model and does something useful with the reply. In this journey you'll build those apps in Python with the official **Anthropic Python SDK** (`import anthropic`) and the Claude API.

> **Lessons run against a built-in offline simulator.** When you press Run, `import anthropic` loads a small stand-in that has the same classes, methods, errors and response shapes as the real SDK, but it never touches the network and needs no API key. Its "model" is a simple rule-based responder, so replies are short and predictable, which makes them easy to test. Lessons sometimes script exact replies or failures through `anthropic.offline`, which is **not** part of the real SDK; your own code never needs it.

**Running it for real.** The code you write here works unchanged against the real API:

1. `pip install anthropic`
2. Sign in with `ant auth login` (opens a browser), **or** set the `ANTHROPIC_API_KEY` environment variable to a key from the Claude Console.
3. Run your script with `python app.py`. Real replies will be longer and smarter than the simulator's, and real requests cost money.

Every request goes through a **client** and the Messages API:

```python
import anthropic

client = anthropic.Anthropic()          # reads your credentials from the environment
message = client.messages.create(
    model="claude-opus-5-5",            # which model answers
    max_tokens=1024,                    # upper limit on the reply length (in tokens)
    messages=[{"role": "user", "content": "Hello, Claude!"}],
)
print(message.content[0].text)
```

`model`, `max_tokens` and `messages` are all **required**; leave one out and the SDK raises a `TypeError`. `messages` is a list of turns, each a dict with a `role` (`"user"` or `"assistant"`) and `content`.

The reply is a `Message` object. Its `content` is a **list of blocks**; for a plain question like this one, the first block is a text block whose `.text` holds the answer. (In the next chapter you'll learn to read responses more defensively.)
=== task
1. Create a client with `anthropic.Anthropic()`.
2. Send one request with model `"claude-opus-5-5"`, `max_tokens=1024` and a single user message with the content `"Hello, Claude!"`. Store the response in a variable named `message`.
3. Print the text of the first content block.

Expected output:

```
Hello! How can I help you today?
```
=== hint
`message = client.messages.create(model=..., max_tokens=..., messages=[{"role": "user", "content": "Hello, Claude!"}])`, then `print(message.content[0].text)`.
=== starter
import anthropic

client = anthropic.Anthropic()

# Send "Hello, Claude!" and print the reply
=== solution
import anthropic

client = anthropic.Anthropic()

message = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello, Claude!"}],
)
print(message.content[0].text)
=== setup
import anthropic
=== tests
output | Prints Claude's reply | Hello! How can I help you today?
expr | Sends exactly one request | len(anthropic.offline.requests) == 1
expr | Uses the claude-opus-5-5 model | anthropic.offline.requests[0]["model"] == "claude-opus-5-5"
expr | Sets max_tokens to 1024 | anthropic.offline.requests[0]["max_tokens"] == 1024
expr | Sends one user message saying "Hello, Claude!" | anthropic.offline.requests[0]["messages"] == [{"role": "user", "content": "Hello, Claude!"}]
expr | Keeps the response in message | message.type == "message" and message.role == "assistant"
