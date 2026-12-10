## Caching, Errors and Retries
- Prompt caching: add `"cache_control": {"type": "ephemeral"}` to the last block of a stable prefix (tools → system → messages).
- `usage.cache_creation_input_tokens` (written) and `usage.cache_read_input_tokens` (read, much cheaper). Any prefix change = miss.
- Errors: `APIError` → `APIConnectionError` (`APITimeoutError`) and `APIStatusError` (`.status_code`): 400 `BadRequestError`, 401, 403, 404 `NotFoundError`, 429 `RateLimitError`, 5xx `InternalServerError`.
- Catch specific errors before `APIStatusError`.
- The SDK retries 429/5xx/connection errors itself (`max_retries=2`); `Anthropic(max_retries=0)` turns that off.
- Exponential backoff: wait `base * 2 ** attempt`; never retry a 400.
- Fallback chain: retry a model a few times, skip it on 404, return a graceful message if all fail.
