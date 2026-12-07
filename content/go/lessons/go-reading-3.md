---
title: Reading Interfaces and Parsers Across Files
kind: theory_practice
xp: 10
---
=== theory
Larger Go codebases separate interface contracts (`models.go`), parsing helpers (`parser.go`), and entry logic (`main.go`). Follow the interface signatures first to see how concrete structs plug into shared functions.
=== task
Read `models.go` and `main.go`, then complete `main.go`:
1. Parse `raw := []string{"metric:cpu:88", "alert:disk:full", "bad"}` using `ParseRecord(line)` from `models.go`.
2. If `err != nil`, print `"skip: " + err.Error()`.
3. Otherwise append `rec` (`Record` interface) to `records`.
4. After the loop, call `RenderAll(records)` to print each formatted record.
=== hint
`ParseRecord` returns `(Record, error)` — check `if rec, err := ParseRecord(line); err != nil` inside your `for _, line := range raw` loop!
=== starter
==> models.go <==
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

type Record interface {
  Format() string
}

type Metric struct {
  Name  string
  Value int
}

func (m Metric) Format() string {
  return fmt.Sprintf("METRIC %s=%d", m.Name, m.Value)
}

type Alert struct {
  Source string
  Level  string
}

func (a Alert) Format() string {
  return fmt.Sprintf("ALERT [%s] %s", a.Source, a.Level)
}

func ParseRecord(line string) (Record, error) {
  parts := strings.Split(strings.TrimSpace(line), ":")
  if len(parts) != 3 {
    return nil, errors.New("malformed record")
  }
  switch parts[0] {
  case "metric":
    v, err := strconv.Atoi(parts[2])
    if err != nil {
      return nil, err
    }
    return Metric{Name: parts[1], Value: v}, nil
  case "alert":
    return Alert{Source: parts[1], Level: parts[2]}, nil
  default:
    return nil, errors.New("unknown kind")
  }
}

func RenderAll(recs []Record) {
  for _, r := range recs {
    fmt.Println(r.Format())
  }
}

==> main.go <==
package main

import "fmt"

func main() {
  raw := []string{"metric:cpu:88", "alert:disk:full", "bad"}
  records := []Record{}
  // Parse raw lines with ParseRecord, log errors with "skip:", then call RenderAll(records)
  _ = raw
  _ = records
  _ = fmt.Println
}
=== solution
==> models.go <==
package main

import (
  "errors"
  "fmt"
  "strconv"
  "strings"
)

type Record interface {
  Format() string
}

type Metric struct {
  Name  string
  Value int
}

func (m Metric) Format() string {
  return fmt.Sprintf("METRIC %s=%d", m.Name, m.Value)
}

type Alert struct {
  Source string
  Level  string
}

func (a Alert) Format() string {
  return fmt.Sprintf("ALERT [%s] %s", a.Source, a.Level)
}

func ParseRecord(line string) (Record, error) {
  parts := strings.Split(strings.TrimSpace(line), ":")
  if len(parts) != 3 {
    return nil, errors.New("malformed record")
  }
  switch parts[0] {
  case "metric":
    v, err := strconv.Atoi(parts[2])
    if err != nil {
      return nil, err
    }
    return Metric{Name: parts[1], Value: v}, nil
  case "alert":
    return Alert{Source: parts[1], Level: parts[2]}, nil
  default:
    return nil, errors.New("unknown kind")
  }
}

func RenderAll(recs []Record) {
  for _, r := range recs {
    fmt.Println(r.Format())
  }
}

==> main.go <==
package main

import "fmt"

func main() {
  raw := []string{"metric:cpu:88", "alert:disk:full", "bad"}
  records := []Record{}
  for _, line := range raw {
    if rec, err := ParseRecord(line); err != nil {
      fmt.Println("skip:", err.Error())
    } else {
      records = append(records, rec)
    }
  }
  RenderAll(records)
}
=== tests
output | Skips malformed record and renders Metric and Alert | skip: malformed record\nMETRIC cpu=88\nALERT [disk] full
code | Calls ParseRecord and RenderAll from models.go | /ParseRecord\s*\([\s\S]*RenderAll\s*\(/
