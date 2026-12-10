---
title: Recap: Ticket Triage
kind: mastery
xp: 25
gems: 5
---
=== theory
Classification is one of the most useful LLM jobs: route support tickets, tag feedback, flag urgent emails. Combine what you've learned:

- a **template** that wraps each ticket in `<ticket>` tags,
- **structured outputs** with `enum` fields, so the answer is always one of your categories,
- a fast, cheap model (`claude-haiku-5-5`), since classification is simple and high-volume,
- plain Python to collect and summarise the results.

With an enum schema you never have to parse "I think this is probably a billing issue". You get `{"category": "billing", "priority": "high"}` every time.
=== task
1. Fill in `TRIAGE_SCHEMA`: required `category` (enum `"billing"`, `"technical"`, `"account"`, `"other"`) and `priority` (enum `"low"`, `"medium"`, `"high"`), no additional properties.
2. Write `classify(text)` that sends `PROMPT` filled with the ticket wrapped in `<ticket>` tags to `"claude-haiku-5-5"` (`max_tokens=200`) with that schema, and returns the parsed dict.
3. Write `triage(tickets)` that returns a list of dicts `{"id": ..., "category": ..., "priority": ...}` in ticket order.
4. Print one line per result as `ID: CATEGORY/PRIORITY`, then `High priority: N`.

Expected output:

```
T1: billing/high
T2: account/medium
T3: technical/high
High priority: 2
```
=== hint
`PROMPT.format(ticket="<ticket>\n" + text + "\n</ticket>")`. In `triage`, merge: `{"id": t["id"], **classify(t["text"])}`.
=== starter
import json
import anthropic

client = anthropic.Anthropic()

PROMPT = "Classify this support ticket by category and priority.\n{ticket}"
TICKETS = [
    {"id": "T1", "text": "I was charged twice this month, a double charge on my card!"},
    {"id": "T2", "text": "How do I change my password?"},
    {"id": "T3", "text": "The app crashes every time I open settings."},
]

TRIAGE_SCHEMA = {}


def classify(text):
    pass


def triage(tickets):
    pass


results = triage(TICKETS)
=== solution
import json
import anthropic

client = anthropic.Anthropic()

PROMPT = "Classify this support ticket by category and priority.\n{ticket}"
TICKETS = [
    {"id": "T1", "text": "I was charged twice this month, a double charge on my card!"},
    {"id": "T2", "text": "How do I change my password?"},
    {"id": "T3", "text": "The app crashes every time I open settings."},
]

TRIAGE_SCHEMA = {
    "type": "object",
    "properties": {
        "category": {"type": "string", "enum": ["billing", "technical", "account", "other"]},
        "priority": {"type": "string", "enum": ["low", "medium", "high"]},
    },
    "required": ["category", "priority"],
    "additionalProperties": False,
}


def classify(text):
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=200,
        output_config={"format": {"type": "json_schema", "schema": TRIAGE_SCHEMA}},
        messages=[{"role": "user", "content": PROMPT.format(ticket="<ticket>\n" + text + "\n</ticket>")}],
    )
    raw = next(b.text for b in response.content if b.type == "text")
    return json.loads(raw)


def triage(tickets):
    return [{"id": t["id"], **classify(t["text"])} for t in tickets]


results = triage(TICKETS)
for r in results:
    print(f"{r['id']}: {r['category']}/{r['priority']}")
print(f"High priority: {sum(1 for r in results if r['priority'] == 'high')}")
=== setup
import anthropic
anthropic.offline.on("double charge", json={"category": "billing", "priority": "high"})
anthropic.offline.on("password", json={"category": "account", "priority": "medium"})
anthropic.offline.on("crash", json={"category": "technical", "priority": "high"})
=== tests
output | Prints each ticket and the high count | T1: billing/high\nT2: account/medium\nT3: technical/high\nHigh priority: 2
expr | Schema uses enums and forbids extras | TRIAGE_SCHEMA["properties"]["priority"]["enum"] == ["low", "medium", "high"] and set(TRIAGE_SCHEMA["properties"]["category"]["enum"]) == {"billing", "technical", "account", "other"} and TRIAGE_SCHEMA["additionalProperties"] is False
expr | Uses Haiku 5.5 with structured output | all(r["model"] == "claude-haiku-5-5" and r["output_config"]["format"]["schema"] == TRIAGE_SCHEMA for r in anthropic.offline.requests)
expr | Each ticket is wrapped in ticket tags | anthropic.offline.requests[1]["messages"][0]["content"] == "Classify this support ticket by category and priority.\n<ticket>\nHow do I change my password?\n</ticket>"
expr | triage keeps ids and order | [r["id"] for r in results] == ["T1", "T2", "T3"] and results[0] == {"id": "T1", "category": "billing", "priority": "high"}
