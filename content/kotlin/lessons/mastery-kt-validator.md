---
title: Challenge: Config Parser & Validator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine custom exceptions, `require`, `runCatching`, and `data class` into a **Config Parser & Validator**.
=== task
1. Define `class ConfigException(message: String) : Exception(message)`.
2. Define `data class ServerConfig(val host: String, val port: Int)`.
3. Write `fun parseConfig(line: String): ServerConfig`:
   - Split `line` on `":"` into `parts`.
   - If `parts.size != 2`, `throw ConfigException("Expected host:port")`.
   - Clean `val host = parts[0].trim()`. If `host.isEmpty()`, `throw ConfigException("Empty host")`.
   - Parse `port = parts[1].trim().toIntOrNull() ?: throw ConfigException("Invalid port")`.
   - If `port !in 1..65535`, `throw ConfigException("Port out of range")`.
   - Return `ServerConfig(host, port)`.
4. In `main()`:
   - Loop over `listOf("localhost:8080", "badline", ":80", "api.dev:99999")`.
   - Wrap `parseConfig(raw)` in `runCatching { ... }`, and print `"OK: $it"` on success or `"FAIL: ${it.message}"` on failure.
=== hint
Use `.onSuccess { println("OK: $it") }.onFailure { println("FAIL: ${it.message}") }` on `runCatching { parseConfig(raw) }`!
=== starter
class ConfigException(message: String) : Exception(message)

data class ServerConfig(val host: String, val port: Int)

fun parseConfig(line: String): ServerConfig {
  throw ConfigException("Not implemented")
}

fun main() {
  val lines = listOf("localhost:8080", "badline", ":80", "api.dev:99999")
  // Parse each line with runCatching and print OK / FAIL
}
=== solution
class ConfigException(message: String) : Exception(message)

data class ServerConfig(val host: String, val port: Int)

fun parseConfig(line: String): ServerConfig {
  val parts = line.split(":")
  if (parts.size != 2) throw ConfigException("Expected host:port")
  val host = parts[0].trim()
  if (host.isEmpty()) throw ConfigException("Empty host")
  val port = parts[1].trim().toIntOrNull() ?: throw ConfigException("Invalid port")
  if (port !in 1..65535) throw ConfigException("Port out of range")
  return ServerConfig(host, port)
}

fun main() {
  val lines = listOf("localhost:8080", "badline", ":80", "api.dev:99999")
  for (raw in lines) {
    runCatching { parseConfig(raw) }
      .onSuccess { println("OK: $it") }
      .onFailure { println("FAIL: ${it.message}") }
  }
}
=== tests
output | Validates config lines and catches custom ConfigException | OK: ServerConfig(host=localhost, port=8080)\nFAIL: Expected host:port\nFAIL: Empty host\nFAIL: Port out of range
code | Defines custom ConfigException subclassing Exception | /\bclass\s+ConfigException\b[\s\S]*:\s*Exception\b/
code | Uses runCatching | /\brunCatching\b/
code | Uses toIntOrNull | /\.toIntOrNull\b/
