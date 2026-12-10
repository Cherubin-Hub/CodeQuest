## Final Project: Support Desk Assistant
- Guard input first; blocked requests never reach the API.
- Retrieve KB articles and put them in the system prompt inside `<context>` tags.
- Tool loop with `MAX_STEPS`, one user message of `tool_result`s per turn, `is_error` on failures, and a tool log.
- Add every response's cost to a running total.
- Measure quality with an eval pass rate, and re-run it after every change.
