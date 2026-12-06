---
title: Stateful Enums and Associated Payloads
kind: theory_practice
xp: 15
---
=== theory
Enums shine when modeling state machines (`idle`, `loading`, `loaded`, `failed`). In Swift, cases can conceptually carry per-case data (known as **associated values**, e.g. `case loaded(Int)` or `case failed(String)` matched via `case .loaded(let count):`).
In this sandbox, you pair an `enum` state tag (`LoadKind`) with optional payload fields on a `struct` (`LoadState`) and switch exhaustively over `kind`.
=== task
1. Define `enum LoadKind: String { case idle, loading, loaded, failed }`.
2. Define `struct LoadState` with `var kind: LoadKind`, `var count: Int?`, `var errorMsg: String?`, and `func describe() -> String`:
   - `switch kind`:
     - `.idle` → `"Idle"`
     - `.loading` → `"Loading..."`
     - `.loaded` → `"Loaded \(count ?? 0) items"`
     - `.failed` → `"Error: \(errorMsg ?? "unknown")"`
3. Create three states (`idle`, `loaded` with `count: 4`, `failed` with `errorMsg: "Timeout"`) and print `describe()` for each on its own line.
=== hint
Pass `nil` for unused optional payload fields when constructing `LoadState(...)`.
=== starter
enum LoadKind: String {
  case idle, loading, loaded, failed
}

struct LoadState {
  var kind: LoadKind
  var count: Int?
  var errorMsg: String?

  func describe() -> String {
    return ""
  }
}

let s1 = LoadState(kind: LoadKind.idle, count: nil, errorMsg: nil)
let s2 = LoadState(kind: LoadKind.loaded, count: 4, errorMsg: nil)
let s3 = LoadState(kind: LoadKind.failed, count: nil, errorMsg: "Timeout")
print(s1.describe())
print(s2.describe())
print(s3.describe())
=== solution
enum LoadKind: String {
  case idle, loading, loaded, failed
}

struct LoadState {
  var kind: LoadKind
  var count: Int?
  var errorMsg: String?

  func describe() -> String {
    switch kind {
    case .idle:
      return "Idle"
    case .loading:
      return "Loading..."
    case .loaded:
      return "Loaded \(count ?? 0) items"
    case .failed:
      return "Error: \(errorMsg ?? "unknown")"
    }
  }
}

let s1 = LoadState(kind: LoadKind.idle, count: nil, errorMsg: nil)
let s2 = LoadState(kind: LoadKind.loaded, count: 4, errorMsg: nil)
let s3 = LoadState(kind: LoadKind.failed, count: nil, errorMsg: "Timeout")
print(s1.describe())
print(s2.describe())
print(s3.describe())
=== tests
output | Prints Idle, Loaded 4 items, and Error: Timeout | Idle\nLoaded 4 items\nError: Timeout
code | Defines enum LoadKind | /\benum\s+LoadKind\b/
code | Switches over kind | /\bswitch\s+kind\b/
