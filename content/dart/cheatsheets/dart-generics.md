## Interfaces, Generics & Builders
- **`abstract class` & `implements`**: Define contracts (`double area();`) that classes implement (`class Circle implements Shape`).
- **Generics `<T>`**: Write type-safe reusable classes and functions (`class Box<T>`, `T firstItem<T>(List<T> items)`).
- **`factory` constructors**: Return cached instances, subtypes, or validated objects instead of always allocating a new instance.
- **Cascade operator (`..`)**: Chain mutations and method calls on the same object while returning the receiver:
  ```dart
  final profile = Profile()
    ..name = 'Ada'
    ..role = 'Lead'
    ..publish();
  ```
