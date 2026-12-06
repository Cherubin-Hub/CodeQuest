---
title: Dictionaries and Sets
kind: theory_practice
xp: 15
---
=== theory
- **Dictionaries** (`[String: Int]`) map unique keys to values. Looking up a key returns an Optional (`scores["Ada"] ?? 0`). An empty dictionary literal is `[:]`.
- **Sets** (`Set(["swift", "ios"])`) store unique, unordered items. Use `.insert(...)`, `.contains(...)`, and `.sorted()`.
=== task
1. Create `var scores = ["Ada": 90, "Lin": 80]`, update `"Lin"` to `85`, and add `"Kai": 95`.
2. Read `let adaScore = scores["Ada"] ?? 0` and `let missingScore = scores["Zed"] ?? -1`.
3. Create `var tags = Set(["swift", "ios"])`, insert `"swift"` (duplicate) and `"cli"`.
4. Print `tags.sorted().joined(separator: ",")` on line 1, and `"\(adaScore),\(missingScore),\(scores.count)"` on line 2.
=== hint
Assign dictionary keys with `scores["Lin"] = 85` and `scores["Kai"] = 95`, and add to the Set with `tags.insert(...)`.
=== starter
var scores = ["Ada": 90, "Lin": 80]
var tags = Set(["swift", "ios"])

// Update scores, compute adaScore & missingScore, insert tags, and print results
=== solution
var scores = ["Ada": 90, "Lin": 80]
scores["Lin"] = 85
scores["Kai"] = 95

let adaScore = scores["Ada"] ?? 0
let missingScore = scores["Zed"] ?? -1

var tags = Set(["swift", "ios"])
tags.insert("swift")
tags.insert("cli")

print(tags.sorted().joined(separator: ","))
print("\(adaScore),\(missingScore),\(scores.count)")
=== tests
output | Prints sorted unique tags and score summary | cli,ios,swift\n90,-1,3
code | Uses Set() | /\bSet\s*\(/
code | Uses nil-coalescing ?? on dictionary lookup | /\?\?/
expr | Updates scores and tags cleanly | $var("tags").length === 3 && $var("scores").Kai === 95 && $var("scores").Lin === 85
