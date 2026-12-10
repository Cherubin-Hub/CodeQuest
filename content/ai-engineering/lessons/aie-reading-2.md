---
title: Reading: The Forgetful Chatbot
kind: theory_practice
xp: 10
---
=== theory
Chat-state bugs are sneaky because the code runs without errors; the bot just behaves oddly. Two classic Python mistakes show up in LLM apps all the time:

- **A mutable class attribute.** `history = []` written in the class body (not in `__init__`) is **shared by every instance**. Two users' conversations end up in one list.
- **Not saving the reply.** If the assistant's answer isn't appended, the next request has two user messages in a row and the model never sees what it said.

When reviewing a chat class, ask: *where is the history created*, *who appends to it*, and *what exactly is sent each turn*?
=== task
Read `SupportBot` and fix **both** bugs:

1. Each bot must have its **own** history (create it in `__init__`).
2. `send` must append the assistant reply (as a string) after each request.

Expected output:

```
Nice to meet you, Ada!
Nice to meet you, Bo!
Your name is Ada.
Your name is Bo.
```
=== hint
Move `self.history = []` into `__init__` and add `self.history.append({"role": "assistant", "content": text})` before returning.
=== starter
import anthropic

client = anthropic.Anthropic()


class SupportBot:
    history = []

    def __init__(self, system):
        self.system = system

    def send(self, text):
        self.history.append({"role": "user", "content": text})
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=300,
            system=self.system,
            messages=self.history,
        )
        return "\n".join(b.text for b in response.content if b.type == "text")


ada = SupportBot("You are a support agent.")
bo = SupportBot("You are a support agent.")
print(ada.send("My name is Ada"))
print(bo.send("My name is Bo"))
print(ada.send("What is my name?"))
print(bo.send("What is my name?"))
=== solution
import anthropic

client = anthropic.Anthropic()


class SupportBot:
    def __init__(self, system):
        self.system = system
        self.history = []

    def send(self, text):
        self.history.append({"role": "user", "content": text})
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=300,
            system=self.system,
            messages=self.history,
        )
        text = "\n".join(b.text for b in response.content if b.type == "text")
        self.history.append({"role": "assistant", "content": text})
        return text


ada = SupportBot("You are a support agent.")
bo = SupportBot("You are a support agent.")
print(ada.send("My name is Ada"))
print(bo.send("My name is Bo"))
print(ada.send("What is my name?"))
print(bo.send("What is my name?"))
=== setup
import anthropic
=== tests
output | Each bot remembers its own user | Nice to meet you, Ada!\nNice to meet you, Bo!\nYour name is Ada.\nYour name is Bo.
expr | Histories are separate lists | ada.history is not bo.history and len(ada.history) == 4 and len(bo.history) == 4
expr | Every request alternates user and assistant | all([m["role"] for m in r["messages"]] == ["user", "assistant"] * (len(r["messages"]) // 2) + ["user"] for r in anthropic.offline.requests)
expr | Assistant replies are stored as text | ada.history[1] == {"role": "assistant", "content": "Nice to meet you, Ada!"}
