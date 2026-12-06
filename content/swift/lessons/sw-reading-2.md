---
title: Tracing Optional Guard Logic
kind: theory_practice
xp: 10
---
=== theory
Bugs in existing code often hide in skipped `guard` checks or missing optional fallbacks. Read `Session.swift` carefully to see what `SessionManager` stores and how `authorize` validates tokens.
=== task
In `Session.swift`, `authorize(token:)` currently returns `"Guest"` if the token is missing, **even when `user.active` is `false`**!
Fix `authorize(token:)` so:
1. `guard let user = sessions[token] else { return "Invalid token" }`.
2. `guard user.active else { return "Account disabled" }`.
3. Return `"Authorized: \(user.username)"`.
=== hint
Look at `SessionUser` in `Session.swift`: it has both `username` and `active` properties.
=== starter
==> Session.swift <==
struct SessionUser {
  var username: String
  var active: Bool
}

class SessionManager {
  var sessions: [String: SessionUser]

  init(sessions: [String: SessionUser]) {
    self.sessions = sessions
  }

  func authorize(token: String) -> String {
    guard let user = sessions[token] else {
      return "Guest"
    }
    return "Authorized: \(user.username)"
  }
}

==> main.swift <==
let manager = SessionManager(sessions: [
  "tok-1": SessionUser(username: "Ada", active: true),
  "tok-2": SessionUser(username: "Bob", active: false),
])

print(manager.authorize(token: "tok-1"))
print(manager.authorize(token: "tok-2"))
print(manager.authorize(token: "missing"))
=== solution
==> Session.swift <==
struct SessionUser {
  var username: String
  var active: Bool
}

class SessionManager {
  var sessions: [String: SessionUser]

  init(sessions: [String: SessionUser]) {
    self.sessions = sessions
  }

  func authorize(token: String) -> String {
    guard let user = sessions[token] else {
      return "Invalid token"
    }
    guard user.active else {
      return "Account disabled"
    }
    return "Authorized: \(user.username)"
  }
}

==> main.swift <==
let manager = SessionManager(sessions: [
  "tok-1": SessionUser(username: "Ada", active: true),
  "tok-2": SessionUser(username: "Bob", active: false),
])

print(manager.authorize(token: "tok-1"))
print(manager.authorize(token: "tok-2"))
print(manager.authorize(token: "missing"))
=== tests
output | Rejects inactive user and unknown token | Authorized: Ada\nAccount disabled\nInvalid token
code | Checks user.active with guard | /\bguard\s+user\.active\b/
