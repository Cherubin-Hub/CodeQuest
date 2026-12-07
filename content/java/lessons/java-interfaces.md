---
title: Interfaces and Default Methods
kind: theory_practice
xp: 10
---
=== theory
An `interface` defines a capability contract that classes adopt with `implements`. A class can implement multiple interfaces, and interfaces can provide shared `default` methods:
```java
interface Auditable {
  String id();
  default String auditTag() { return "[AUDIT:" + id() + "]"; }
}
```
=== task
1. Define `interface Identifiable`:
   - `String id();`
   - `default String tag() { return "#" + id(); }`
2. Define `interface Exportable`:
   - `String toCsv();`
3. Define `class Invoice implements Identifiable, Exportable`:
   - Fields `private final String code;` and `private final int cents;`
   - Constructor `Invoice(String code, int cents)`
   - Implement `id()` returning `code`, and `toCsv()` returning `tag() + "," + cents`.
4. In `main`:
   - Create `Invoice inv = new Invoice("INV-9", 2500);`.
   - Print `inv.tag()` and `inv.toCsv()`.
=== hint
`Invoice` inherits `tag()` automatically from `Identifiable` because it is a `default` method.
=== starter
interface Identifiable {
  String id();
  default String tag() { return "#" + id(); }
}

interface Exportable {
  String toCsv();
}

// Implement class Invoice implements Identifiable, Exportable

public class Main {
  public static void main(String[] args) {
    // Create Invoice("INV-9", 2500) and print tag() and toCsv()
  }
}
=== solution
interface Identifiable {
  String id();
  default String tag() { return "#" + id(); }
}

interface Exportable {
  String toCsv();
}

class Invoice implements Identifiable, Exportable {
  private final String code;
  private final int cents;

  public Invoice(String code, int cents) {
    this.code = code;
    this.cents = cents;
  }

  @Override
  public String id() {
    return code;
  }

  @Override
  public String toCsv() {
    return tag() + "," + cents;
  }
}

public class Main {
  public static void main(String[] args) {
    Invoice inv = new Invoice("INV-9", 2500);
    System.out.println(inv.tag());
    System.out.println(inv.toCsv());
  }
}
=== tests
output | Prints default interface method tag() and toCsv() | #INV-9\n#INV-9,2500
code | Implements multiple interfaces with a default method | /\bdefault\s+String\s+tag\b[\s\S]*\bimplements\s+Identifiable\s*,\s*Exportable/