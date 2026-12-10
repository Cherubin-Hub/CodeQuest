---
title: Final: Map-Reduce Summarizer
kind: mastery
xp: 40
gems: 10
---
=== theory
How do you summarize a document that's too long, or too expensive, to send in one request? **Map-reduce**:

1. **Split** the document into chunks.
2. **Map**: summarize each chunk on its own (these calls are independent and could even run in parallel).
3. **Reduce**: summarize the chunk summaries into one final summary.

```
doc → [chunk1, chunk2, chunk3] → [sum1, sum2, sum3] → final summary
```

Splitting on **sentence boundaries** keeps each chunk readable. A simple splitter:

```python
sentences = re.split(r"(?<=[.!?])\s+", text.strip())
```

Track usage across all calls so you know what the whole job cost.

> The offline simulator "summarizes" by keeping the first sentence of the text after `Summarize:`, so you can predict its output exactly.
=== task
1. `chunk_sentences(text, per_chunk)`: split into sentences with the regex above and group them into chunks of `per_chunk` sentences (joined with a space). Empty text gives `[]`.
2. `summarize(text)`: sends `"Summarize: " + text` to `"claude-haiku-5-5"` (`max_tokens=200`), adds the response's input + output tokens to the global `token_total`, and returns the reply text.
3. `map_reduce(text, per_chunk=2)`: summarizes every chunk, then summarizes the partial summaries joined with a space, and returns `{"partials": [...], "summary": final}`.
4. Print each partial prefixed with `- `, then `Summary: ...`.

Expected output:

```
- The launch moved to March.
- Marketing needs new screenshots.
- Support is hiring two agents.
Summary: The launch moved to March.
```
=== hint
`[" ".join(sentences[i:i + per_chunk]) for i in range(0, len(sentences), per_chunk)]`. Use `global token_total` inside `summarize`.
=== starter
import re
import anthropic

client = anthropic.Anthropic()
token_total = 0

REPORT = (
    "The launch moved to March. The team needs two more weeks for testing. "
    "Marketing needs new screenshots. The website copy is almost done. "
    "Support is hiring two agents. Training starts next month."
)


def chunk_sentences(text, per_chunk):
    pass


def summarize(text):
    pass


def map_reduce(text, per_chunk=2):
    pass


result = map_reduce(REPORT)
for p in result["partials"]:
    print(f"- {p}")
print(f"Summary: {result['summary']}")
=== solution
import re
import anthropic

client = anthropic.Anthropic()
token_total = 0

REPORT = (
    "The launch moved to March. The team needs two more weeks for testing. "
    "Marketing needs new screenshots. The website copy is almost done. "
    "Support is hiring two agents. Training starts next month."
)


def chunk_sentences(text, per_chunk):
    if not text.strip():
        return []
    sentences = re.split(r"(?<=[.!?])\s+", text.strip())
    return [" ".join(sentences[i:i + per_chunk]) for i in range(0, len(sentences), per_chunk)]


def summarize(text):
    global token_total
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=200,
        messages=[{"role": "user", "content": "Summarize: " + text}],
    )
    token_total += response.usage.input_tokens + response.usage.output_tokens
    return "\n".join(b.text for b in response.content if b.type == "text")


def map_reduce(text, per_chunk=2):
    partials = [summarize(chunk) for chunk in chunk_sentences(text, per_chunk)]
    return {"partials": partials, "summary": summarize(" ".join(partials))}


result = map_reduce(REPORT)
for p in result["partials"]:
    print(f"- {p}")
print(f"Summary: {result['summary']}")
=== setup
import anthropic
=== tests
output | Prints partials and the final summary | - The launch moved to March.\n- Marketing needs new screenshots.\n- Support is hiring two agents.\nSummary: The launch moved to March.
expr | Groups sentences into chunks | chunk_sentences("A. B. C.", 2) == ["A. B.", "C."] and chunk_sentences("", 2) == [] and chunk_sentences("One! Two? Three.", 1) == ["One!", "Two?", "Three."]
expr | One map call per chunk plus one reduce call | len(anthropic.offline.requests) == 4 and anthropic.offline.requests[3]["messages"][0]["content"] == "Summarize: The launch moved to March. Marketing needs new screenshots. Support is hiring two agents."
expr | Every call uses Haiku 5.5 | all(r["model"] == "claude-haiku-5-5" for r in anthropic.offline.requests)
expr | Tracks tokens across all calls | token_total == sum(r.usage.input_tokens + r.usage.output_tokens for r in anthropic.offline.responses)
