---
title: Challenge: Analytics Transformer
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite named parameters, higher-order functions (closures), and Iterable pipelines (`.where`, `.map`, `.fold`) into a reusable **Analytics Transformer**.
=== task
1. Write a closure factory `dynamic makeThresholdFilter(int minScore)` (or `makeThresholdFilter(int minScore)`) that returns `(int x) => x >= minScore`.
2. Write `Record summarizeEvents(List<int> values, {int minScore = 0})`:
   - Build `final keep = makeThresholdFilter(minScore);`
   - Filter `final filtered = values.where((v) => keep(v)).toList();`
   - If `filtered.isEmpty`, return `(count: 0, sum: 0, average: 0.0)`.
   - Otherwise compute `sum` via `.fold(0, (a, b) => a + b)` and return `(count: filtered.length, sum: sum, average: sum / filtered.length)`.
3. In `main()`, call `summarizeEvents([12, 40, 25, 60, 15], minScore: 20)`, store `summaryCount`, `summarySum` in top-level vars, and print `'Count: ${res.count}, Sum: ${res.sum}, Avg: ${res.average.toStringAsFixed(1)}'`.
=== hint
Notice `makeThresholdFilter` returns a closure capturing `minScore`!
=== starter
var summaryCount = 0;
var summarySum = 0;

// Implement makeThresholdFilter and summarizeEvents

void main() {
  final res = summarizeEvents([12, 40, 25, 60, 15], minScore: 20);
  summaryCount = res.count;
  summarySum = res.sum;
  print('Count: ${res.count}, Sum: ${res.sum}, Avg: ${res.average.toStringAsFixed(1)}');
}
=== solution
var summaryCount = 0;
var summarySum = 0;

dynamic makeThresholdFilter(int minScore) {
  return (int x) => x >= minScore;
}

Record summarizeEvents(
  List<int> values, {
  int minScore = 0,
}) {
  final keep = makeThresholdFilter(minScore);
  final filtered = values.where((v) => keep(v)).toList();
  if (filtered.isEmpty) {
    return (count: 0, sum: 0, average: 0.0);
  }
  final sum = filtered.fold(0, (a, b) => a + b);
  return (count: filtered.length, sum: sum, average: sum / filtered.length);
}

void main() {
  final res = summarizeEvents([12, 40, 25, 60, 15], minScore: 20);
  summaryCount = res.count;
  summarySum = res.sum;
  print('Count: ${res.count}, Sum: ${res.sum}, Avg: ${res.average.toStringAsFixed(1)}');
}
=== tests
output | Prints filtered count, sum, and average | Count: 3, Sum: 125, Avg: 41.7
expr | Top-level summaryCount and summarySum match | $var('summaryCount') === 3 && $var('summarySum') === 125
code | Returns a closure from makeThresholdFilter | /makeThresholdFilter[\s\S]*=>/
