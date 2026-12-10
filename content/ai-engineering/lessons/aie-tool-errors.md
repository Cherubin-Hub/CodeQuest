---
title: When Tools Fail
kind: theory_practice
xp: 10
---
=== theory
Tools fail all the time: an order doesn't exist, a service is down, the model passes a bad argument, or it asks for a tool you never defined. If your code crashes, the whole conversation is lost.

Instead, **catch the error and report it to the model** with `is_error: True`:

```python
{"type": "tool_result", "tool_use_id": block.id, "content": "Error: Order A999 not found", "is_error": True}
```

The model then sees what went wrong and can recover: apologise, ask the user for a correct order number, or try another tool.

A good tool runner:

1. Looks up the tool by name; an unknown name is an error, not a crash.
2. Runs it inside `try` / `except Exception as e`.
3. Returns the output as a string plus an `is_error` flag.

Keep error messages short and useful. The model reads them, so "Order A999 not found" helps; a 40-line traceback doesn't.
=== task
1. Write `run_tool(name, tool_input)` that returns a tuple `(content, is_error)`:
   - unknown tool name → `("Unknown tool: NAME", True)`
   - the tool raises → `("Error: MESSAGE", True)` where `MESSAGE` is `str(e)`
   - success → `(str(result), False)`
2. In the loop, build each `tool_result` with `run_tool` and include its `is_error` flag.

The model is scripted to look up a missing order. Expected output:

```
Sorry, I couldn't complete that: Error: Order A999 not found
```
=== hint
`if name not in TOOLS: return (f"Unknown tool: {name}", True)`, then `try: result = TOOLS[name](**tool_input)` / `except Exception as e: return (f"Error: {e}", True)`.
=== starter
import anthropic

client = anthropic.Anthropic()

ORDERS = {"A100": "shipped", "A101": "processing"}


def get_order(order_id):
    if order_id not in ORDERS:
        raise ValueError(f"Order {order_id} not found")
    return f"{order_id}: {ORDERS[order_id]}"


TOOLS = {"get_order": get_order}
tools = [{
    "name": "get_order",
    "description": "Look up an order's status by its ID.",
    "input_schema": {"type": "object", "properties": {"order_id": {"type": "string"}}, "required": ["order_id"]},
}]


def run_tool(name, tool_input):
    return (str(TOOLS[name](**tool_input)), False)


def run_agent(question):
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
                content, is_error = run_tool(block.name, block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": content})
        messages.append({"role": "user", "content": results})


print(run_agent("Where is my order A999?"))
=== solution
import anthropic

client = anthropic.Anthropic()

ORDERS = {"A100": "shipped", "A101": "processing"}


def get_order(order_id):
    if order_id not in ORDERS:
        raise ValueError(f"Order {order_id} not found")
    return f"{order_id}: {ORDERS[order_id]}"


TOOLS = {"get_order": get_order}
tools = [{
    "name": "get_order",
    "description": "Look up an order's status by its ID.",
    "input_schema": {"type": "object", "properties": {"order_id": {"type": "string"}}, "required": ["order_id"]},
}]


def run_tool(name, tool_input):
    if name not in TOOLS:
        return (f"Unknown tool: {name}", True)
    try:
        result = TOOLS[name](**tool_input)
    except Exception as e:
        return (f"Error: {e}", True)
    return (str(result), False)


def run_agent(question):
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
                content, is_error = run_tool(block.name, block.input)
                results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": content,
                    "is_error": is_error,
                })
        messages.append({"role": "user", "content": results})


print(run_agent("Where is my order A999?"))
=== setup
import anthropic
anthropic.offline.tool_call("get_order", {"order_id": "A999"})
=== tests
output | The model hears about the failure | Sorry, I couldn't complete that: Error: Order A999 not found
expr | The tool result is flagged as an error | anthropic.offline.requests[1]["messages"][2]["content"][0].get("is_error") is True
expr | Unknown tools are reported, not raised | run_tool("refund_everything", {}) == ("Unknown tool: refund_everything", True)
expr | Successful calls return a string and False | run_tool("get_order", {"order_id": "A100"}) == ("A100: shipped", False)
expr | Exceptions become error results | run_tool("get_order", {"order_id": "Z1"}) == ("Error: Order Z1 not found", True)
