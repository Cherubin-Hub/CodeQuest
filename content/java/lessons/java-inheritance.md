---
title: Inheritance, super, and @Override
kind: theory_practice
xp: 10
---
=== theory
A subclass inherits fields and methods from a parent class using `extends`. Call `super(...)` on the first line of the subclass constructor to initialize the parent, use `@Override` when replacing a method, and invoke `super.method()` to extend parent behavior:
```java
class Animal {
  protected String name;
  Animal(String name) { this.name = name; }
  String describe() { return "Animal:" + name; }
}
```
=== task
1. Create `class Employee`:
   - `protected final String name;` and `protected final int basePay;`
   - Constructor `Employee(String name, int basePay)`
   - `public int totalPay()` returning `basePay`
   - `public String summary()` returning `name + ":$" + totalPay()`
2. Create `class Manager extends Employee`:
   - `private final int bonus;`
   - Constructor `Manager(String name, int basePay, int bonus)` calling `super(name, basePay);`
   - `@Override public int totalPay()` returning `super.totalPay() + bonus`
3. In `main`:
   - Store `Employee e = new Employee("Kai", 4000);` and `Employee m = new Manager("Ada", 5000, 1500);` (polymorphism!).
   - Print `e.summary()` and `m.summary()`.
=== hint
Inside `Manager.totalPay()`, call `super.totalPay() + bonus` so polymorphic calls to `m.summary()` pick up the overridden `totalPay()`.
=== starter
class Employee {
  protected final String name;
  protected final int basePay;

  public Employee(String name, int basePay) {
    this.name = name;
    this.basePay = basePay;
  }

  public int totalPay() {
    return basePay;
  }

  public String summary() {
    return name + ":$" + totalPay();
  }
}

// Implement class Manager extends Employee

public class Main {
  public static void main(String[] args) {
    // Create Employee and Manager (typed as Employee) and print summary() for both
  }
}
=== solution
class Employee {
  protected final String name;
  protected final int basePay;

  public Employee(String name, int basePay) {
    this.name = name;
    this.basePay = basePay;
  }

  public int totalPay() {
    return basePay;
  }

  public String summary() {
    return name + ":$" + totalPay();
  }
}

class Manager extends Employee {
  private final int bonus;

  public Manager(String name, int basePay, int bonus) {
    super(name, basePay);
    this.bonus = bonus;
  }

  @Override
  public int totalPay() {
    return super.totalPay() + bonus;
  }
}

public class Main {
  public static void main(String[] args) {
    Employee e = new Employee("Kai", 4000);
    Employee m = new Manager("Ada", 5000, 1500);
    System.out.println(e.summary());
    System.out.println(m.summary());
  }
}
=== tests
output | Polymorphically invokes overridden totalPay via summary | Kai:$4000\nAda:$6500
code | Uses extends, super(...), super.totalPay(), and @Override | /\bextends\s+Employee\b[\s\S]*super\s*\([\s\S]*@Override[\s\S]*super\.totalPay\s*\(/