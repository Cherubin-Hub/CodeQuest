---
title: Final: Validated Invoice Extraction
kind: mastery
xp: 40
gems: 10
---
=== theory
Structured outputs guarantee valid JSON when the API enforces your schema, but real pipelines still need **validation** and **retries**:

- the JSON can be well-formed yet **wrong** (line items that don't add up to the total),
- an older code path, a different provider or a prompt-only "reply in JSON" can return text that doesn't parse at all.

A robust extractor:

1. requests a schema,
2. **parses** the reply (`json.JSONDecodeError` → invalid),
3. **checks business rules** (here: the items' amounts sum to the total, within one cent),
4. **retries** once on failure, and after that reports a clear error instead of passing bad data along.

```python
abs(sum(item["amount"] for item in data["items"]) - data["total"]) <= 0.01
```
=== task
1. `validate(data)` returns `None` if `data` is valid, or `"total mismatch"` if the item amounts don't sum to `total` (within `0.01`).
2. `extract(text, attempts=2)` tries up to `attempts` times: send `"Extract the invoice:\n" + text` to `"claude-haiku-5-5"` (`max_tokens=500`) with `INVOICE_SCHEMA` as structured output; on unparseable text the reason is `"invalid JSON"`, otherwise use `validate`. Return `(data, None)` on the first valid result, or `(None, last_reason)` when all attempts fail.
3. For each invoice print `ID: VENDOR TOTAL`, or `ID: failed (REASON)`.

The simulator is scripted: invoice 2 is wrong the first time, invoice 3 never returns JSON. Expected output:

```
INV-1: Acme 50.0
INV-2: Bolt 12.5
INV-3: failed (invalid JSON)
```
=== hint
Loop `for _ in range(attempts):`; inside, `try: data = json.loads(raw)` / `except json.JSONDecodeError: reason = "invalid JSON"; continue`. Then `reason = validate(data)`; `if reason is None: return (data, None)`.
=== starter
import json
import anthropic

client = anthropic.Anthropic()

INVOICE_SCHEMA = {
    "type": "object",
    "properties": {
        "vendor": {"type": "string"},
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"description": {"type": "string"}, "amount": {"type": "number"}},
                "required": ["description", "amount"],
                "additionalProperties": False,
            },
        },
        "total": {"type": "number"},
    },
    "required": ["vendor", "items", "total"],
    "additionalProperties": False,
}
INVOICES = [
    ("INV-1", "Acme Ltd. Mugs 30.00, Tees 20.00. Total 50.00"),
    ("INV-2", "Bolt Co. Cables 12.50. Total 12.50"),
    ("INV-3", "(blurry scan)"),
]


def validate(data):
    pass


def extract(text, attempts=2):
    pass


for invoice_id, text in INVOICES:
    data, error = extract(text)
=== solution
import json
import anthropic

client = anthropic.Anthropic()

INVOICE_SCHEMA = {
    "type": "object",
    "properties": {
        "vendor": {"type": "string"},
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"description": {"type": "string"}, "amount": {"type": "number"}},
                "required": ["description", "amount"],
                "additionalProperties": False,
            },
        },
        "total": {"type": "number"},
    },
    "required": ["vendor", "items", "total"],
    "additionalProperties": False,
}
INVOICES = [
    ("INV-1", "Acme Ltd. Mugs 30.00, Tees 20.00. Total 50.00"),
    ("INV-2", "Bolt Co. Cables 12.50. Total 12.50"),
    ("INV-3", "(blurry scan)"),
]


def validate(data):
    if abs(sum(item["amount"] for item in data["items"]) - data["total"]) > 0.01:
        return "total mismatch"
    return None


def extract(text, attempts=2):
    reason = None
    for _ in range(attempts):
        response = client.messages.create(
            model="claude-haiku-5-5",
            max_tokens=500,
            output_config={"format": {"type": "json_schema", "schema": INVOICE_SCHEMA}},
            messages=[{"role": "user", "content": "Extract the invoice:\n" + text}],
        )
        raw = "".join(b.text for b in response.content if b.type == "text")
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            reason = "invalid JSON"
            continue
        reason = validate(data)
        if reason is None:
            return (data, None)
    return (None, reason)


for invoice_id, text in INVOICES:
    data, error = extract(text)
    if error:
        print(f"{invoice_id}: failed ({error})")
    else:
        print(f"{invoice_id}: {data['vendor']} {data['total']}")
=== setup
import anthropic
anthropic.offline.reply(json={"vendor": "Acme", "items": [{"description": "Mugs", "amount": 30.0}, {"description": "Tees", "amount": 20.0}], "total": 50.0})
anthropic.offline.reply(json={"vendor": "Bolt", "items": [{"description": "Cables", "amount": 12.5}], "total": 99.0})
anthropic.offline.reply(json={"vendor": "Bolt", "items": [{"description": "Cables", "amount": 12.5}], "total": 12.5})
anthropic.offline.reply("Sorry, I can't read this scan.")
anthropic.offline.reply("Still unreadable.")
=== tests
output | Extracts, retries and reports failures | INV-1: Acme 50.0\nINV-2: Bolt 12.5\nINV-3: failed (invalid JSON)
expr | Retries once per failing invoice | len(anthropic.offline.requests) == 5
expr | Every request asks for the invoice schema | all(r["output_config"]["format"]["schema"] == INVOICE_SCHEMA for r in anthropic.offline.requests)
expr | validate allows rounding within a cent | validate({"items": [{"amount": 0.1}, {"amount": 0.2}], "total": 0.3}) is None and validate({"items": [{"amount": 1}], "total": 2}) == "total mismatch"
expr | Reports a mismatch after the last attempt | (anthropic.offline.reply(json={"vendor": "X", "items": [], "total": 5.0}), extract("x", attempts=1))[1] == (None, "total mismatch")
