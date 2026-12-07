---
title: Reading a Sealed State Machine
kind: theory_practice
xp: 10
---
=== theory
Projects often isolate domain state and reducers in a dedicated file (`State.kt`) and drive transitions from `main.kt`. Read `State.kt` first to see which sealed variants and actions exist.
=== task
Read `State.kt`, then complete `main.kt`:
1. Start with `var state: PlayerState = PlayerState.Idle`.
2. Apply `Action.Play("Intro")` -> `Action.Pause` -> `Action.Stop` using `reduce(state, action)`.
3. After each transition, print `describe(state)`.
=== hint
Call `state = reduce(state, action)` for each action in `listOf(Action.Play("Intro"), Action.Pause, Action.Stop)`.
=== starter
==> State.kt <==
sealed class PlayerState {
  object Idle : PlayerState()
  data class Playing(val track: String) : PlayerState()
  data class Paused(val track: String) : PlayerState()
}

sealed class Action {
  data class Play(val track: String) : Action()
  object Pause : Action()
  object Stop : Action()
}

fun reduce(state: PlayerState, action: Action): PlayerState = when (action) {
  is Action.Play -> PlayerState.Playing(action.track)
  is Action.Pause -> if (state is PlayerState.Playing) PlayerState.Paused(state.track) else state
  is Action.Stop -> PlayerState.Idle
}

fun describe(state: PlayerState): String = when (state) {
  is PlayerState.Idle -> "Idle"
  is PlayerState.Playing -> "Playing: ${state.track}"
  is PlayerState.Paused -> "Paused: ${state.track}"
}

==> main.kt <==
fun main() {
  var state: PlayerState = PlayerState.Idle
  // Apply Play("Intro"), Pause, Stop and print describe(state) after each
}
=== solution
==> State.kt <==
sealed class PlayerState {
  object Idle : PlayerState()
  data class Playing(val track: String) : PlayerState()
  data class Paused(val track: String) : PlayerState()
}

sealed class Action {
  data class Play(val track: String) : Action()
  object Pause : Action()
  object Stop : Action()
}

fun reduce(state: PlayerState, action: Action): PlayerState = when (action) {
  is Action.Play -> PlayerState.Playing(action.track)
  is Action.Pause -> if (state is PlayerState.Playing) PlayerState.Paused(state.track) else state
  is Action.Stop -> PlayerState.Idle
}

fun describe(state: PlayerState): String = when (state) {
  is PlayerState.Idle -> "Idle"
  is PlayerState.Playing -> "Playing: ${state.track}"
  is PlayerState.Paused -> "Paused: ${state.track}"
}

==> main.kt <==
fun main() {
  var state: PlayerState = PlayerState.Idle
  val actions = listOf(Action.Play("Intro"), Action.Pause, Action.Stop)
  for (action in actions) {
    state = reduce(state, action)
    println(describe(state))
  }
}
=== tests
output | Prints Playing, Paused, and Idle states | Playing: Intro\nPaused: Intro\nIdle
code | Calls reduce and describe | /\breduce\s*\([\s\S]*\bdescribe\s*\(/
