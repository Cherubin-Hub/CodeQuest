---
title: Sealed Classes and Exhaustive when
kind: theory_practice
xp: 10
---
=== theory
A `sealed class` models a **closed set of states** where each variant can carry its own data (or be a singleton `object`):
```kotlin
sealed class LoadState {
  object Loading : LoadState()
  data class Ready(val items: List<String>) : LoadState()
  data class Failed(val reason: String) : LoadState()
}
```
Paired with `when (state)` and `is` smart casts, sealed hierarchies eliminate invalid states and messy boolean flags.
=== task
1. Define `sealed class LoadState`:
   - `object Loading : LoadState()`
   - `data class Ready(val items: List<String>) : LoadState()`
   - `data class Failed(val reason: String) : LoadState()`
2. Write `fun renderState(state: LoadState): String` using `when (state)`:
   - `is LoadState.Loading` -> `"Loading..."`
   - `is LoadState.Ready` -> `"Loaded ${state.items.size}: ${state.items.joinToString(",")}"`
   - `is LoadState.Failed` -> `"Error: ${state.reason}"`
3. In `main()`, print `renderState` for `LoadState.Loading`, `LoadState.Ready(listOf("A", "B"))`, and `LoadState.Failed("Timeout")`.
=== hint
Use `when (state) { is LoadState.Loading -> ... is LoadState.Ready -> ... is LoadState.Failed -> ... }`.
=== starter
sealed class LoadState {
  // Define Loading, Ready, Failed
}

fun renderState(state: LoadState): String {
  return ""
}

fun main() {
  println(renderState(LoadState.Loading))
  println(renderState(LoadState.Ready(listOf("A", "B"))))
  println(renderState(LoadState.Failed("Timeout")))
}
=== solution
sealed class LoadState {
  object Loading : LoadState()
  data class Ready(val items: List<String>) : LoadState()
  data class Failed(val reason: String) : LoadState()
}

fun renderState(state: LoadState): String = when (state) {
  is LoadState.Loading -> "Loading..."
  is LoadState.Ready -> "Loaded ${state.items.size}: ${state.items.joinToString(",")}"
  is LoadState.Failed -> "Error: ${state.reason}"
}

fun main() {
  println(renderState(LoadState.Loading))
  println(renderState(LoadState.Ready(listOf("A", "B"))))
  println(renderState(LoadState.Failed("Timeout")))
}
=== tests
output | Renders all three sealed LoadState branches | Loading...\nLoaded 2: A,B\nError: Timeout
code | Defines sealed class and matches with when | /\bsealed\s+class\s+LoadState\b[\s\S]*\bwhen\s*\(/
