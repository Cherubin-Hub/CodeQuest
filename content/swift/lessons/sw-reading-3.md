---
title: Extending a Service Protocol
kind: theory_practice
xp: 15
---
=== theory
When extending an existing Swift module, check its `protocol` definition first to see what every conforming type is expected to implement, then inspect how `main.swift` consumes it.
=== task
Read `Logger.swift` and `main.swift`. In `Logger.swift`:
1. Add computed property `var count: Int { return entries.count }` to `MemoryLogger`.
2. Implement `func filterBy(level: String) -> [LogEntry]` returning entries whose `level == level`.
3. In `main.swift`, print `"Total: \(logger.count), Errors: \(errors.count)"`.
=== hint
Inside `filterBy(level:)`, use `entries.filter { $0.level == level }`.
=== starter
==> Logger.swift <==
struct LogEntry {
  var level: String
  var message: String
}

protocol LogSink {
  func record(_ level: String, message: String)
  func filterBy(level: String) -> [LogEntry]
}

class MemoryLogger: LogSink {
  var entries: [LogEntry] = []

  init() {
    self.entries = []
  }

  func record(_ level: String, message: String) {
    entries.append(LogEntry(level: level, message: message))
  }

  // Add computed count and filterBy(level:)
}

==> main.swift <==
let logger = MemoryLogger()
logger.record("INFO", message: "Booted")
logger.record("ERROR", message: "Disk full")
logger.record("INFO", message: "Retrying")
logger.record("ERROR", message: "Timeout")

// Filter ERROR entries and print Total + Errors count
=== solution
==> Logger.swift <==
struct LogEntry {
  var level: String
  var message: String
}

protocol LogSink {
  func record(_ level: String, message: String)
  func filterBy(level: String) -> [LogEntry]
}

class MemoryLogger: LogSink {
  var entries: [LogEntry] = []

  init() {
    self.entries = []
  }

  func record(_ level: String, message: String) {
    entries.append(LogEntry(level: level, message: message))
  }

  var count: Int {
    return entries.count
  }

  func filterBy(level: String) -> [LogEntry] {
    return entries.filter { $0.level == level }
  }
}

==> main.swift <==
let logger = MemoryLogger()
logger.record("INFO", message: "Booted")
logger.record("ERROR", message: "Disk full")
logger.record("INFO", message: "Retrying")
logger.record("ERROR", message: "Timeout")

let errors = logger.filterBy(level: "ERROR")
print("Total: \(logger.count), Errors: \(errors.count)")
=== tests
output | Prints Total: 4, Errors: 2 | Total: 4, Errors: 2
code | Implements count computed property | /\bvar\s+count\s*:\s*Int\b/
code | Implements filterBy(level:) | /\bfunc\s+filterBy\b/
expr | Captures 2 error entries | $var("errors").length === 2
