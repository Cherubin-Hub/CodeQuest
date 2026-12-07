---
title: Mastery: Tagless FizzBuzz Engine
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `for`, tagless `switch`, `if` short-init, and `fmt.Sprintf` to classify numbers cleanly without nested `if/else` ladders.
=== task
1. Write `labelNum(n int) string` using a tagless `switch`:
   - `n%15 == 0` -> `"FizzBuzz"`
   - `n%3 == 0` -> `"Fizz"`
   - `n%5 == 0` -> `"Buzz"`
   - `default` -> `fmt.Sprintf("%d", n)`
2. In `main()`:
   - Loop `for i := 1; i <= 15; i++`:
   - Use `if i%4 == 0 { continue }` to skip multiples of `4` (`4`, `8`, `12` — note `12` would have been `"Fizz"`).
   - Print each remaining `labelNum(i)` on its own line.
=== hint
Put `case n%15 == 0:` first in the tagless `switch` so multiples of 15 don't match `n%3 == 0` first.
=== starter
package main

import "fmt"

func labelNum(n int) string {
  // Tagless switch for FizzBuzz, Fizz, Buzz, or fmt.Sprintf("%d", n)
  return ""
}

func main() {
  // Loop 1..15, skip multiples of 4, and print labelNum(i)
}
=== solution
package main

import "fmt"

func labelNum(n int) string {
  switch {
  case n%15 == 0:
    return "FizzBuzz"
  case n%3 == 0:
    return "Fizz"
  case n%5 == 0:
    return "Buzz"
  default:
    return fmt.Sprintf("%d", n)
  }
}

func main() {
  for i := 1; i <= 15; i++ {
    if i%4 == 0 {
      continue
    }
    fmt.Println(labelNum(i))
  }
}
=== tests
output | Prints FizzBuzz sequence skipping multiples of 4 | 1\n2\nFizz\nBuzz\nFizz\n7\nFizz\nBuzz\n11\n13\n14\nFizzBuzz
expr | labelNum handles 15, 9, 10, 7 | $call("labelNum", 15) === "FizzBuzz" && $call("labelNum", 9) === "Fizz" && $call("labelNum", 10) === "Buzz" && $call("labelNum", 7) === "7"
code | Uses tagless switch and continue | /\bswitch\s*\{[\s\S]*\bcontinue\b/
