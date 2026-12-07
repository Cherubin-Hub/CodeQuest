---
title: Challenge: CLI Command Parser
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `String.split`, `switch` expressions, `Optional`, and `record` into a **CLI Command Parser**.
=== task
1. Define `record Command(String verb, String arg) {}`.
2. Write `static Optional<Command> parse(String line)`:
   - If `line == null || line.isBlank()`, return `Optional.empty()`.
   - Split `line.trim()` on `"\\s+"` into `String[] parts`.
   - `String verb = parts[0].toLowerCase();`
   - `String arg = parts.length > 1 ? parts[1] : "";`
   - Return `Optional.of(new Command(verb, arg))`.
3. Write `static String execute(String line)`:
   - Parse `line`; if empty, return `"SKIP"`.
   - Use a `switch` expression on `cmd.verb()`:
     - `"ping"` -> `"PONG"`
     - `"echo"` -> `cmd.arg().toUpperCase()`
     - `"double"` -> `String.valueOf(Integer.parseInt(cmd.arg()) * 2)`
     - `default` -> `"UNKNOWN:" + cmd.verb()`
4. In `main`, call `execute` on `"PING"`, `"  echo hello "`, `"double 21"`, `"   "`, and `"status"`, printing each result.
=== hint
Use `parse(line).map(cmd -> switch (cmd.verb()) { ... }).orElse("SKIP");` for a crisp functional pipeline!
=== starter
import java.util.Optional;

record Command(String verb, String arg) {}

public class Main {
  static Optional<Command> parse(String line) {
    return Optional.empty();
  }

  static String execute(String line) {
    return "";
  }

  public static void main(String[] args) {
    String[] inputs = {"PING", "  echo hello ", "double 21", "   ", "status"};
    for (String in : inputs) {
      System.out.println(execute(in));
    }
  }
}
=== solution
import java.util.Optional;

record Command(String verb, String arg) {}

public class Main {
  static Optional<Command> parse(String line) {
    if (line == null || line.isBlank()) {
      return Optional.empty();
    }
    String[] parts = line.trim().split("\\s+");
    String verb = parts[0].toLowerCase();
    String arg = parts.length > 1 ? parts[1] : "";
    return Optional.of(new Command(verb, arg));
  }

  static String execute(String line) {
    return parse(line).map(cmd -> switch (cmd.verb()) {
      case "ping" -> "PONG";
      case "echo" -> cmd.arg().toUpperCase();
      case "double" -> String.valueOf(Integer.parseInt(cmd.arg()) * 2);
      default -> "UNKNOWN:" + cmd.verb();
    }).orElse("SKIP");
  }

  public static void main(String[] args) {
    String[] inputs = {"PING", "  echo hello ", "double 21", "   ", "status"};
    for (String in : inputs) {
      System.out.println(execute(in));
    }
  }
}
=== tests
output | Parses and executes all 5 CLI commands | PONG\nHELLO\n42\nSKIP\nUNKNOWN:status
expr | execute handles double and blank lines | $call("execute", "double 7") === "14" && $call("execute", "") === "SKIP"
code | Uses Optional, split, and switch expression | /Optional\.empty[\s\S]*\.split\s*\([\s\S]*switch\s*\(/