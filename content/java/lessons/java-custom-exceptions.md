---
title: Custom Exception Subclasses
kind: theory_practice
xp: 10
---
=== theory
You can model domain-specific failures by creating a custom subclass of `Exception` or `RuntimeException` and passing the message up via `super(message)`:
```java
class InsufficientFundsException extends Exception {
  public InsufficientFundsException(String message) {
    super(message);
  }
}
```
=== task
1. Define `class DomainException extends Exception` with constructor `public DomainException(String message) { super(message); }`.
2. Define `class QuotaExceededException extends DomainException` with constructor `public QuotaExceededException(String message) { super(message); }`.
3. Write `static void reserve(int seats, int available) throws DomainException`:
   - If `seats <= 0`, `throw new DomainException("Invalid seats");`
   - If `seats > available`, `throw new QuotaExceededException("Only " + available + " left");`
4. In `main`, call `reserve(0, 5)` and `reserve(8, 5)`, catching `QuotaExceededException` before `DomainException`, and print `"Quota: " + e.getMessage()` / `"Domain: " + e.getMessage()`.
=== hint
Put the more specific `catch (QuotaExceededException e)` before `catch (DomainException e)` so it isn't shadowed by its parent class.
=== starter
// Define DomainException extends Exception and QuotaExceededException extends DomainException

public class Main {
  // Define static void reserve(int seats, int available) throws DomainException

  public static void main(String[] args) {
    // Call reserve(0, 5) and reserve(8, 5) inside try/catch blocks
  }
}
=== solution
class DomainException extends Exception {
  public DomainException(String message) {
    super(message);
  }
}

class QuotaExceededException extends DomainException {
  public QuotaExceededException(String message) {
    super(message);
  }
}

public class Main {
  static void reserve(int seats, int available) throws DomainException {
    if (seats <= 0) {
      throw new DomainException("Invalid seats");
    }
    if (seats > available) {
      throw new QuotaExceededException("Only " + available + " left");
    }
  }

  public static void main(String[] args) {
    for (int req : new int[]{0, 8}) {
      try {
        reserve(req, 5);
      } catch (QuotaExceededException e) {
        System.out.println("Quota: " + e.getMessage());
      } catch (DomainException e) {
        System.out.println("Domain: " + e.getMessage());
      }
    }
  }
}
=== tests
output | Catches specific QuotaExceededException and parent DomainException | Domain: Invalid seats\nQuota: Only 5 left
code | Extends Exception and chains super(message) | /\bclass\s+DomainException\s+extends\s+Exception\b[\s\S]*super\s*\(\s*message\s*\)[\s\S]*\bclass\s+QuotaExceededException\s+extends\s+DomainException\b/