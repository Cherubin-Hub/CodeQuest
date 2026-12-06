---
title: Inheritance, @override, and Mixins
kind: theory_practice
xp: 15
---
=== theory
Use `extends` for single inheritance (`@override`) and `mixin` + `with` to share reusable methods across unrelated classes:
```dart
mixin Timestamped {
  String stamp(String text) => '[LOG] $text';
}

class Notifier {
  String channel() => 'EMAIL';
  String send(String msg) => '${channel()}: $msg';
}

class AlertNotifier extends Notifier with Timestamped {
  @override
  String send(String msg) => stamp('${channel()}: $msg');
}
```
=== task
1. Define `mixin Taggable` with `String tag(String tagName, String text) => '[$tagName] $text';`.
2. Define base class `MessageSender`:
   - `String prefix() => 'MSG';`
   - `String format(String body) => '${prefix()}: $body';`
3. Define `class UrgentSender extends MessageSender with Taggable`:
   - `@override String format(String body)` returning `tag('URGENT', '${prefix()}: $body')`.
4. In `main()`, create `s = UrgentSender()` and print `s.format('Server restarted')`.
=== hint
Call the inherited `prefix()` method and wrap it with `tag('URGENT', ...)` from `Taggable`.
=== starter
// Define mixin Taggable, class MessageSender, and class UrgentSender

void main() {
  final s = UrgentSender();
  print(s.format('Server restarted'));
}
=== solution
mixin Taggable {
  String tag(String tagName, String text) => '[$tagName] $text';
}

class MessageSender {
  String prefix() => 'MSG';
  String format(String body) => '${prefix()}: $body';
}

class UrgentSender extends MessageSender with Taggable {
  @override
  String format(String body) => tag('URGENT', '${prefix()}: $body');
}

void main() {
  final s = UrgentSender();
  print(s.format('Server restarted'));
}
=== tests
output | Prints tagged urgent message via inheritance and mixin | [URGENT] MSG: Server restarted
code | Uses mixin, extends, with, and @override | /\bmixin\s+Taggable\b[\s\S]*\bextends\s+MessageSender\b[\s\S]*\bwith\s+Taggable\b[\s\S]*@override/
