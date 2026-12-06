## Error Handling and Robustness
- Mark functions that can fail with `throws` and signal failure with `throw "Message"`.
- Call throwing functions inside `do { let res = try fn() } catch { ... }` to handle errors cleanly.
- Use `try?` when you want `nil` instead of catching an error.
- `defer { ... }` runs cleanup code when exiting the current scope, whether returning normally or throwing.
- `Codable` models pair with clean serialization and parsing helpers for structured data exchange.
