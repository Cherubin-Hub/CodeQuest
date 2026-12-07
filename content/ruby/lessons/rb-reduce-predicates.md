---
title: reduce, Predicates, and group_by
kind: theory_practice
xp: 10
---
=== theory
Beyond transforming arrays, `Enumerable` lets you fold, test, and group data:
- `.reduce(init) { |acc, x| ... }` / `.inject`: fold elements into one value (or shorthand `.reduce(:+)`)
- `.any?`, `.all?`, `.none?`: predicate checks returning `true` or `false`
- `.count { |x| ... }`: count matching elements
- `.group_by { |x| ... }`: return a Hash mapping each key to an array of matching items
```ruby
words = %w[ant bat apple]
words.group_by { |w| w[0] }   # { "a" => ["ant", "apple"], "b" => ["bat"] }
```
=== task
Given `events = [{ kind: :ok, ms: 20 }, { kind: :err, ms: 50 }, { kind: :ok, ms: 30 }]`:
1. Compute `total_ms = events.reduce(0) { |sum, e| sum + e[:ms] }`.
2. Compute `has_err = events.any? { |e| e[:kind] == :err }`, `all_fast = events.all? { |e| e[:ms] < 100 }`, `no_zero = events.none? { |e| e[:ms] == 0 }`.
3. Count `:ok` events into `ok_count = events.count { |e| e[:kind] == :ok }`.
4. Group by `:kind` into `grouped = events.group_by { |e| e[:kind] }`.
5. Print `"Total=#{total_ms} Flags=#{has_err},#{all_fast},#{no_zero} Ok=#{ok_count} ErrCount=#{grouped[:err].size}"`.
=== hint
Pass `0` as the initial accumulator to `.reduce(0) { |sum, e| sum + e[:ms] }`.
=== starter
events = [
  { kind: :ok, ms: 20 },
  { kind: :err, ms: 50 },
  { kind: :ok, ms: 30 }
]
# Compute total_ms, predicates, ok_count, grouped, and print the summary
=== solution
events = [
  { kind: :ok, ms: 20 },
  { kind: :err, ms: 50 },
  { kind: :ok, ms: 30 }
]

total_ms = events.reduce(0) { |sum, e| sum + e[:ms] }
has_err = events.any? { |e| e[:kind] == :err }
all_fast = events.all? { |e| e[:ms] < 100 }
no_zero = events.none? { |e| e[:ms] == 0 }
ok_count = events.count { |e| e[:kind] == :ok }
grouped = events.group_by { |e| e[:kind] }

puts "Total=#{total_ms} Flags=#{has_err},#{all_fast},#{no_zero} Ok=#{ok_count} ErrCount=#{grouped[:err].size}"
=== tests
output | Prints reduce total, predicate flags, count, and grouped size | Total=100 Flags=true,true,true Ok=2 ErrCount=1
expr | Computes total_ms=100 and ok_count=2 | $var("total_ms") === 100 && $var("ok_count") === 2
code | Uses reduce, any?, all?, none?, count, and group_by | /\.reduce\b[\s\S]*\.any\?[\s\S]*\.all\?[\s\S]*\.none\?[\s\S]*\.count\b[\s\S]*\.group_by\b/
