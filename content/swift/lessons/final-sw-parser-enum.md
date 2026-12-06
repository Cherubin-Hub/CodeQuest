---
title: Challenge: Command Enum Parser
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine raw-value `enum`, `switch`, `guard`, Optionals, and string splitting to build a deterministic **Command Parser**.
=== task
1. Define `enum CommandKind: String { case add = "ADD", done = "DONE", list = "LIST", unknown = "UNKNOWN" }`.
2. Define `struct Command { var kind: CommandKind; var payload: String? }`.
3. Write `func parseCommand(_ raw: String) -> Command`:
   - Split `raw` by `":"` (`let parts = raw.split(separator: ":")`).
   - `guard let head = parts.first else { return Command(kind: CommandKind.unknown, payload: nil) }`.
   - `let payload = parts.count > 1 ? parts[1] : nil`.
   - `switch head.uppercased()`:
     - `"ADD"` → `Command(kind: CommandKind.add, payload: payload)`
     - `"DONE"` → `Command(kind: CommandKind.done, payload: payload)`
     - `"LIST"` → `Command(kind: CommandKind.list, payload: payload)`
     - `default` → `Command(kind: CommandKind.unknown, payload: raw)`
4. Write `func describeCommand(_ cmd: Command) -> String` using `switch cmd.kind` returning:
   - `.add` → `"Add: \(cmd.payload ?? "empty")"`
   - `.done` → `"Complete: \(cmd.payload ?? "0")"`
   - `.list` → `"List all"`
   - `.unknown` → `"Unknown: \(cmd.payload ?? "")"`
5. Parse `["ADD:Ship app", "DONE:2", "LIST", "PING"]`, map with `describeCommand`, store in `let report`, and print each line.
=== hint
Use `.map { describeCommand(parseCommand($0)) }` and `.forEach { print($0) }`.
=== starter
enum CommandKind: String {
  case add = "ADD", done = "DONE", list = "LIST", unknown = "UNKNOWN"
}

struct Command {
  var kind: CommandKind
  var payload: String?
}

func parseCommand(_ raw: String) -> Command {
  return Command(kind: CommandKind.unknown, payload: nil)
}

func describeCommand(_ cmd: Command) -> String {
  return ""
}

let lines = ["ADD:Ship app", "DONE:2", "LIST", "PING"]
let report = lines.map { describeCommand(parseCommand($0)) }
report.forEach { print($0) }
=== solution
enum CommandKind: String {
  case add = "ADD", done = "DONE", list = "LIST", unknown = "UNKNOWN"
}

struct Command {
  var kind: CommandKind
  var payload: String?
}

func parseCommand(_ raw: String) -> Command {
  let parts = raw.split(separator: ":")
  guard let head = parts.first else {
    return Command(kind: CommandKind.unknown, payload: nil)
  }
  let payload = parts.count > 1 ? parts[1] : nil
  let cmd = head.uppercased()
  switch cmd {
  case "ADD":
    return Command(kind: CommandKind.add, payload: payload)
  case "DONE":
    return Command(kind: CommandKind.done, payload: payload)
  case "LIST":
    return Command(kind: CommandKind.list, payload: payload)
  default:
    return Command(kind: CommandKind.unknown, payload: raw)
  }
}

func describeCommand(_ cmd: Command) -> String {
  switch cmd.kind {
  case .add:
    return "Add: \(cmd.payload ?? "empty")"
  case .done:
    return "Complete: \(cmd.payload ?? "0")"
  case .list:
    return "List all"
  case .unknown:
    return "Unknown: \(cmd.payload ?? "")"
  }
}

let lines = ["ADD:Ship app", "DONE:2", "LIST", "PING"]
let report = lines.map { describeCommand(parseCommand($0)) }
report.forEach { print($0) }
=== tests
output | Parses and formats all four command lines | Add: Ship app\nComplete: 2\nList all\nUnknown: PING
expr | Produces 4 formatted report strings | $var("report").length === 4 && $var("report")[0] === "Add: Ship app" && $var("report")[2] === "List all"
code | Defines enum CommandKind | /\benum\s+CommandKind\b/
code | Uses switch statement | /\bswitch\b/
