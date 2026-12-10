## Messages and Responses
- `response.content` is a list of blocks: `text`, `tool_use`, `thinking`. It can be empty (e.g. `stop_reason == "refusal"`).
- Always narrow first: `"\n".join(b.text for b in response.content if b.type == "text")`.
- `thinking={"type": "adaptive"}` turns on adaptive thinking (a thinking block often comes first).
- System prompt = top-level `system="..."`. There is no `"system"` role in `messages`.
- Chat loop: append user → send history → append assistant reply → return.
- Trim old history by whole turns (user + assistant pairs) so it still starts with a user message.
- Track usage with `response.usage.input_tokens` and `.output_tokens`.
