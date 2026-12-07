---
title: Hello, Java
kind: theory_practice
xp: 10
---
=== theory
Every Java program starts executing inside `public static void main(String[] args)` inside a class matching the file name (here `Main`):
```java
public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, World!");
  }
}
```
Use `System.out.println(...)` to print a line with a newline, and `System.out.print(...)` to print without adding a newline. Every statement ends with `;`, and comments use `//` or `/* ... */`.
=== task
Inside `Main.main`, print two lines:
1. `Java Ready`
2. `Welcome to CodeQuest`
=== hint
Call `System.out.println("Java Ready");` on the first line inside `main` and `System.out.println("Welcome to CodeQuest");` on the second line.
=== starter
public class Main {
  public static void main(String[] args) {
    // Print the two welcome lines here
  }
}
=== solution
public class Main {
  public static void main(String[] args) {
    System.out.println("Java Ready");
    System.out.println("Welcome to CodeQuest");
  }
}
=== tests
output | Prints both welcome lines | Java Ready\nWelcome to CodeQuest
code | Uses System.out.println inside main | /public\s+static\s+void\s+main\s*\([^)]*\)[\s\S]*System\.out\.println\s*\(/