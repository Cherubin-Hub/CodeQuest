---
title: The Tool Loop
kind: theory_practice
xp: 10
---
=== theory
Calling a tool takes a round trip:

1. Send the question with `tools=[...]`.
2. If `stop_reason == "tool_use"`, **append the assistant's full `response.content`** to the history (tool calls must be sent back exactly).
3. Run each requested tool yourself.
4. Send the results back in a **user** message made of `tool_result` blocks, each pointing at the call it answers with `tool_use_id`:

```python
{"role": "user", "content": [
    {"type": "tool_result", "tool_use_id": block.id, "content": "18C and sunny"},
]}
```

5. Call the API again. The model may call more tools, or finish with a normal text answer (`stop_reason == "end_turn"`).

Since you can't know in advance how many rounds are needed, this becomes a **loop** that keeps going while the model asks for tools. A handy trick: keep your Python functions in a dict keyed by tool name, so `TOOLS[block.name](**block.input)` runs the right one.

Tool results are usually **strings**; convert numbers or dicts with `str()` or `json.dumps()`.
=== task
Complete `run_agent(question)`:

1. Start `messages` with the user question.
2. Loop: call `"claude-opus-5-5"` (`max_tokens=1024`, `tools=tools`, the messages).
3. Append `{"role": "assistant", "content": response.content}`.
4. If `stop_reason` is not `"tool_use"`, return the joined text of the reply.
5. Otherwise run every `tool_use` block via `TOOLS`, and append **one** user message holding a `tool_result` for each.

Expected output:

```
Here is what I found: Tokyo: 22C and clear
```
=== hint
Build `results = []`, and for each tool_use block append `{"type": "tool_result", "tool_use_id": block.id, "content": str(TOOLS[block.name](**block.input))}`. Then `messages.append({"role": "user", "content": results})`.
=== starter
import anthropic

client = anthropic.Anthropic()

WEATHER = {"Tokyo": "22C and clear", "Paris": "18C and cloudy"}


def get_weather(city):
    return f"{city}: {WEATHER.get(city, 'unknown')}"


TOOLS = {"get_weather": get_weather}
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city.",
    "input_schema": {
        "type": "object",
        "properties": {"city": {"type": "string"}},
        "required": ["city"],
    },
}]


def run_agent(question):
    messages = [{"role": "user", "content": question}]
    response = client.messages.create(
        model="claude-opus-5-5", max_tokens=1024, tools=tools, messages=messages
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(run_agent("What's the weather in Tokyo?"))
=== solution
import anthropic

client = anthropic.Anthropic()

WEATHER = {"Tokyo": "22C and clear", "Paris": "18C and cloudy"}


def get_weather(city):
    return f"{city}: {WEATHER.get(city, 'unknown')}"


TOOLS = {"get_weather": get_weather}
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city.",
    "input_schema": {
        "type": "object",
        "properties": {"city": {"type": "string"}},
        "required": ["city"],
    },
}]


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
                output = TOOLS[block.name](**block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": str(output)})
        messages.append({"role": "user", "content": results})


print(run_agent("What's the weather in Tokyo?"))
=== setup
import anthropic
=== tests
output | Answers using the tool result | Here is what I found: Tokyo: 22C and clear
expr | Makes two requests | len(anthropic.offline.requests) == 2
expr | Sends back the assistant's tool call | anthropic.offline.requests[1]["messages"][1]["role"] == "assistant" and any(b["type"] == "tool_use" for b in anthropic.offline.requests[1]["messages"][1]["content"])
expr | The tool result answers the call's id | anthropic.offline.requests[1]["messages"][2]["content"][0]["tool_use_id"] == [b for b in anthropic.offline.requests[1]["messages"][1]["content"] if b["type"] == "tool_use"][0]["id"]
expr | Questions without tools finish in one call | run_agent("Hello!") == "Hello! How can I help you today?"
