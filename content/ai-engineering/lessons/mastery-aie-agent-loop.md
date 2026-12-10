---
title: Mastery: A Shopping Agent
kind: mastery
xp: 25
gems: 5
---
=== theory
An **agent** is just the tool loop with more tools and a few safety rails. The model plans its own steps: search for a product, then add it to the cart, then confirm.

Two rails every agent needs:

- **A step limit.** A confused model could call tools forever, and every call costs money. Stop after `max_steps` requests and return a clear message.
- **A log.** Record every tool call `(name, input)` so you can debug and audit what the agent did.

```python
for step in range(max_steps):
    response = client.messages.create(...)
    ...
return "Stopped: too many steps"
```

Using `for step in range(max_steps)` instead of `while True` makes the limit impossible to forget.
=== task
Build `run_agent(question, max_steps=5)` for a shop with two tools, `search_products(query)` and `add_to_cart(sku, quantity)`:

1. Loop at most `max_steps` times, calling `"claude-opus-5-5"` (`max_tokens=1024`, `tools=tools`).
2. Append the assistant content; if `stop_reason` isn't `"tool_use"`, return the reply text.
3. For each `tool_use` block, append `(block.name, block.input)` to the global `tool_log`, run it with `run_tool` (already written, it handles errors), and send all results back in one user message with `is_error` set.
4. If the loop runs out, return `"Stopped: too many steps"`.

The model is scripted to search, then add two mugs, then confirm. Expected output:

```
Added 2 mugs to your cart.
{'MUG-1': 2}
```
=== hint
Use `for _ in range(max_steps):` around the whole request/response cycle and put `return "Stopped: too many steps"` after the loop.
=== starter
import anthropic

client = anthropic.Anthropic()

PRODUCTS = {"MUG-1": "Blue ceramic mug", "TEE-7": "Grey T-shirt"}
cart = {}
tool_log = []


def search_products(query):
    hits = [f"{sku}: {name}" for sku, name in PRODUCTS.items() if query.lower() in name.lower()]
    return "; ".join(hits) or "No products found"


def add_to_cart(sku, quantity):
    if sku not in PRODUCTS:
        raise ValueError(f"Unknown SKU {sku}")
    cart[sku] = cart.get(sku, 0) + quantity
    return f"Cart now has {cart[sku]} x {sku}"


TOOLS = {"search_products": search_products, "add_to_cart": add_to_cart}
tools = [
    {"name": "search_products", "description": "Search the catalog by keyword.",
     "input_schema": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}},
    {"name": "add_to_cart", "description": "Add a quantity of a product (by SKU) to the cart.",
     "input_schema": {"type": "object", "properties": {"sku": {"type": "string"}, "quantity": {"type": "integer"}},
                      "required": ["sku", "quantity"]}},
]


def run_tool(name, tool_input):
    if name not in TOOLS:
        return (f"Unknown tool: {name}", True)
    try:
        return (str(TOOLS[name](**tool_input)), False)
    except Exception as e:
        return (f"Error: {e}", True)


def run_agent(question, max_steps=5):
    pass


print(run_agent("Please add two mugs to my cart"))
print(cart)
=== solution
import anthropic

client = anthropic.Anthropic()

PRODUCTS = {"MUG-1": "Blue ceramic mug", "TEE-7": "Grey T-shirt"}
cart = {}
tool_log = []


def search_products(query):
    hits = [f"{sku}: {name}" for sku, name in PRODUCTS.items() if query.lower() in name.lower()]
    return "; ".join(hits) or "No products found"


def add_to_cart(sku, quantity):
    if sku not in PRODUCTS:
        raise ValueError(f"Unknown SKU {sku}")
    cart[sku] = cart.get(sku, 0) + quantity
    return f"Cart now has {cart[sku]} x {sku}"


TOOLS = {"search_products": search_products, "add_to_cart": add_to_cart}
tools = [
    {"name": "search_products", "description": "Search the catalog by keyword.",
     "input_schema": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}},
    {"name": "add_to_cart", "description": "Add a quantity of a product (by SKU) to the cart.",
     "input_schema": {"type": "object", "properties": {"sku": {"type": "string"}, "quantity": {"type": "integer"}},
                      "required": ["sku", "quantity"]}},
]


def run_tool(name, tool_input):
    if name not in TOOLS:
        return (f"Unknown tool: {name}", True)
    try:
        return (str(TOOLS[name](**tool_input)), False)
    except Exception as e:
        return (f"Error: {e}", True)


def run_agent(question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(max_steps):
        response = client.messages.create(
            model="claude-opus-5-5", max_tokens=1024, tools=tools, messages=messages
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "\n".join(b.text for b in response.content if b.type == "text")
        results = []
        for block in response.content:
            if block.type == "tool_use":
                tool_log.append((block.name, block.input))
                content, is_error = run_tool(block.name, block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id,
                                "content": content, "is_error": is_error})
        messages.append({"role": "user", "content": results})
    return "Stopped: too many steps"


print(run_agent("Please add two mugs to my cart"))
print(cart)
=== setup
import anthropic
anthropic.offline.tool_call("search_products", {"query": "mug"})
anthropic.offline.tool_call("add_to_cart", {"sku": "MUG-1", "quantity": 2})
anthropic.offline.reply("Added 2 mugs to your cart.")
=== tests
output | The agent finishes the job | Added 2 mugs to your cart.\n{'MUG-1': 2}
expr | Logs every tool call in order | tool_log == [("search_products", {"query": "mug"}), ("add_to_cart", {"sku": "MUG-1", "quantity": 2})]
expr | Sends the search result back to the model | anthropic.offline.requests[1]["messages"][2]["content"][0]["content"] == "MUG-1: Blue ceramic mug"
expr | Stops after max_steps requests | (anthropic.offline.tool_call("search_products", {"query": "tee"}), anthropic.offline.tool_call("search_products", {"query": "tee"}), anthropic.offline.tool_call("search_products", {"query": "tee"}), run_agent("Loop forever", max_steps=2))[-1] == "Stopped: too many steps" and len(anthropic.offline.requests) == 5
