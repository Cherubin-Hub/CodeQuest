---
title: Reading: The Broken Tool Loop
kind: theory_practice
xp: 10
---
=== theory
Tool loops fail in very specific ways, and the API's error messages tell you which:

- `unexpected tool_use_id found in tool_result blocks` means the `tool_use_id` doesn't match the id of a `tool_use` block in the previous assistant message. A common slip is passing `block.name` instead of `block.id`.
- `tool_result ... content: Input should be a string or a list of content blocks` means you sent a raw dict or number. Convert results with `json.dumps()` or `str()` first.
- `tool_use ids were found without tool_result blocks immediately after` means you forgot to answer a call, or split results across several messages.

Read the loop line by line and check each dictionary you send against the shape the API expects.
=== task
The inventory agent below raises a `BadRequestError`. Fix **both** bugs in the tool result:

1. `tool_use_id` must be the tool call's `id`.
2. `content` must be a string: send the tool's dict result as JSON with `json.dumps`.

The model is scripted to look up SKU `KB-2`. Expected output:

```
Here is what I found: {"sku": "KB-2", "name": "Keyboard", "stock": 14}
```
=== hint
`{"type": "tool_result", "tool_use_id": block.id, "content": json.dumps(result)}`.
=== starter
import json
import anthropic

client = anthropic.Anthropic()

STOCK = {"KB-2": {"sku": "KB-2", "name": "Keyboard", "stock": 14}}


def get_stock(sku):
    return STOCK.get(sku, {"sku": sku, "error": "unknown"})


tools = [{
    "name": "get_stock",
    "description": "Get stock information for a product SKU.",
    "input_schema": {"type": "object", "properties": {"sku": {"type": "string"}}, "required": ["sku"]},
}]


def run(question):
    messages = [{"role": "user", "content": question}]
    while True:
        response = client.messages.create(
            model="claude-opus-5-5", max_tokens=1024, tools=tools, messages=messages
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "\n".join(b.text for b in response.content if b.type == "text")
        results = []
        for block in response.content:
            if block.type == "tool_use":
                result = get_stock(**block.input)
                results.append({"type": "tool_result", "tool_use_id": block.name, "content": result})
        messages.append({"role": "user", "content": results})


print(run("How many KB-2 keyboards are in stock?"))
=== solution
import json
import anthropic

client = anthropic.Anthropic()

STOCK = {"KB-2": {"sku": "KB-2", "name": "Keyboard", "stock": 14}}


def get_stock(sku):
    return STOCK.get(sku, {"sku": sku, "error": "unknown"})


tools = [{
    "name": "get_stock",
    "description": "Get stock information for a product SKU.",
    "input_schema": {"type": "object", "properties": {"sku": {"type": "string"}}, "required": ["sku"]},
}]


def run(question):
    messages = [{"role": "user", "content": question}]
    while True:
        response = client.messages.create(
            model="claude-opus-5-5", max_tokens=1024, tools=tools, messages=messages
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "\n".join(b.text for b in response.content if b.type == "text")
        results = []
        for block in response.content:
            if block.type == "tool_use":
                result = get_stock(**block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": json.dumps(result)})
        messages.append({"role": "user", "content": results})


print(run("How many KB-2 keyboards are in stock?"))
=== setup
import anthropic
anthropic.offline.tool_call("get_stock", {"sku": "KB-2"}, id="toolu_stock_1")
=== tests
output | The agent reports the stock | Here is what I found: {"sku": "KB-2", "name": "Keyboard", "stock": 14}
expr | The result answers the call's id | anthropic.offline.requests[1]["messages"][2]["content"][0]["tool_use_id"] == "toolu_stock_1"
expr | The result content is a JSON string | json.loads(anthropic.offline.requests[1]["messages"][2]["content"][0]["content"]) == STOCK["KB-2"]
