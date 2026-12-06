---
title: Codable Models and JSON Formatting
kind: theory_practice
xp: 15
---
=== theory
Swift models that conform to `Codable` (`struct UserProfile: Codable`) declare structured fields that serialize cleanly to and from JSON in Foundation (`JSONEncoder` / `JSONDecoder`).
In this zero-network sandbox, we model `Codable` structs with a deterministic `toJSON()` serializer and a safe `split(separator:)` record parser that returns an Optional when input is malformed.
=== task
1. Define `struct UserProfile: Codable` with `var id: Int`, `var username: String`, `var active: Bool`, and `func toJSON() -> String` returning:
   `"{\"id\":\(id),\"username\":\"\(username)\",\"active\":\(active)}"`
2. Write `func parseRecord(_ line: String) -> UserProfile?`:
   - Split `line` by `"|"`: `let parts = line.split(separator: "|")`.
   - `guard parts.count == 3 else { return nil }`.
   - Return `UserProfile(id: Int(parts[0]), username: parts[1], active: parts[2] == "true")`.
3. Parse `let user = parseRecord("7|Kai|true")`, print `user?.toJSON() ?? "invalid"`, and print `parseRecord("bad") == nil`.
=== hint
Use `\"` to escape double quotes inside `"{\"id\":\(id),\"username\":\"\(username)\",\"active\":\(active)}"`.
=== starter
struct UserProfile: Codable {
  var id: Int
  var username: String
  var active: Bool

  func toJSON() -> String {
    return ""
  }
}

func parseRecord(_ line: String) -> UserProfile? {
  return nil
}

let user = parseRecord("7|Kai|true")
print(user?.toJSON() ?? "invalid")
print(parseRecord("bad") == nil)
=== solution
struct UserProfile: Codable {
  var id: Int
  var username: String
  var active: Bool

  func toJSON() -> String {
    return "{\"id\":\(id),\"username\":\"\(username)\",\"active\":\(active)}"
  }
}

func parseRecord(_ line: String) -> UserProfile? {
  let parts = line.split(separator: "|")
  guard parts.count == 3 else {
    return nil
  }
  return UserProfile(id: Int(parts[0]), username: parts[1], active: parts[2] == "true")
}

let user = parseRecord("7|Kai|true")
print(user?.toJSON() ?? "invalid")
print(parseRecord("bad") == nil)
=== tests
output | Serializes valid record to JSON and rejects malformed input | {"id":7,"username":"Kai","active":true}\ntrue
code | Conforms to Codable | /\bCodable\b/
code | Uses split(separator:) | /\bsplit\s*\(/
