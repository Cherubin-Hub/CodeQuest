---
title: Challenge: Log Analytics Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Enumerable` chaining (`select`, `map`, `&:method`, `group_by`, `reduce`, `sort_by`, and predicates) to turn raw log lines into an analytics summary.
=== task
Given:
```ruby
logs = [
  "WARN:auth:120",
  "INFO:api:40",
  "ERR:db:210",
  "INFO:api:60",
  "ERR:auth:180"
]
```
Write `def analyze_logs(lines)`:
1. Parse each line (`line.split(":")`) into `{ level: parts[0].to_sym, service: parts[1], ms: parts[2].to_i }`.
2. Keep only entries where `ms >= 50` using `.select`.
3. Sort kept entries by `:ms` descending (`sort_by { |e| -e[:ms] }`).
4. Group kept entries by `:level` using `.group_by`.
5. Compute `total_slow_ms = kept.map { |e| e[:ms] }.reduce(0, :+)` (or `.reduce(0) { ... }`).
6. Check `has_db_err = kept.any? { |e| e[:level] == :ERR && e[:service] == "db" }`.
7. Return `{ slow_count: kept.size, total_slow_ms: total_slow_ms, top_service: sorted.first[:service], err_count: grouped.fetch(:ERR, []).size, has_db_err: has_db_err }`.
8. Call `report = analyze_logs(logs)` and print `"Slow=#{report[:slow_count]} Total=#{report[:total_slow_ms]} Top=#{report[:top_service]} Errs=#{report[:err_count]} DbErr=#{report[:has_db_err]}"`.
=== hint
Notice `"INFO:api:40"` has `ms = 40 < 50`, so it is filtered out by `.select { |e| e[:ms] >= 50 }`.
=== starter
logs = [
  "WARN:auth:120",
  "INFO:api:40",
  "ERR:db:210",
  "INFO:api:60",
  "ERR:auth:180"
]

def analyze_logs(lines)
  # Parse, select ms >= 50, sort_by, group_by, reduce, and return summary hash
end

report = analyze_logs(logs)
# Print Slow, Total, Top, Errs, DbErr
=== solution
logs = [
  "WARN:auth:120",
  "INFO:api:40",
  "ERR:db:210",
  "INFO:api:60",
  "ERR:auth:180"
]

def analyze_logs(lines)
  parsed = lines.map do |line|
    parts = line.split(":")
    { level: parts[0].to_sym, service: parts[1], ms: parts[2].to_i }
  end

  kept = parsed.select { |e| e[:ms] >= 50 }
  sorted = kept.sort_by { |e| -e[:ms] }
  grouped = kept.group_by { |e| e[:level] }
  total_slow_ms = kept.map { |e| e[:ms] }.reduce(0, :+)
  has_db_err = kept.any? { |e| e[:level] == :ERR && e[:service] == "db" }

  {
    slow_count: kept.size,
    total_slow_ms: total_slow_ms,
    top_service: sorted.first[:service],
    err_count: grouped.fetch(:ERR, []).size,
    has_db_err: has_db_err
  }
end

report = analyze_logs(logs)
puts "Slow=#{report[:slow_count]} Total=#{report[:total_slow_ms]} Top=#{report[:top_service]} Errs=#{report[:err_count]} DbErr=#{report[:has_db_err]}"
=== tests
output | Prints slow log analytics report | Slow=4 Total=570 Top=db Errs=2 DbErr=true
expr | Analyzes custom log batches accurately | $call("analyze_logs", ["ERR:cache:90", "INFO:web:10"]).total_slow_ms === 90
code | Uses select, sort_by, group_by, and reduce | /\.select\b[\s\S]*\.sort_by\b[\s\S]*\.group_by\b[\s\S]*\.reduce\b/
