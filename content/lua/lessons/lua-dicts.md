---
title: Dictionary Tables
kind: theory_practice
xp: 10
---
=== theory
Tables also act as **dictionaries** (key-value maps). Identifier keys can use `key = val` and dot access (`user.name`), while arbitrary keys (strings with hyphens, numbers, expressions) use `[key] = val` and bracket access (`user["key-1"]`):
```lua
local user = {
  name = "Ada",
  level = 3,
  ["api-key"] = "secret",
}
print(user.name, user["api-key"])
```
Assigning `nil` to a key **deletes** that key from the table!
=== task
1. Create a global table `profile` with:
   - `name = "Ada"`
   - `level = 3`
   - `["team-id"] = "core-1"`
   - `temp = true`
2. Increment `profile.level` by `1`, and remove `temp` by assigning `profile.temp = nil`.
3. Print `profile.name .. " L" .. profile.level .. " " .. profile["team-id"] .. " temp=" .. tostring(profile.temp)`.
=== hint
Use `["team-id"] = "core-1"` inside the `{ ... }` literal, and `profile.temp = nil` to delete the `temp` key.
=== starter
-- Define global table profile, update level, delete temp, and print summary
=== solution
profile = {
  name = "Ada",
  level = 3,
  ["team-id"] = "core-1",
  temp = true
}

profile.level = profile.level + 1
profile.temp = nil

print(profile.name .. " L" .. profile.level .. " " .. profile["team-id"] .. " temp=" .. tostring(profile.temp))
=== tests
output | Prints updated profile with deleted temp key | Ada L4 core-1 temp=nil
expr | Exposes profile dictionary with deleted temp | $var("profile").name === "Ada" && $var("profile").level === 4 && $var("profile")["team-id"] === "core-1" && $var("profile").temp === undefined
code | Uses bracket key literal | /\["team-id"\]\s*=/
