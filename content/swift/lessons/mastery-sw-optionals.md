---
title: Challenge: Access Policy Resolver
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `guard let`, nil-coalescing `??`, and `switch` into a clean **Access Policy Resolver**.
=== task
Implement `func accessStatus(user: String?, role: String?, suspended: Bool) -> String`:
1. If `suspended` is `true`, return `"Blocked"` immediately.
2. `guard let name = user else { return "Anonymous" }`.
3. `switch role ?? "viewer"`:
   - `"admin"` → `"\(name): Full"`
   - `"editor"` → `"\(name): Edit"`
   - `default` → `"\(name): Read"`
4. Print results on separate lines for:
   - `(user: nil, role: "admin", suspended: false)`
   - `(user: "Kai", role: "editor", suspended: true)`
   - `(user: "Kai", role: nil, suspended: false)`
   - `(user: "Ada", role: "admin", suspended: false)`
=== hint
Check `if suspended { return "Blocked" }` first so suspended users are always blocked before checking `user`.
=== starter
func accessStatus(user: String?, role: String?, suspended: Bool) -> String {
  return ""
}

print(accessStatus(user: nil, role: "admin", suspended: false))
print(accessStatus(user: "Kai", role: "editor", suspended: true))
print(accessStatus(user: "Kai", role: nil, suspended: false))
print(accessStatus(user: "Ada", role: "admin", suspended: false))
=== solution
func accessStatus(user: String?, role: String?, suspended: Bool) -> String {
  if suspended {
    return "Blocked"
  }
  guard let name = user else {
    return "Anonymous"
  }
  switch role ?? "viewer" {
  case "admin":
    return "\(name): Full"
  case "editor":
    return "\(name): Edit"
  default:
    return "\(name): Read"
  }
}

print(accessStatus(user: nil, role: "admin", suspended: false))
print(accessStatus(user: "Kai", role: "editor", suspended: true))
print(accessStatus(user: "Kai", role: nil, suspended: false))
print(accessStatus(user: "Ada", role: "admin", suspended: false))
=== tests
output | Prints all four access status lines | Anonymous\nBlocked\nKai: Read\nAda: Full
code | Uses guard let | /\bguard\s+let\b/
code | Uses nil-coalescing ?? | /\?\?/
code | Uses switch statement | /\bswitch\b/
