---
title: Parallel Tool Calls
kind: theory_practice
xp: 10
---
=== theory
Ask "Compare the weather in Paris and Rome" and the model may request **several tools in one turn**: the response contains two `tool_use` blocks, each with its own `id`.

The rule for answering is strict:

> All results for one assistant turn go in **a single user message**, with one `tool_result` block per `tool_use` block.

```python
results = []
for block in response.content:
    if block.type == "tool_use":
        results.append({
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": str(TOOLS[block.name](**block.input)),
        })
messages.append({"role": "user", "content": results})   # ONE message, many results
```

If you send each result in its own user message instead, the API rejects the request with a `BadRequestError` like *"tool_use ids were found without tool_result blocks immediately after"*: every tool call must be answered in the very next message.
=== task
1. Write `handle_tool_calls(response)` that returns **one** user message dict whose `content` is a list of `tool_result` blocks, one per `tool_use` block in `response.content`, in order.
2. The `run_agent` loop already uses it, but the starter's version sends one message per result, which the API rejects.

In this lesson the model is scripted to ask for both cities at once. Expected output:

```
Here is what I found: Paris: 18C and cloudy; Rome: 24C and sunny
```
=== hint
Build the `results` list inside the function and `return {"role": "user", "content": results}`. Remove the per-result appends from the loop.
=== starter
import anthropic

client = anthropic.Anthropic()

WEATHER = {"Paris": "18C and cloudy", "Rome": "24C and sunny"}


def get_weather(city):
    return f"{city}: {WEATHER.get(city, 'unknown')}"


TOOLS = {"get_weather": get_weather}
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city.",
    "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]},
}]


def handle_tool_calls(response):
    pass


def run_agent(question):
    messages = [{"role": "user", "content": question}]
    while True:
        response = client.messages.create(
            model="claude-opus-5-5", max_tokens=1024, tools=tools, messages=messages
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "\n".join(b.text for b in response.content if b.type == "text")
        for block in response.content:
            if block.type == "tool_use":
                output = TOOLS[block.name](**block.input)
                messages.append({"role": "user", "content": [
                    {"type": "tool_result", "tool_use_id": block.id, "content": output}
                ]})


print(run_agent("Compare the weather in Paris and Rome"))
=== solution
import anthropic

client = anthropic.Anthropic()

WEATHER = {"Paris": "18C and cloudy", "Rome": "24C and sunny"}


def get_weather(city):
    return f"{city}: {WEATHER.get(city, 'unknown')}"


TOOLS = {"get_weather": get_weather}
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city.",
    "input_schema": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]},
}]


def handle_tool_calls(response):
    results = []
    for block in response.content:
        if block.type == "tool_use":
            output = TOOLS[block.name](**block.input)
            results.append({"type": "tool_result", "tool_use_id": block.id, "content": str(output)})
    return {"role": "user", "content": results}


def run_agent(question):
    messages = [{"role": "user", "content": question}]
    while True:
        response = client.messages.create(
            model="claude-opus-5-5", max_tokens=1024, tools=tools, messages=messages
        )
        messages.append({"role": "assistant", "content": response.content})
        if response.stop_reason != "tool_use":
            return "\n".join(b.text for b in response.content if b.type == "text")
        messages.append(handle_tool_calls(response))


print(run_agent("Compare the weather in Paris and Rome"))
=== setup
import anthropic
from anthropic.types import Message as _M, TextBlock as _T, ToolUseBlock as _U
anthropic.offline.tool_calls(
    [("get_weather", {"city": "Paris"}), ("get_weather", {"city": "Rome"})],
    text="I'll check both cities.",
)
=== tests
output | Combines both results | Here is what I found: Paris: 18C and cloudy; Rome: 24C and sunny
expr | Both results travel in one user message | len(anthropic.offline.requests[1]["messages"]) == 3 and len(anthropic.offline.requests[1]["messages"][2]["content"]) == 2
expr | handle_tool_calls builds one message with a result per call | handle_tool_calls(_M(content=[_T(text="x"), _U(id="t1", name="get_weather", input={"city": "Paris"}), _U(id="t2", name="get_weather", input={"city": "Rome"})])) == {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "t1", "content": "Paris: 18C and cloudy"}, {"type": "tool_result", "tool_use_id": "t2", "content": "Rome: 24C and sunny"}]}
