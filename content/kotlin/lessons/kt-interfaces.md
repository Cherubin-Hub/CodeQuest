---
title: Interfaces and Default Methods
kind: theory_practice
xp: 10
---
=== theory
Kotlin **interfaces** define abstract contracts and can also provide **default method implementations**:
```kotlin
interface Printable {
  fun label(): String
  fun printLine() = println("> ${label()}")
}
```
A class implements one or more interfaces with `: InterfaceA, InterfaceB` and marks overridden members with `override`.
=== task
1. Define `interface Notifier`:
   - `fun channel(): String`
   - Default method `fun send(message: String): String = "[${channel()}] $message"`
2. Implement `class EmailNotifier(val address: String) : Notifier` overriding `channel()` to return `"EMAIL:$address"`.
3. Implement `class SmsNotifier(val phone: String) : Notifier` overriding `channel()` to return `"SMS:$phone"` and overriding `send(message: String)` to return `"[SMS:$phone] ${message.uppercase()}"`.
4. In `main()`, put both in `val notifiers: List<Notifier> = listOf(EmailNotifier("dev@cq.io"), SmsNotifier("555-0100"))` and print `n.send("Deploy complete")` for each.
=== hint
Notice `EmailNotifier` inherits the default `send(...)` from `Notifier`, while `SmsNotifier` overrides `send(...)`!
=== starter
interface Notifier {
  fun channel(): String
  fun send(message: String): String = "[${channel()}] $message"
}

// Implement EmailNotifier and SmsNotifier

fun main() {
  // Loop over listOf(EmailNotifier("dev@cq.io"), SmsNotifier("555-0100")) and print n.send("Deploy complete")
}
=== solution
interface Notifier {
  fun channel(): String
  fun send(message: String): String = "[${channel()}] $message"
}

class EmailNotifier(val address: String) : Notifier {
  override fun channel(): String = "EMAIL:$address"
}

class SmsNotifier(val phone: String) : Notifier {
  override fun channel(): String = "SMS:$phone"
  override fun send(message: String): String = "[SMS:$phone] ${message.uppercase()}"
}

fun main() {
  val notifiers: List<Notifier> = listOf(
    EmailNotifier("dev@cq.io"),
    SmsNotifier("555-0100")
  )
  for (n in notifiers) {
    println(n.send("Deploy complete"))
  }
}
=== tests
output | Polymorphically dispatches default and overridden send() | [EMAIL:dev@cq.io] Deploy complete\n[SMS:555-0100] DEPLOY COMPLETE
code | Defines interface Notifier with override classes | /\binterface\s+Notifier\b[\s\S]*\boverride\s+fun\s+channel\b/
