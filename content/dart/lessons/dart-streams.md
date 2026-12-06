---
title: Streams and async* Generators
kind: theory_practice
xp: 15
---
=== theory
While a `Future` delivers one value, a **`Stream`** delivers a sequence of values over time.
Create a stream with an `async*` generator and `yield`, or from a list via `Stream.fromIterable(...)`:
```dart
Stream<int> countByTen(int steps) async* {
  for (var i = 1; i <= steps; i++) {
    yield i * 10;
  }
}
```
Consume stream events cleanly with a `for-in` loop over the stream.
=== task
1. Write `Stream<int> generateTicks(int count) async*` that yields `i * 5` for `i = 1..count`.
2. In `Future<void> main() async`:
   - Collect values from `generateTicks(4)` into `final ticks = <int>[];` using `for (final t in generateTicks(4))`.
   - Also iterate `Stream.fromIterable(['start', 'end'])` and collect into `tags`.
   - Print `'Ticks: ${ticks.join(', ')}'` and `'Tags: ${tags.join('->')}'`.
=== hint
Use `async*` and `yield i * 5;` inside `generateTicks`.
=== starter
// Define Stream<int> generateTicks(int count) async*

Future<void> main() async {
  final ticks = <int>[];
  final tags = <String>[];
  // Collect from generateTicks(4) and Stream.fromIterable(['start', 'end'])
  print('Ticks: ${ticks.join(', ')}');
  print('Tags: ${tags.join('->')}');
}
=== solution
Stream<int> generateTicks(int count) async* {
  for (var i = 1; i <= count; i++) {
    yield i * 5;
  }
}

Future<void> main() async {
  final ticks = <int>[];
  for (final t in generateTicks(4)) {
    ticks.add(t);
  }
  final tags = <String>[];
  for (final tag in Stream.fromIterable(['start', 'end'])) {
    tags.add(tag);
  }
  print('Ticks: ${ticks.join(', ')}');
  print('Tags: ${tags.join('->')}');
}
=== tests
output | Prints streamed ticks and tags | Ticks: 5, 10, 15, 20\nTags: start->end
code | Uses async* generator and yield | /\basync\*\s*\{[\s\S]*\byield\b/
code | Uses Stream.fromIterable | /Stream\.fromIterable\s*\(/
