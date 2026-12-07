---
title: Classes, Constructors, and this
kind: theory_practice
xp: 10
---
=== theory
A Java `class` bundles fields and methods. Constructors initialize objects and can delegate to another overloaded constructor using `this(...)` on the first line:
```java
class Book {
  String title;
  int pages;

  Book(String title) {
    this(title, 100);
  }

  Book(String title, int pages) {
    this.title = title;
    this.pages = pages;
  }
}
```
=== task
1. Define `class Rectangle`:
   - Fields `int width;` and `int height;`.
   - Single-arg constructor `Rectangle(int side)` delegating via `this(side, side);`.
   - Two-arg constructor `Rectangle(int width, int height)` assigning `this.width = width; this.height = height;`.
   - Method `int area()` returning `width * height`.
2. In `main`:
   - Create `Rectangle sq = new Rectangle(5);` and `Rectangle rect = new Rectangle(4, 7);`.
   - Print `"sq=" + sq.area() + " rect=" + rect.area()`.
=== hint
Use `this(side, side);` inside `Rectangle(int side)` so squares reuse the two-argument constructor.
=== starter
class Rectangle {
  int width;
  int height;

  // Add Rectangle(int side), Rectangle(int width, int height), and int area()
}

public class Main {
  public static void main(String[] args) {
    // Create sq(5) and rect(4, 7), then print their areas
  }
}
=== solution
class Rectangle {
  int width;
  int height;

  Rectangle(int side) {
    this(side, side);
  }

  Rectangle(int width, int height) {
    this.width = width;
    this.height = height;
  }

  int area() {
    return width * height;
  }
}

public class Main {
  public static void main(String[] args) {
    Rectangle sq = new Rectangle(5);
    Rectangle rect = new Rectangle(4, 7);
    System.out.println("sq=" + sq.area() + " rect=" + rect.area());
  }
}
=== tests
output | Prints areas for delegated square and rectangle constructors | sq=25 rect=28
code | Uses constructor delegation with this(...) and this.field | /this\s*\(\s*\w+\s*,\s*\w+\s*\)[\s\S]*this\.width/