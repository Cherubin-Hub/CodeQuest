---
title: Challenge: Command Router with Sealed Classes
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `sealed class`, `when`, `mapOf`, and string parsing into a **Command Router**.
=== task
1. Define `sealed class Command`:
   - `data class Set(val key: String, val value: String) : Command()`
   - `data class Get(val key: String) : Command()`
   - `data class Invalid(val raw: String) : Command()`
2. Write `fun parseCommand(line: String): Command`:
   - Split trimmed `line` on `" "`.
   - `"SET"` with 3 parts -> `Command.Set(parts[1], parts[2])`
   - `"GET"` with 2 parts -> `Command.Get(parts[1])`
   - Anything else -> `Command.Invalid(line)`
3. In `main()`:
   - Create `val store = mutableMapOf<String, String>()`
   - Process `listOf("SET theme dark", "GET theme", "GET lang", "NOOP")` using `when (val cmd = parseCommand(line))`:
     - `is Command.Set`: store `cmd.key -> cmd.value` and print `"SET ${cmd.key}=${cmd.value}"`
     - `is Command.Get`: print `"GET ${cmd.key}=${store[cmd.key] ?: "null"}"`
     - `is Command.Invalid`: print `"ERR ${cmd.raw}"`
=== hint
Note that `when (cmd)` on `parseCommand(line)` lets you access `cmd.key` and `cmd.value` directly via smart casts!
=== starter
sealed class Command {
  // Define Set, Get, Invalid
}

fun parseCommand(line: String): Command {
  return Command.Invalid(line)
}

fun main() {
  val store = mutableMapOf<String, String>()
  val script = listOf("SET theme dark", "GET theme", "GET lang", "NOOP")
  // Parse and execute each command
}
=== solution
sealed class Command {
  data class Set(val key: String, val value: String) : Command()
  data class Get(val key: String) : Command()
  data class Invalid(val raw: String) : Command()
}

fun parseCommand(line: String): Command {
  val parts = line.trim().split(" ")
  return when (parts[0]) {
    "SET" -> if (parts.size == 3) Command.Set(parts[1], parts[2]) else Command.Invalid(line)
    "GET" -> if (parts.size == 2) Command.Get(parts[1]) else Command.Invalid(line)
    else -> Command.Invalid(line)
  }
}

fun main() {
  val store = mutableMapOf<String, String>()
  val script = listOf("SET theme dark", "GET theme", "GET lang", "NOOP")
  for (line in script) {
    val cmd = parseCommand(line)
    when (cmd) {
      is Command.Set -> {
        store[cmd.key] = cmd.value
        println("SET ${cmd.key}=${cmd.value}")
      }
      is Command.Get -> println("GET ${cmd.key}=${store[cmd.key] ?: "null"}")
      is Command.Invalid -> println("ERR ${cmd.raw}")
    }
  }
}
=== tests
output | Routes SET, GET, and Invalid commands | SET theme=dark\nGET theme=dark\nGET lang=null\nERR NOOP
code | Uses sealed class Command and when | /\bsealed\s+class\s+Command\b[\s\S]*\bwhen\s*\(/
