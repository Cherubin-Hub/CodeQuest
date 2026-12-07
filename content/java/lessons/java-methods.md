---
title: Methods, Overloading, and Recursion
kind: theory_practice
xp: 10
---
=== theory
Methods in Java have an explicit return type (or `void`) and typed parameters. **Method overloading** lets you define multiple methods with the same name and different parameter lists (arity or types). Methods can also call themselves (**recursion**):
```java
static int factorial(int n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}
```
=== task
Inside `Main`:
1. Write two overloaded `static String greet(...)` methods:
   - `static String greet(String name)` returning `"Hello, " + name + "!"`
   - `static String greet(String name, int times)` returning `greet(name)` repeated or formatted as `name + " x" + times`
2. Write recursive `static int factorial(int n)` returning `1` when `n <= 1`, else `n * factorial(n - 1)`.
3. In `main`, print `greet("Ada")`, `greet("Ada", 3)`, and `"5!=" + factorial(5)`.
=== hint
Define both `greet(String name)` and `greet(String name, int times)` inside `Main`.
=== starter
public class Main {
  // Implement overloaded greet(name) and greet(name, times), plus recursive factorial(n)

  public static void main(String[] args) {
    System.out.println(greet("Ada"));
    System.out.println(greet("Ada", 3));
    System.out.println("5!=" + factorial(5));
  }
}
=== solution
public class Main {
  static String greet(String name) {
    return "Hello, " + name + "!";
  }

  static String greet(String name, int times) {
    return name + " x" + times;
  }

  static int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
  }

  public static void main(String[] args) {
    System.out.println(greet("Ada"));
    System.out.println(greet("Ada", 3));
    System.out.println("5!=" + factorial(5));
  }
}
=== tests
output | Runs overloaded greet methods and recursive factorial | Hello, Ada!\nAda x3\n5!=120
expr | Overloads and factorial return expected values | $call("greet", "Kai") === "Hello, Kai!" && $call("greet", "Kai", 2) === "Kai x2" && $call("factorial", 4) === 24
code | Overloads greet and defines recursive factorial | /static\s+String\s+greet\s*\(\s*String\s+\w+\s*\)[\s\S]*static\s+String\s+greet\s*\(\s*String\s+\w+\s*,\s*int\s+\w+\s*\)[\s\S]*factorial\s*\(\s*n\s*-\s*1\s*\)/