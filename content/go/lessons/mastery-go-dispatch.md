---
title: Mastery: Generic Event Dispatcher
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine interfaces, type switches, and generic slice filtering into a flexible event dispatcher.
=== task
1. Define `type Event interface { Kind() string }`.
2. Define two structs implementing `Event`:
   - `Click{Target string}` -> `Kind()` returns `"click"`
   - `Login{User string}` -> `Kind()` returns `"login"`
3. Write a generic helper `func FilterBy[T any](items []T, keep func(T) bool) []T`.
4. Write `formatEvent(e Event) string` using a type switch `switch v := e.(type)`:
   - `Click` -> `fmt.Sprintf("click:%s", v.Target)`
   - `Login` -> `fmt.Sprintf("login:%s", v.User)`
   - `default` -> `"unknown"`
5. In `main()`:
   - Given `events := []Event{Login{"ada"}, Click{"save"}, Login{"grace"}}`, filter to only `"login"` events with `FilterBy(events, func(e Event) bool { return e.Kind() == "login" })`.
   - Print `formatEvent(e)` for each filtered event.
=== hint
Inside `FilterBy`, iterate `for _, item := range items` and `if keep(item) { out = append(out, item) }`.
=== starter
package main

import "fmt"

type Event interface {
  Kind() string
}

// Implement Click, Login, FilterBy[T any], and formatEvent

func main() {
  // Filter events where Kind() == "login" and print formatEvent(e)
}
=== solution
package main

import "fmt"

type Event interface {
  Kind() string
}

type Click struct {
  Target string
}

func (c Click) Kind() string { return "click" }

type Login struct {
  User string
}

func (l Login) Kind() string { return "login" }

func FilterBy[T any](items []T, keep func(T) bool) []T {
  out := []T{}
  for _, item := range items {
    if keep(item) {
      out = append(out, item)
    }
  }
  return out
}

func formatEvent(e Event) string {
  switch v := e.(type) {
  case Click:
    return fmt.Sprintf("click:%s", v.Target)
  case Login:
    return fmt.Sprintf("login:%s", v.User)
  default:
    return "unknown"
  }
}

func main() {
  events := []Event{
    Login{User: "ada"},
    Click{Target: "save"},
    Login{User: "grace"},
  }
  logins := FilterBy(events, func(e Event) bool {
    return e.Kind() == "login"
  })
  for _, e := range logins {
    fmt.Println(formatEvent(e))
  }
}
=== tests
output | Filters login events and formats via type switch | login:ada\nlogin:grace
code | Combines interface, generic FilterBy, and type switch | /type\s+Event\s+interface[\s\S]*func\s+FilterBy\s*\[\s*T\s+any\s*\][\s\S]*\.\(type\)/
