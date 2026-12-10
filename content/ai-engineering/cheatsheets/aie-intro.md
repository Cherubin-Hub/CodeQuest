## Introduction
- Lessons run on a built-in **offline simulator**: same SDK shapes, no network, no API key. `anthropic.offline` is lesson-only, never needed in your code.
- Run for real: `pip install anthropic`, then `ant auth login` or set `ANTHROPIC_API_KEY`.
- `client = anthropic.Anthropic()`; `client.messages.create(model=..., max_tokens=..., messages=[...])`: all three are required.
- Default model: `claude-opus-5-5`. Messages are `{"role": "user" | "assistant", "content": ...}`, starting with a user turn.
- Tokens are ~3–4 characters; input + `max_tokens` must fit the context window.
- `client.messages.count_tokens(model=..., messages=...).input_tokens` counts without generating.
- The API is **stateless**: resend the full history every turn.
