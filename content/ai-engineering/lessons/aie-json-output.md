---
title: Structured Outputs (JSON)
kind: theory_practice
xp: 10
---
=== theory
Apps need data, not prose. "Please reply in JSON" usually works, but "usually" isn't good enough for code that calls `json.loads`. **Structured outputs** guarantee it: give the API a JSON Schema and the reply's text block will be valid JSON matching that schema.

```python
schema = {
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "email": {"type": "string"},
    },
    "required": ["name", "email"],
    "additionalProperties": False,
}

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    output_config={"format": {"type": "json_schema", "schema": schema}},
    messages=[{"role": "user", "content": "Extract the contact: ..."}],
)
text = next(b.text for b in response.content if b.type == "text")
data = json.loads(text)        # a dict that matches the schema
```

Schema rules to remember:

- Every object needs `"additionalProperties": False` (the API rejects schemas without it).
- List the fields you always need in `"required"`.
- Use `"enum"` for fixed choices, like `["low", "medium", "high"]`.

The same `output_config` dict can also carry `"effort"` (`"low"` to `"max"`), which trades answer depth for speed and cost.
=== task
1. Fill in `CONTACT_SCHEMA`: an object with string properties `name`, `email` and `company`, all required, and `additionalProperties` set to `False`.
2. Write `extract_contact(text)` that sends `"Extract the contact details from this text:\n" + text` to `"claude-opus-5-5"` (`max_tokens=1024`) with `output_config` asking for that schema, then parses the text block with `json.loads` and returns the dict.
3. Print the contact as `NAME <EMAIL> (COMPANY)`.

Expected output:

```
Maria Lopez <maria@acme.io> (Acme Corp)
```
=== hint
`output_config={"format": {"type": "json_schema", "schema": CONTACT_SCHEMA}}`. Find the text block with a loop or `next(...)`, then `return json.loads(text)`.
=== starter
import json
import anthropic

client = anthropic.Anthropic()

CONTACT_SCHEMA = {}


def extract_contact(text):
    pass


contact = extract_contact("Hi, this is Maria Lopez from Acme Corp. Reach me at maria@acme.io.")
print(f"{contact['name']} <{contact['email']}> ({contact['company']})")
=== solution
import json
import anthropic

client = anthropic.Anthropic()

CONTACT_SCHEMA = {
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "email": {"type": "string"},
        "company": {"type": "string"},
    },
    "required": ["name", "email", "company"],
    "additionalProperties": False,
}


def extract_contact(text):
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=1024,
        output_config={"format": {"type": "json_schema", "schema": CONTACT_SCHEMA}},
        messages=[{"role": "user", "content": "Extract the contact details from this text:\n" + text}],
    )
    raw = next(b.text for b in response.content if b.type == "text")
    return json.loads(raw)


contact = extract_contact("Hi, this is Maria Lopez from Acme Corp. Reach me at maria@acme.io.")
print(f"{contact['name']} <{contact['email']}> ({contact['company']})")
=== setup
import anthropic
anthropic.offline.reply(json={"name": "Maria Lopez", "email": "maria@acme.io", "company": "Acme Corp"})
=== tests
output | Prints the extracted contact | Maria Lopez <maria@acme.io> (Acme Corp)
expr | Asks for a json_schema format | anthropic.offline.requests[0]["output_config"]["format"]["type"] == "json_schema"
expr | Schema requires all three fields and forbids extras | sorted(CONTACT_SCHEMA["required"]) == ["company", "email", "name"] and CONTACT_SCHEMA["additionalProperties"] is False
expr | Sends the schema with the request | anthropic.offline.requests[0]["output_config"]["format"]["schema"] == CONTACT_SCHEMA
expr | Returns a dict for any text | set(extract_contact("Email bo@x.io").keys()) == {"name", "email", "company"}
