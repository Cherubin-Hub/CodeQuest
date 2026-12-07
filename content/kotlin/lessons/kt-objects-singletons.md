---
title: Object Declarations and Companions
kind: theory_practice
xp: 10
---
=== theory
Kotlin replaces `static` members with two clean constructs:
- `object AppConfig { ... }` declares a thread-safe **singleton** instance directly.
- `companion object { ... }` inside a class holds class-level constants and factory methods, accessed via `ClassName.member`.
=== task
1. Define singleton `object IdGenerator`:
   - `private var next = 1`
   - `fun nextId(): String` returning `"ID-${next++}"`
2. Define `class Ticket(val id: String, val title: String)`:
   - Add a `companion object` with `val DEFAULT_TITLE = "Untitled"` and `fun create(title: String = DEFAULT_TITLE): Ticket` that calls `IdGenerator.nextId()`.
3. In `main()`:
   - Create `val t1 = Ticket.create("Bug fix")` and `val t2 = Ticket.create()`.
   - Print `"${t1.id}: ${t1.title}"` and `"${t2.id}: ${t2.title}"`.
=== hint
Call `Ticket(IdGenerator.nextId(), title)` inside `companion object`'s `create` method.
=== starter
object IdGenerator {
  // Implement nextId()
}

class Ticket(val id: String, val title: String) {
  // Add companion object with DEFAULT_TITLE and create()
}

fun main() {
  val t1 = Ticket.create("Bug fix")
  val t2 = Ticket.create()
  println("${t1.id}: ${t1.title}")
  println("${t2.id}: ${t2.title}")
}
=== solution
object IdGenerator {
  private var next = 1
  fun nextId(): String = "ID-${next++}"
}

class Ticket(val id: String, val title: String) {
  companion object {
    val DEFAULT_TITLE = "Untitled"
    fun create(title: String = DEFAULT_TITLE): Ticket = Ticket(IdGenerator.nextId(), title)
  }
}

fun main() {
  val t1 = Ticket.create("Bug fix")
  val t2 = Ticket.create()
  println("${t1.id}: ${t1.title}")
  println("${t2.id}: ${t2.title}")
}
=== tests
output | Generates sequential IDs with singleton and companion factory | ID-1: Bug fix\nID-2: Untitled
code | Uses object singleton and companion object | /\bobject\s+IdGenerator\b[\s\S]*\bcompanion\s+object\b/
