## Usage, Limits and Models
- Prices per 1M tokens (in / out): Opus 5.5 $4/$20, Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50, Fable 5.2 $8/$40.
- `cost = (input_tokens * in_price + output_tokens * out_price) / 1_000_000`.
- `stop_reason`: `end_turn`, `max_tokens` (cut off!), `stop_sequence` (see `response.stop_sequence`), `tool_use`, `pause_turn`, `refusal`.
- `stop_sequences=["END"]` ends generation early; the sequence itself is not in the text.
- Route simple jobs to `claude-haiku-5-5`, hard ones to `claude-opus-5-5`. Unknown model → `anthropic.NotFoundError` (404).
- Stream: `with client.messages.stream(...) as stream:` → `for text in stream.text_stream: print(text, end="")` → `stream.get_final_message()`.
- Budget guard: worst case = cost(input_tokens, max_tokens); skip the call if it would exceed the limit.
