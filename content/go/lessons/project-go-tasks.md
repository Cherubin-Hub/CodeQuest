---
title: Final Project: Task Engine Package
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Go Fundamentals** into a multi-file **Task Engine Package** across three `.go` files in `package main`:
- `models.go`: `Priority` (`const` + `iota`), `Status` constants, `Summarizer` interface, and `Task` struct with `IsDone()` and `Summary()`.
- `store.go`: `TaskStore` struct using slices and a lookup map, pointer receivers (`Add`, `Start`, `Complete`, `Pending`, `Report`), and `errors.New`.
- `main.go`: Orchestrates task creation, `if err := ...; err != nil` error checks, `defer` completion banner, status transitions, and final reporting.
=== task
Complete the three Go files:
1. `models.go`:
   - `const` block with `iota`: `PriorityLow = iota + 1` (`1`), `PriorityMedium` (`2`), `PriorityHigh` (`3`).
   - `const` status strings: `StatusTodo = "todo"`, `StatusInProgress = "in_progress"`, `StatusDone = "done"`.
   - `type Summarizer interface { Summary() string }`.
   - `type Task struct { ID int; Title string; Priority int; Status string }`:
     - `func (t Task) IsDone() bool` returning `t.Status == StatusDone`.
     - `func (t Task) Summary() string` returning `fmt.Sprintf("[#%d] %s (P%d) - %s", t.ID, t.Title, t.Priority, t.Status)`.
2. `store.go`:
   - `type TaskStore struct { Tasks []*Task; byID map[int]*Task; nextID int }`.
   - `func NewTaskStore() *TaskStore` initializing `Tasks: []*Task{}`, `byID: make(map[int]*Task)`, `nextID: 1`.
   - `func (s *TaskStore) Add(title string, priority int) (*Task, error)`:
     - Trim `title` with `strings.TrimSpace(title)`; if empty, return `nil, errors.New("title cannot be empty")`.
     - Create `t := &Task{ID: s.nextID, Title: clean, Priority: priority, Status: StatusTodo}`, increment `s.nextID++`, append to `s.Tasks`, store `s.byID[t.ID] = t`, and return `t, nil`.
   - `func (s *TaskStore) Start(id int) error` and `func (s *TaskStore) Complete(id int) error`:
     - Look up `t, ok := s.byID[id]`; if `!ok`, return `errors.New("task not found")`.
     - Update `t.Status` to `StatusInProgress` or `StatusDone` and return `nil`.
   - `func (s *TaskStore) Pending() []*Task` returning all tasks where `!t.IsDone()`.
   - `func (s *TaskStore) Report() string` returning `fmt.Sprintf("Total: %d, Pending: %d", len(s.Tasks), len(s.Pending()))`.
3. `main.go`:
   - Use package-level `var store = NewTaskStore()`.
   - Inside `func main()`:
     - Defer `fmt.Println("Engine shutdown")`.
     - Add `"Design schema"` (`PriorityHigh`), `"Write parser"` (`PriorityMedium`), and `"Polish docs"` (`PriorityLow`).
     - Call `if _, err := store.Add("   ", PriorityMedium); err != nil { fmt.Println("Caught:", err) }`.
     - Call `store.Start(2)` and `store.Complete(1)`.
     - Print `store.Report()`, then loop over `store.Tasks` and print each `task.Summary()` via `var item Summarizer = task`.
=== hint
Storing `*Task` pointers in both `s.Tasks` and `s.byID` means `t.Status = StatusDone` updates the task everywhere without copying!
=== starter
==> main.go <==
package main

import "fmt"

var store = NewTaskStore()

func main() {
  // Defer shutdown line, add 3 tasks, catch empty title error, start #2, complete #1, print report & summaries
  _ = store
  _ = fmt.Println
}

==> models.go <==
package main

import "fmt"

const (
  PriorityLow = iota + 1
  PriorityMedium
  PriorityHigh
)

const (
  StatusTodo       = "todo"
  StatusInProgress = "in_progress"
  StatusDone       = "done"
)

type Summarizer interface {
  Summary() string
}

// Define Task struct with IsDone() and Summary()

