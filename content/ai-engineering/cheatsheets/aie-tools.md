## Tool Use
- Tool = `{"name", "description", "input_schema": {"type": "object", "properties": ..., "required": [...]}}`; pass `tools=[...]`.
- `stop_reason == "tool_use"` → find blocks with `block.type == "tool_use"` (`.id`, `.name`, `.input`).
- Append `{"role": "assistant", "content": response.content}` before sending results.
- Results: one user message with a `{"type": "tool_result", "tool_use_id": block.id, "content": "string"}` per call, even for parallel calls.
- Failures: catch exceptions and send `"is_error": True` with a short message.
- Loop with `for _ in range(max_steps):` and log every `(name, input)`.
- Use `tool_choice={"type": "auto"}` plus clear instructions; `any`/`tool` are rejected on Opus 5.5, Sonnet 5.5 and Fable 5.2.
