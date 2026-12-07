---
title: Challenge: CLI Command Parser
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `strings.Fields`, `strconv.Atoi`, `switch`, maps, and `(string, error)` returns to interpret text commands.
=== task
1. Define `type Store struct { Counts map[string]int }` with `func NewStore() *Store` initializing `Counts: make(map[string]int)`.
2. Write `func (s *Store) Exec(line string) (string, error)`:
   - Split tokens with `parts := strings.Fields(line)`. If `len(parts) == 0`, return `"", errors.New("empty command")`.
   - Use `switch strings.ToUpper(parts[0])`:
     - `case "SET"`: requires `len(parts) == 3`; parse `n, err := strconv.Atoi(parts[2])`; if invalid return error; set `s.Counts[parts[1]] = n` and return `fmt.Sprintf("set %s=%d", parts[1], n), nil`.
     - `case "ADD"`: requires `len(parts) == 3`; parse `n`; add `s.Counts[parts[1]] += n` and return `fmt.Sprintf("add %s=%d", parts[1], s.Counts[parts[1]]), nil`.
     - `case "GET"`: requires `len(parts) == 2`; check `v, ok := s.Counts[parts[1]]`; if `!ok` return `"", errors.New("not found")`; return `fmt.Sprintf("%s=%d", parts[1], v), nil`.
     - `default`: return `"", errors.New("unknown command")`.
3. In `main()`:
   - Execute `"set apples 4"`, `"add apples 3"`, `"get apples"`, `"get pears"`, `"bad"`.
   - For each command, print `"ERR: " + err.Error()` if `err != nil`, otherwise print `out`.
=== hint
Use `strings.Fields(line)` so extra spaces are ignored cleanly, and `strings.ToUpper(parts[0])` to normalize commands.
=== starter
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

type Store struct {
  Counts map[string]int
}

func NewStore() *Store {
  return &Store{Counts: make(map[string]int)}
}

func (s *Store) Exec(line string) (string, error) {
  _ = errors.New
  _ = strconv.Atoi
  _ = strings.Fields
  return "", nil
}

func main() {
  s := NewStore()
  cmds := []string{"set apples 4", "add apples 3", "get apples", "get pears", "bad"}
  // Execute each command and print output or ERR
  _ = s
  _ = cmds
  _ = fmt.Println
}
=== solution
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

type Store struct {
  Counts map[string]int
}

func NewStore() *Store {
  return &Store{Counts: make(map[string]int)}
}

func (s *Store) Exec(line string) (string, error) {
  parts := strings.Fields(line)
  if len(parts) == 0 {
    return "", errors.New("empty command")
  }
  switch strings.ToUpper(parts[0]) {
  case "SET":
    if len(parts) != 3 {
      return "", errors.New("usage: SET key val")
    }
    n, err := strconv.Atoi(parts[2])
    if err != nil {
      return "", err
    }
    s.Counts[parts[1]] = n
    return fmt.Sprintf("set %s=%d", parts[1], n), nil
  case "ADD":
    if len(parts) != 3 {
      return "", errors.New("usage: ADD key val")
    }
    n, err := strconv.Atoi(parts[2])
    if err != nil {
      return "", err
    }
    s.Counts[parts[1]] += n
    return fmt.Sprintf("add %s=%d", parts[1], s.Counts[parts[1]]), nil
  case "GET":
    if len(parts) != 2 {
      return "", errors.New("usage: GET key")
    }
    v, ok := s.Counts[parts[1]]
    if !ok {
      return "", errors.New("not found")
    }
    return fmt.Sprintf("%s=%d", parts[1], v), nil
  default:
    return "", errors.New("unknown command")
  }
}

func main() {
  s := NewStore()
  cmds := []string{"set apples 4", "add apples 3", "get apples", "get pears", "bad"}
  for _, cmd := range cmds {
    if out, err := s.Exec(cmd); err != nil {
      fmt.Println("ERR:", err.Error())
    } else {
      fmt.Println(out)
    }
  }
}
=== tests
output | Executes SET, ADD, GET, and reports errors | set apples=4\nadd apples=7\napples=7\nERR: not found\nERR: unknown command
code | Uses strings.Fields, switch, strconv.Atoi, and comma-ok | /strings\.Fields[\s\S]*\bswitch\b[\s\S]*strconv\.Atoi[\s\S]*,\s*ok\s*:=\s*s\.Counts/
