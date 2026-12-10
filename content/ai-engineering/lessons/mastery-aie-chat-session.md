---
title: Mastery: A Chat Session Class
kind: mastery
xp: 25
gems: 5
---
=== theory
Time to package everything from this chapter into a reusable class. A real chat session needs:

- a **system prompt** sent on every request,
- a **history** that grows turn by turn,
- a **limit** on how much history is kept, because resending everything forever gets slow and expensive,
- a running **token total** read from `response.usage` (`input_tokens` + `output_tokens`), so you can see what the session costs.

Trimming must keep the history valid: it has to start with a user message, so drop whole turns (a user message **and** its reply) from the front, never a single message.

```python
while len(self.history) > self.max_turns * 2:
    self.history = self.history[2:]   # drop the oldest user + assistant pair
```

Notice the trade-off this creates: once a turn is trimmed, the model has truly forgotten it.
=== task
Build `ChatSession`:

1. `__init__(self, system, max_turns=3)` stores `system`, `max_turns`, an empty `history` list and `total_tokens = 0`.
2. `send(self, text)`:
   - appends the user message and calls the API (model `"claude-opus-5-5"`, `max_tokens=500`, `system=self.system`, the full history),
   - adds `usage.input_tokens + usage.output_tokens` to `total_tokens`,
   - appends the reply as a string and returns it,
   - then, while the history has more than `max_turns * 2` messages, drops the oldest two.

The demo session keeps only 2 turns, so it forgets the name. Expected output:

```
Nice to meet you, Kai!
2 + 3 = 5
Your name is Kai.
I don't know your name yet.
```
=== hint
Do the trimming **after** appending the assistant reply. `self.history = self.history[2:]` removes one full turn.
=== starter
import anthropic

client = anthropic.Anthropic()


class ChatSession:
    def __init__(self, system, max_turns=3):
        pass

    def send(self, text):
        pass


session = ChatSession("You are concise.", max_turns=2)
print(session.send("My name is Kai"))
print(session.send("What is 2 + 3?"))
print(session.send("What is my name?"))
print(session.send("What is my name?"))
=== solution
import anthropic

client = anthropic.Anthropic()


class ChatSession:
    def __init__(self, system, max_turns=3):
        self.system = system
        self.max_turns = max_turns
        self.history = []
        self.total_tokens = 0

    def send(self, text):
        self.history.append({"role": "user", "content": text})
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=500,
            system=self.system,
            messages=self.history,
        )
        self.total_tokens += response.usage.input_tokens + response.usage.output_tokens
        reply = "\n".join(b.text for b in response.content if b.type == "text")
        self.history.append({"role": "assistant", "content": reply})
        while len(self.history) > self.max_turns * 2:
            self.history = self.history[2:]
        return reply


session = ChatSession("You are concise.", max_turns=2)
print(session.send("My name is Kai"))
print(session.send("What is 2 + 3?"))
print(session.send("What is my name?"))
print(session.send("What is my name?"))
=== setup
import anthropic
=== tests
output | Remembers, then forgets after trimming | Nice to meet you, Kai!\n2 + 3 = 5\nYour name is Kai.\nI don't know your name yet.
expr | Keeps at most max_turns * 2 messages | len(session.history) == 4 and session.history[0]["role"] == "user"
expr | Sends the system prompt every time | all(r.get("system") == "You are concise." for r in anthropic.offline.requests)
expr | Trimmed history is what gets sent | [len(r["messages"]) for r in anthropic.offline.requests] == [1, 3, 5, 5]
expr | Totals input and output tokens | session.total_tokens == sum(r.usage.input_tokens + r.usage.output_tokens for r in anthropic.offline.responses)
expr | Separate sessions keep separate histories | ChatSession("x").history == [] and ChatSession("x", 5).max_turns == 5
