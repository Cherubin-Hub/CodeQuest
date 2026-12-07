---
title: Abstract Classes and Template Methods
kind: theory_practice
xp: 10
---
=== theory
An `abstract class` cannot be instantiated directly. It can hold shared fields, constructors, concrete methods, and `abstract` methods that every concrete subclass must implement:
```java
abstract class Shape {
  abstract double area();
  String label() { return String.format("Area=%.1f", area()); }
}
```
=== task
1. Define `abstract class Shape`:
   - `protected final String name;` with constructor `Shape(String name)`
   - `public abstract double area();`
   - Concrete `public String describe()` returning `String.format("%s:%.1f", name, area())`.
2. Define `class Circle extends Shape`:
   - `private final double radius;`
   - Constructor `Circle(double radius)` calling `super("Circle")`
   - `@Override public double area()` returning `3.14 * radius * radius`
3. Define `class Box extends Shape` with `width`, `height`, calling `super("Box")`, and `area()` returning `width * height`.
4. In `main`, put both in `List<Shape> shapes = List.of(new Circle(2.0), new Box(3.0, 4.0));` and print `s.describe()` for each.
=== hint
Use `3.14 * radius * radius` in `Circle.area()` so `Circle(2.0)` yields `12.56` (`12.6` with `%.1f`).
=== starter
import java.util.List;

abstract class Shape {
  protected final String name;

  public Shape(String name) {
    this.name = name;
  }

  public abstract double area();

  public String describe() {
    return String.format("%s:%.1f", name, area());
  }
}

// Implement Circle and Box subclasses

public class Main {
  public static void main(String[] args) {
    // Create List<Shape> with Circle(2.0) and Box(3.0, 4.0) and print describe() for each
  }
}
=== solution
import java.util.List;

abstract class Shape {
  protected final String name;

  public Shape(String name) {
    this.name = name;
  }

  public abstract double area();

  public String describe() {
    return String.format("%s:%.1f", name, area());
  }
}

class Circle extends Shape {
  private final double radius;

  public Circle(double radius) {
    super("Circle");
    this.radius = radius;
  }

  @Override
  public double area() {
    return 3.14 * radius * radius;
  }
}

class Box extends Shape {
  private final double width;
  private final double height;

  public Box(double width, double height) {
    super("Box");
    this.width = width;
    this.height = height;
  }

  @Override
  public double area() {
    return width * height;
  }
}

public class Main {
  public static void main(String[] args) {
    List<Shape> shapes = List.of(new Circle(2.0), new Box(3.0, 4.0));
    for (Shape s : shapes) {
      System.out.println(s.describe());
    }
  }
}
=== tests
output | Prints formatted areas for Circle and Box | Circle:12.6\nBox:12.0
code | Uses abstract class, abstract method, and @Override | /\babstract\s+class\s+Shape\b[\s\S]*\babstract\s+double\s+area\s*\([\s\S]*@Override/