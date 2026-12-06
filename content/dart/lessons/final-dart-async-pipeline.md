---
title: Challenge: Async Event Pipeline
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Stream` (`async*` + `yield`), `jsonDecode`, `try/catch` error isolation, and `Future` aggregation into an **Async Event Pipeline**.
=== task
1. Write `Stream<String> eventFeed() async*` that yields these 4 raw JSON payloads:
   - `'{"type":"sale","amount":30}'`
   - `'not-json'`
   - `'{"type":"refund","amount":10}'`
   - `'{"type":"sale","amount":45}'`
2. Write `Future<Map<String, int>> runPipeline(Stream<String> feed) async`:
   - Maintain `var sales = 0; var refunds = 0; var errors = 0;`
   - Iterate `for (final raw in feed)` and `await Future.value(raw);`
   - Inside `try`, `final evt = jsonDecode(raw);` and `switch (evt['type'])` (`'sale'` adds `evt['amount']` to `sales`, `'refund'` adds to `refunds`, `_` throws `'Unknown type'`).
   - In `catch (e)`, increment `errors++`.
   - Return `{'sales': sales, 'refunds': refunds, 'net': sales - refunds, 'errors': errors}`.
3. In `Future<void> main() async`:
   - Run `final summary = await runPipeline(eventFeed());`
   - Set top-level `var netRevenue = summary['net'];` and `var pipelineErrors = summary['errors'];`.
   - Print `jsonEncode(summary)`.
=== hint
Use `switch (evt['type'])` or `if / else if` inside `try` so `'not-json'` is counted in `errors` without aborting the stream.
=== starter
import 'dart:convert';

var netRevenue = 0;
var pipelineErrors = 0;

Stream<String> eventFeed() async* {
  yield '{"type":"sale","amount":30}';
  yield 'not-json';
  yield '{"type":"refund","amount":10}';
  yield '{"type":"sale","amount":45}';
}

Future<Map<String, int>> runPipeline(Stream<String> feed) async {
  // Process events, handle errors, and return summary map
  return {};
}

Future<void> main() async {
  final summary = await runPipeline(eventFeed());
  netRevenue = summary['net'] ?? 0;
  pipelineErrors = summary['errors'] ?? 0;
  print(jsonEncode(summary));
}
=== solution
import 'dart:convert';

var netRevenue = 0;
var pipelineErrors = 0;

Stream<String> eventFeed() async* {
  yield '{"type":"sale","amount":30}';
  yield 'not-json';
  yield '{"type":"refund","amount":10}';
  yield '{"type":"sale","amount":45}';
}

Future<Map<String, int>> runPipeline(Stream<String> feed) async {
  var sales = 0;
  var refunds = 0;
  var errors = 0;

  for (final raw in feed) {
    await Future.value(raw);
    try {
      final evt = jsonDecode(raw);
      final type = evt['type'];
      final amount = evt['amount'];
      if (type == 'sale') {
        sales += amount;
      } else if (type == 'refund') {
        refunds += amount;
      } else {
        throw 'Unknown type';
      }
    } catch (e) {
      errors++;
    }
  }

  return {
    'sales': sales,
    'refunds': refunds,
    'net': sales - refunds,
    'errors': errors,
  };
}

Future<void> main() async {
  final summary = await runPipeline(eventFeed());
  netRevenue = summary['net'] ?? 0;
  pipelineErrors = summary['errors'] ?? 0;
  print(jsonEncode(summary));
}
=== tests
output | Prints pipeline JSON summary with net 65 and 1 error | {"sales":75,"refunds":10,"net":65,"errors":1}
expr | Top-level netRevenue is 65 and pipelineErrors is 1 | $var('netRevenue') === 65 && $var('pipelineErrors') === 1
code | Uses async* stream and try/catch | /\basync\*[\s\S]*\btry\s*\{[\s\S]*\bcatch\s*\(/
