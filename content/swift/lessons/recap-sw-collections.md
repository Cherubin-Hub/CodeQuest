---
title: Recap: Activity Tag Aggregator
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine tuples, arrays, sets, and dictionaries to deduplicate tags and count user activity in one pass.
=== task
Given `let entries = [("Ada", "swift"), ("Bob", "cli"), ("Ada", "ios"), ("Kai", "swift")]`:
1. Initialize `var uniqueTags = Set([])` and `var counts: [String: Int] = [:]`.
2. Loop `for (user, tag) in entries`:
   - Insert `tag` into `uniqueTags`.
   - Increment `counts[user] = (counts[user] ?? 0) + 1`.
3. Print `"Tags: \(uniqueTags.sorted().joined(separator: ", "))"`.
4. Print `"Ada: \(counts["Ada"] ?? 0), TotalTags: \(uniqueTags.count)"`.
=== hint
Tuple unpacking `for (user, tag) in entries` binds each tuple's first element to `user` and second element to `tag`.
=== starter
let entries = [("Ada", "swift"), ("Bob", "cli"), ("Ada", "ios"), ("Kai", "swift")]
var uniqueTags = Set([])
var counts: [String: Int] = [:]

// Aggregate entries and print both summary lines
=== solution
let entries = [("Ada", "swift"), ("Bob", "cli"), ("Ada", "ios"), ("Kai", "swift")]
var uniqueTags = Set([])
var counts: [String: Int] = [:]

for (user, tag) in entries {
  uniqueTags.insert(tag)
  counts[user] = (counts[user] ?? 0) + 1
}

print("Tags: \(uniqueTags.sorted().joined(separator: ", "))")
print("Ada: \(counts["Ada"] ?? 0), TotalTags: \(uniqueTags.count)")
=== tests
output | Prints sorted tags and Ada count | Tags: cli, ios, swift\nAda: 2, TotalTags: 3
expr | Tracks 3 unique tags and Ada count 2 | $var("uniqueTags").length === 3 && $var("counts").Ada === 2
code | Uses Set() | /\bSet\s*\(/
code | Uses empty dictionary literal [:] | /\[:\]/
