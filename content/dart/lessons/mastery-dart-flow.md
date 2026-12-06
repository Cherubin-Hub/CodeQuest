---
title: Challenge: Access Gatekeeper
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine null safety (`??`, `?.`), conditionals, and Dart 3 `switch` expressions to build a clean **Access Gatekeeper**.
=== task
Implement `String gatekeep(String? role, {bool suspended = false})`:
1. If `suspended` is `true`, return `'Blocked'`.
2. Normalize `final r = (role ?? 'guest').trim().toLowerCase();`.
3. Use a `switch` expression on `r`:
   - `'admin'` => `'Full Access'`
   - `'editor'` => `'Write Access'`
   - `'viewer'` => `'Read Only'`
   - `_` => `'Guest Preview'`
4. In `main()`, assign top-level `var report = [gatekeep(' Admin '), gatekeep('editor', suspended: true), gatekeep(null)];` and print each entry on its own line.
=== hint
Keep `var report = <String>[];` at top level so tests can inspect it, then populate and print each item in `main()`.
=== starter
var report = <String>[];

String gatekeep(String? role, {bool suspended = false}) {
  // Implement gatekeep with null safety and switch expression
  return '';
}

void main() {
  report = [
    gatekeep(' Admin '),
    gatekeep('editor', suspended: true),
    gatekeep(null),
  ];
  for (final line in report) {
    print(line);
  }
}
=== solution
var report = <String>[];

String gatekeep(String? role, {bool suspended = false}) {
  if (suspended) return 'Blocked';
  final r = (role ?? 'guest').trim().toLowerCase();
  return switch (r) {
    'admin' => 'Full Access',
    'editor' => 'Write Access',
    'viewer' => 'Read Only',
    _ => 'Guest Preview',
  };
}

void main() {
  report = [
    gatekeep(' Admin '),
    gatekeep('editor', suspended: true),
    gatekeep(null),
  ];
  for (final line in report) {
    print(line);
  }
}
=== tests
output | Prints all three gatekeeper results | Full Access\nBlocked\nGuest Preview
expr | Top-level report stores exact evaluated roles | JSON.stringify($var('report')) === '["Full Access","Blocked","Guest Preview"]'
code | Uses switch expression | /\bswitch\s*\([^)]+\)\s*\{[\s\S]*=>/
