---
title: Higher-Order Collection Methods
kind: theory_practice
xp: 15
---
=== theory
Swift arrays pair naturally with trailing closures:
- `.filter { $0 >= 70 }` keeps matching elements
- `.map { $0 + 5 }` transforms each element
- `.compactMap { $0 }` transforms and drops `nil` optionals
- `.reduce(0) { $0 + $1 }` folds elements into one value
- `.sorted()` sorts elements ascending, and `.forEach { ... }` iterates side effects
=== task
Given `let rawScores = [45, 82, 95, 60, 88]` and `let inputs: [Int?] = [10, nil, 25, nil, 5]`:
1. `let passing = rawScores.filter { $0 >= 70 }`
2. `let curved = passing.map { $0 + 5 }`
3. `let total = curved.reduce(0) { $0 + $1 }`
4. `let clean = inputs.compactMap { $0 }`
5. Print `"Passing: \(passing.count), Total: \(total), Clean: \(clean.count)"`.
=== hint
`passing` has 3 scores (`82, 95, 88`), `curved` adds 5 to each (`87, 100, 93`), and their sum is `280`.
=== starter
let rawScores = [45, 82, 95, 60, 88]
let inputs: [Int?] = [10, nil, 25, nil, 5]

// Compute passing, curved, total, clean and print the summary
=== solution
let rawScores = [45, 82, 95, 60, 88]
let inputs: [Int?] = [10, nil, 25, nil, 5]

let passing = rawScores.filter { $0 >= 70 }
let curved = passing.map { $0 + 5 }
let total = curved.reduce(0) { $0 + $1 }
let clean = inputs.compactMap { $0 }

print("Passing: \(passing.count), Total: \(total), Clean: \(clean.count)")
=== tests
output | Prints Passing: 3, Total: 280, Clean: 3 | Passing: 3, Total: 280, Clean: 3
expr | Computes total 280 and clean length 3 | $var("total") === 280 && $var("clean").length === 3
code | Uses filter | /\bfilter\b/
code | Uses map | /\bmap\b/
code | Uses reduce | /\breduce\b/
code | Uses compactMap | /\bcompactMap\b/