==> store.go <==
package main

import (
  "errors"
  "fmt"
  "strings"
)

type TaskStore struct {
  Tasks  []*Task
  byID   map[int]*Task
  nextID int
}

func NewTaskStore() *TaskStore {
  return &TaskStore{
    Tasks:  []*Task{},
    byID:   make(map[int]*Task),
    nextID: 1,
  }
}

// Implement Add, Start, Complete, Pending, and Report on *TaskStore
=== solution
==> main.go <==
package main

import "fmt"

var store = NewTaskStore()

func main() {
  defer fmt.Println("Engine shutdown")

  store.Add("Design schema", PriorityHigh)
  store.Add("Write parser", PriorityMedium)
  store.Add("Polish docs", PriorityLow)

  if _, err := store.Add("   ", PriorityMedium); err != nil {
    fmt.Println("Caught:", err)
  }

  store.Start(2)
  store.Complete(1)

  fmt.Println(store.Report())
  for _, task := range store.Tasks {
    var item Summarizer = task
    fmt.Println(item.Summary())
  }
}

==> models.go <==
package main

import "fmt"

const (
  PriorityLow = iota + 1
  PriorityMedium
  PriorityHigh
)

const (
  StatusTodo       = "todo"
  StatusInProgress = "in_progress"
  StatusDone       = "done"
)

type Summarizer interface {
  Summary() string
}

type Task struct {
  ID       int
  Title    string
  Priority int
  Status   string
}

func (t Task) IsDone() bool {
  return t.Status == StatusDone
}

func (t Task) Summary() string {
  return fmt.Sprintf("[#%d] %s (P%d) - %s", t.ID, t.Title, t.Priority, t.Status)
}

==> store.go <==
package main

import (
  "errors"
  "fmt"
  "strings"
)

type TaskStore struct {
  Tasks  []*Task
  byID   map[int]*Task
  nextID int
}

func NewTaskStore() *TaskStore {
  return &TaskStore{
    Tasks:  []*Task{},
    byID:   make(map[int]*Task),
    nextID: 1,
  }
}

func (s *TaskStore) Add(title string, priority int) (*Task, error) {
  clean := strings.TrimSpace(title)
  if clean == "" {
    return nil, errors.New("title cannot be empty")
  }
  t := &Task{
    ID:       s.nextID,
    Title:    clean,
    Priority: priority,
    Status:   StatusTodo,
  }
  s.nextID++
  s.Tasks = append(s.Tasks, t)
  s.byID[t.ID] = t
  return t, nil
}

func (s *TaskStore) Start(id int) error {
  t, ok := s.byID[id]
  if !ok {
    return errors.New("task not found")
  }
  t.Status = StatusInProgress
  return nil
}

func (s *TaskStore) Complete(id int) error {
  t, ok := s.byID[id]
  if !ok {
    return errors.New("task not found")
  }
  t.Status = StatusDone
  return nil
}

func (s *TaskStore) Pending() []*Task {
  out := []*Task{}
  for _, t := range s.Tasks {
    if !t.IsDone() {
      out = append(out, t)
    }
  }
  return out
}

func (s *TaskStore) Report() string {
  return fmt.Sprintf("Total: %d, Pending: %d", len(s.Tasks), len(s.Pending()))
}
=== tests
output | Catches empty title, updates statuses, prints report, and runs deferred shutdown | Caught: title cannot be empty\nTotal: 3, Pending: 2\n[#1] Design schema (P3) - done\n[#2] Write parser (P2) - in_progress\n[#3] Polish docs (P1) - todo\nEngine shutdown
expr | Stores 3 tasks with expected statuses | $var("store").Tasks.length === 3 && $var("store").Tasks[0].Status === "done" && $var("store").Tasks[1].Status === "in_progress"
code | Defines interface Summarizer and Task struct | /type\s+Summarizer\s+interface[\s\S]*type\s+Task\s+struct/
code | Uses pointer receivers and errors.New | /func\s*\(\s*s\s+\*TaskStore\s*\)\s*Add[\s\S]*errors\.New/
code | Uses defer in main | /\bdefer\b/
