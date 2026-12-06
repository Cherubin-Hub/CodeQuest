---
title: Challenge: Resilient Async Sync
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite `Future`, `async`/`await`, `try`/`catch`, and `jsonDecode`/`jsonEncode` to build a **Resilient Async Sync** loader that skips malformed payloads without crashing.
=== task
1. Write `Future<int> parseBatch(List<String> payloads) async`:
   - Update top-level `validSum = 0` and `failedCount = 0`.
   - For each `raw` payload, `await Future.value(raw)`, then inside `try`:
     - `final data = jsonDecode(raw);`
     - `final amount = data['amount'];`
     - If `amount == null || amount <= 0`, `throw 'Invalid amount';`.
     - Add `amount` to `validSum`.
   - In `catch (e)`, increment `failedCount++`.
   - Return `validSum`.
2. In `Future<void> main() async`:
   - Run `await parseBatch(['{"amount":40}', 'bad-json', '{"amount":-5}', '{"amount":60}'])`.
   - Print `jsonEncode({'validSum': validSum, 'failedCount': failedCount})`.
=== hint
Notice `jsonDecode('bad-json')` throws an error caught by `catch (e)`!
=== starter
import 'dart:convert';

var validSum = 0;
var failedCount = 0;

Future<int> parseBatch(List<String> payloads) async {
  // Parse each payload inside try/catch, updating validSum and failedCount
  return 0;
}

Future<void> main() async {
  await parseBatch([
    '{"amount":40}',
    'bad-json',
    '{"amount":-5}',
    '{"amount":60}',
  ]);
  print(jsonEncode({'validSum': validSum, 'failedCount': failedCount}));
}
=== solution
import 'dart:convert';

var validSum = 0;
var failedCount = 0;

Future<int> parseBatch(List<String> payloads) async {
  validSum = 0;
  failedCount = 0;
  for (final raw in payloads) {
    await Future.value(raw);
    try {
      final data = jsonDecode(raw);
      final amount = data['amount'];
      if (amount == null || amount <= 0) {
        throw 'Invalid amount';
      }
      validSum += amount;
    } catch (e) {
      failedCount++;
    }
  }
  return validSum;
}

Future<void> main() async {
  await parseBatch([
    '{"amount":40}',
    'bad-json',
    '{"amount":-5}',
    '{"amount":60}',
  ]);
  print(jsonEncode({'validSum': validSum, 'failedCount': failedCount}));
}
=== tests
output | Prints JSON summary of valid sum and failed count | {"validSum":100,"failedCount":2}
expr | Top-level validSum and failedCount match expected values | $var('validSum') === 100 && $var('failedCount') === 2
code | Uses try/catch inside async function | /\basync\b[\s\S]*\btry\s*\{[\s\S]*\bcatch\s*\(/
