---
title: Optionals and Safe Unwrapping
kind: theory_practice
xp: 15
---
=== theory
An Optional (`String?`, `Int?`) holds either a wrapped value or `nil` (absence of a value). Swift forces you to unwrap optionals safely:
- **Optional binding**: `if let name = optionalName { ... }`
- **Nil-coalescing**: `optionalName ?? "Guest"` provides a fallback when `nil`
- **Optional chaining**: `optionalName?.uppercased()` returns `nil` instead of crashing if the base is `nil`
=== task
Given `let rawNick: String? = "swiftie"` and `let missingBio: String? = nil`:
1. Use `if let nick = rawNick` to print `"User: \(nick.uppercased())"`.
2. Compute `let bio = missingBio ?? "No bio"` and print `bio`.
3. Compute `let len = rawNick?.count ?? 0` and print `len`.
=== hint
Use `if let nick = rawNick`, `??`, and `?.` so no force-unwrapping (`!`) is needed.
=== starter
let rawNick: String? = "swiftie"
let missingBio: String? = nil

// Unwrap rawNick, compute bio and len, and print all 3 lines
=== solution
let rawNick: String? = "swiftie"
let missingBio: String? = nil

if let nick = rawNick {
  print("User: \(nick.uppercased())")
}

let bio = missingBio ?? "No bio"
print(bio)

let len = rawNick?.count ?? 0
print(len)
=== tests
output | Prints unwrapped nick, fallback bio, and length | User: SWIFTIE\nNo bio\n7
code | Uses if let optional binding | /\bif\s+let\b/
code | Uses ?? and ?. operators | /\?\?/
code | Uses optional chaining ?. | /\?\./
expr | Computes bio and len safely | $var("bio") === "No bio" && $var("len") === 7
