---
title: The API Is Stateless
kind: theory_practice
xp: 10
---
=== theory
Chat apps feel like the model remembers you. It doesn't. The Messages API is **stateless**: every request stands alone, and the model only sees what is inside *that* request. Nothing is stored between calls.

That means "memory" is your job. To continue a conversation you send the **whole history** every time:

```python
history = [{"role": "user", "content": "My name is Sam"}]
first = client.messages.create(model="claude-opus-5-5", max_tokens=200, messages=history)

history.append({"role": "assistant", "content": first.content})   # what Claude said
history.append({"role": "user", "content": "What is my name?"})    # the new question
second = client.messages.create(model="claude-opus-5-5", max_tokens=200, messages=history)
```

Rules for the `messages` list:

- The first message must have the `"user"` role.
- Turns alternate: user, assistant, user, assistant, ...
- You can put a response's `content` list straight back in as an assistant message.

Because you resend everything, long chats grow in tokens (and cost) with every turn. You'll learn to trim history later.
=== task
The starter sends two **independent** requests, so the second one has no idea what your name is. Fix it:

1. Keep a `history` list. Send the first message (`"My name is Sam"`) and print the reply text.
2. Append the assistant's reply and then the user message `"What is my name?"` to `history`.
3. Send the full `history` and print the reply text.

Expected output:

```
Nice to meet you, Sam!
Your name is Sam.
```
=== hint
After the first call: `history.append({"role": "assistant", "content": first.content})`, then append `{"role": "user", "content": "What is my name?"}` and call `create` again with `messages=history`.
=== starter
import anthropic

client = anthropic.Anthropic()

first = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=200,
    messages=[{"role": "user", "content": "My name is Sam"}],
)
print(first.content[0].text)

second = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=200,
    messages=[{"role": "user", "content": "What is my name?"}],
)
print(second.content[0].text)
=== solution
import anthropic

client = anthropic.Anthropic()

history = [{"role": "user", "content": "My name is Sam"}]
first = client.messages.create(model="claude-opus-5-5", max_tokens=200, messages=history)
print(first.content[0].text)

history.append({"role": "assistant", "content": first.content})
history.append({"role": "user", "content": "What is my name?"})
second = client.messages.create(model="claude-opus-5-5", max_tokens=200, messages=history)
print(second.content[0].text)
=== setup
import anthropic
=== tests
output | Claude remembers the name | Nice to meet you, Sam!\nYour name is Sam.
expr | Makes two requests | len(anthropic.offline.requests) == 2
expr | The second request carries the full history | len(anthropic.offline.requests[1]["messages"]) == 3
expr | History alternates user, assistant, user | [m["role"] for m in anthropic.offline.requests[1]["messages"]] == ["user", "assistant", "user"]
