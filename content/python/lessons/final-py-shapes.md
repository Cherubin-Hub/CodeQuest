---
title: Final: Shape Library
kind: mastery
xp: 40
gems: 10
---
=== theory
A board game studio cuts its tiles from wood: round tokens, rectangular cards and square boards. They need a little shape library to price the wood, and every shape must answer the same two questions: how much area, and how long is the edge?

That's a job for an **abstract base class**. It promises that every shape has `area()` and `perimeter()`, shares the code all shapes have in common, and refuses to be created on its own. Add `__lt__` and the whole collection sorts itself.
=== task
1. Write an abstract class `Shape` (inherit from `ABC`) with:
   - abstract methods `area(self)` and `perimeter(self)`,
   - `describe(self)` returning `<class name>: area <area>, perimeter <perimeter>`, both with 2 decimals. Get the class name with `type(self).__name__`.
   - `__lt__(self, other)`: a shape is "less than" another when its area is smaller.
2. Write the subclasses:
   - `Circle(radius)`: area `math.pi * radius ** 2`, perimeter `2 * math.pi * radius`.
   - `Rectangle(width, height)`: area `width * height`, perimeter `2 * (width + height)`.
   - `Square(side)`: a subclass of `Rectangle` whose width and height are both `side`. Use `super().__init__()`.
3. Uncomment the program. It prints the shapes from smallest to largest, then the largest one and the total area.

Expected output:

```
Circle: area 0.79, perimeter 3.14
Circle: area 7.07, perimeter 9.42
Square: area 9.00, perimeter 12.00
Rectangle: area 10.00, perimeter 13.00
Largest: Rectangle: area 10.00, perimeter 13.00
Total area: 26.85
```
=== hint
`Square` needs only an `__init__` that calls `super().__init__(side, side)`. It inherits `area()` and `perimeter()` from `Rectangle`.
=== starter
import math
from abc import ABC, abstractmethod

# 1. Shape

# 2. Circle, Rectangle, Square


# 3. The program (uncomment it when your classes are ready)
# tiles = [Rectangle(4, 2.5), Circle(1.5), Square(3), Circle(0.5)]
# for tile in sorted(tiles):
#     print(tile.describe())
# print(f"Largest: {max(tiles).describe()}")
# print(f"Total area: {sum(tile.area() for tile in tiles):.2f}")
=== solution
import math
from abc import ABC, abstractmethod


class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

    @abstractmethod
    def perimeter(self):
        pass

    def describe(self):
        name = type(self).__name__
        return f"{name}: area {self.area():.2f}, perimeter {self.perimeter():.2f}"

    def __lt__(self, other):
        return self.area() < other.area()


class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return math.pi * self.radius ** 2

    def perimeter(self):
        return 2 * math.pi * self.radius


class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)


class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)


tiles = [Rectangle(4, 2.5), Circle(1.5), Square(3), Circle(0.5)]
for tile in sorted(tiles):
    print(tile.describe())
print(f"Largest: {max(tiles).describe()}")
print(f"Total area: {sum(tile.area() for tile in tiles):.2f}")
=== tests
output | Prints the sorted shapes, the largest and the total | Circle: area 0.79, perimeter 3.14\nCircle: area 7.07, perimeter 9.42\nSquare: area 9.00, perimeter 12.00\nRectangle: area 10.00, perimeter 13.00\nLargest: Rectangle: area 10.00, perimeter 13.00\nTotal area: 26.85
expr | Shape is abstract with area() and perimeter() | __import__("inspect").isabstract(Shape) and Shape.__abstractmethods__ == frozenset({"area", "perimeter"})
expr | Circle computes its area and perimeter | abs(Circle(2).area() - 12.566) < 0.001 and abs(Circle(3).perimeter() - 18.850) < 0.001
expr | Square is a Rectangle with equal sides | isinstance(Square(3), Rectangle) and Square(3).area() == 9 and Square(5).perimeter() == 20
expr | Shapes sort by area and describe themselves | [type(s).__name__ for s in sorted([Rectangle(5, 1), Square(2), Circle(1)])] == ["Circle", "Square", "Rectangle"] and Rectangle(2, 3).describe() == "Rectangle: area 6.00, perimeter 10.00"
code | Uses @abstractmethod | /@abstractmethod/
