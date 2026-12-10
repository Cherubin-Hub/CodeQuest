## Project Reading
- Trace each request: model ID, system, messages, extra options, then how the reply is read.
- `content[0].text` breaks with thinking or tool blocks: narrow by `block.type`.
- Model IDs use dashes: `claude-opus-5-5`, not `claude-opus-5.5`.
- `history = []` in a class body is shared by every instance; create it in `__init__`.
- Save the assistant reply every turn, or the model never sees what it said.
- `tool_use_id` must be `block.id`; tool result `content` must be a string (`json.dumps`).
- `temperature`, `top_p` and `top_k` return 400 on the current API version; prices are per 1M tokens.
