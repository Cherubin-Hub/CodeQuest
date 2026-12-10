---
title: Defining a Tool
kind: theory_practice
xp: 10
---
=== theory
A model can only produce text. **Tools** let it ask *your code* to do things: look up an order, check the weather, query a database. You describe each tool; the model decides when to call it.

A tool definition is a dict with three keys:

```python
weather_tool = {
    "name": "get_weather",
    "description": "Get the current weather for a city. Use it whenever the user asks about weather.",
    "input_schema": {
        "type": "object",
        "properties": {
            "city": {"type": "string", "description": "City name, e.g. Paris"},
        },
        "required": ["city"],
    },
}
```

- `name`: letters, digits, `_` or `-`.
- `description`: the model reads this to decide **when** to use the tool, so be specific.
- `input_schema`: a JSON Schema object describing the arguments. (Add `"strict": True` to the tool to guarantee the arguments always match the schema.)

Pass a list of tools with `tools=[...]`. When the model wants one, the response has `stop_reason == "tool_use"` and contains a `tool_use` block:

```python
for block in response.content:
    if block.type == "tool_use":
        print(block.id, block.name, block.input)   # input is a dict, e.g. {"city": "Paris"}
```

The model does **not** run anything itself. It only asks; running the tool is your job (next lesson).
=== task
1. Fill in `weather_tool` with the name `"get_weather"`, a helpful description (at least a few words), and an `input_schema` with one **required** string property `city`.
2. Send `"What's the weather in Lisbon?"` to `"claude-opus-5-5"` (`max_tokens=1024`) with `tools=[weather_tool]`.
3. Print the `stop_reason`, then find the `tool_use` block and print `Tool: NAME, input: INPUT`.

Expected output:

```
tool_use
Tool: get_weather, input: {'city': 'Lisbon'}
```
=== hint
The reply also has a short text block before the tool call, so loop over `response.content` and check `block.type == "tool_use"`.
=== starter
import anthropic

client = anthropic.Anthropic()

weather_tool = {}

# Send the question with the tool, then print the stop reason and the tool call
=== solution
import anthropic

client = anthropic.Anthropic()

weather_tool = {
    "name": "get_weather",
    "description": "Get the current weather for a city. Use it whenever the user asks about weather.",
    "input_schema": {
        "type": "object",
        "properties": {
            "city": {"type": "string", "description": "City name, e.g. Paris"},
        },
        "required": ["city"],
    },
}

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=[weather_tool],
    messages=[{"role": "user", "content": "What's the weather in Lisbon?"}],
)
print(response.stop_reason)
for block in response.content:
    if block.type == "tool_use":
        print(f"Tool: {block.name}, input: {block.input}")
=== setup
import anthropic
=== tests
output | The model asks for the tool | tool_use\nTool: get_weather, input: {'city': 'Lisbon'}
expr | Tool is named get_weather with a real description | weather_tool["name"] == "get_weather" and len(weather_tool.get("description", "").split()) >= 3
expr | city is a required string | weather_tool["input_schema"]["properties"]["city"]["type"] == "string" and weather_tool["input_schema"]["required"] == ["city"]
expr | The request includes the tool | anthropic.offline.requests[0]["tools"] == [weather_tool]
