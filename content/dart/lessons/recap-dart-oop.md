---
title: Recap: Support Ticket Domain
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine enhanced `enum`s, classes, getters, mixins, and extensions into a clean **Support Ticket** domain model.
=== task
1. Define `enum Severity { low(1), high(5); final int level; const Severity(this.level); }`.
2. Define `mixin Slugify` with `String toSlug(String text) => text.trim().toLowerCase().replaceAll(' ', '-');`.
3. Define `class Ticket with Slugify`:
   - `final String subject;`
   - `final Severity severity;`
   - `bool closed;`
   - Constructor `Ticket(this.subject, this.severity, {this.closed = false});`
   - Getter `String get slug => toSlug(subject);`
   - Method `String badge() => '[${severity.name.toUpperCase()}:${severity.level}] $slug (${closed ? 'closed' : 'open'})';`
4. In `main()`:
   - Create `t = Ticket('Login Timeout', Severity.high);`
   - Store `ticketBadge = t.badge()` in top-level `var ticketBadge = '';` and print it.
=== hint
Remember `severity.name` gives `'high'`, and `severity.level` gives `5`.
=== starter
var ticketBadge = '';

// Define Severity, Slugify, and Ticket

void main() {
  final t = Ticket('Login Timeout', Severity.high);
  ticketBadge = t.badge();
  print(ticketBadge);
}
=== solution
var ticketBadge = '';

enum Severity {
  low(1),
  high(5);

  final int level;
  const Severity(this.level);
}

mixin Slugify {
  String toSlug(String text) => text.trim().toLowerCase().replaceAll(' ', '-');
}

class Ticket with Slugify {
  final String subject;
  final Severity severity;
  bool closed;

  Ticket(this.subject, this.severity, {this.closed = false});

  String get slug => toSlug(subject);

  String badge() =>
      '[${severity.name.toUpperCase()}:${severity.level}] ${this.slug} (${closed ? 'closed' : 'open'})';
}

void main() {
  final t = Ticket('Login Timeout', Severity.high);
  ticketBadge = t.badge();
  print(ticketBadge);
}
=== tests
output | Prints formatted ticket badge | [HIGH:5] login-timeout (open)
expr | Top-level ticketBadge matches formatted string | $var('ticketBadge') === '[HIGH:5] login-timeout (open)'
code | Combines enum, mixin, and getter | /\benum\s+Severity\b[\s\S]*\bmixin\s+Slugify\b[\s\S]*\bget\s+slug\b/
