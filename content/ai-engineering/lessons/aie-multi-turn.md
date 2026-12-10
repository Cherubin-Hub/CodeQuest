---
title: Multi-Turn Chat State
kind: theory_practice
xp: 10
---
=== theory
Every chatbot has the same core loop. For each new user message:

1. **Append** the user's message to the history.
2. **Send** the whole history.
3. **Append** the assistant's reply to the history, so the next turn includes it.
4. Return the reply to show the user.

```python
def chat(history, user_text):
    history.append({"role": "user", "content": user_text})
    response = client.messages.create(model="claude-opus-5-5", max_tokens=500, messages=history)
    text = "\n".join(b.text for b in response.content if b.type == "text")
    history.append({"role": "assistant", "content": text})
    return text
```

Storing the reply as a plain string keeps the history easy to print, save and inspect. (Later, for tool use, you'll store the full `response.content` list instead, because tool calls must be sent back exactly.)

Because a list is mutable, `chat` updates the caller's `history` in place, so the conversation keeps growing across calls.
=== task
Complete `chat(history, user_text)` so it follows the four steps above (model `"claude-opus-5-5"`, `max_tokens=500`) and stores the assistant reply as a **string**. The starter only sends the newest message and never saves anything.

The program then has a three-turn conversation. Expected output:

```
Nice to meet you, Lee!
6 * 7 = 42
Your name is Lee.
```
=== hint
Append the user message first, pass `messages=history`, then append `{"role": "assistant", "content": text}` before returning.
=== starter
import anthropic

client = anthropic.Anthropic()


def chat(history, user_text):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": user_text}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


history = []
print(chat(history, "Hi, my name is Lee"))
print(chat(history, "What is 6 * 7?"))
print(chat(history, "What is my name?"))
=== solution
import anthropic

client = anthropic.Anthropic()


def chat(history, user_text):
    history.append({"role": "user", "content": user_text})
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=history,
    )
    text = "\n".join(b.text for b in response.content if b.type == "text")
    history.append({"role": "assistant", "content": text})
    return text


history = []
print(chat(history, "Hi, my name is Lee"))
print(chat(history, "What is 6 * 7?"))
print(chat(history, "What is my name?"))
=== setup
import anthropic
=== tests
output | The bot remembers across turns | Nice to meet you, Lee!\n6 * 7 = 42\nYour name is Lee.
expr | History holds six alternating messages | [m["role"] for m in history] == ["user", "assistant"] * 3
expr | Assistant replies are stored as strings | history[1] == {"role": "assistant", "content": "Nice to meet you, Lee!"}
expr | The third request sends five messages | len(anthropic.offline.requests[2]["messages"]) == 5
