---
title: Calling the Parent with super()
kind: theory_practice
---
=== theory
When a subclass needs extra attributes, it writes its own `__init__`. That **replaces** the parent's, so the parent's setup would be skipped. `super()` fixes this: it gives you the parent's version of a method, so you can run it first and then add your own work.

```python
class Coffee:
    def __init__(self, origin, grams):
        self.origin = origin
        self.grams = grams

    def label(self):
        return f"{self.origin} ({self.grams}g)"


class Blend(Coffee):
    def __init__(self, origin, grams, beans):
        super().__init__(origin, grams)  # parent sets origin and grams
        self.beans = beans               # then the extra attribute

    def label(self):
        return super().label() + f", {self.beans} beans"


print(Blend("Andes", 250, 3).label())
```

Output:

```
Andes (250g), 3 beans
```

`super().label()` runs the parent's `label()` and returns its text, which `Blend` then **extends**. No copied code, and if the parent's label changes, the blend's label follows.
=== task
The `Trail` class is ready.

1. Give `MountainTrail` an `__init__(self, name, km, climb)` that calls `super().__init__(name, km)` and then stores `climb` in `self.climb`.
2. Give `MountainTrail` a `summary()` method that returns the parent's summary followed by `", <climb> m climb"`. Use `super().summary()`.
3. Create `ridge = MountainTrail("Eagle Ridge", 12.5, 800)` and print `ridge.summary()` below the line that's already there.

Expected output:

```
River Loop: 4 km
Eagle Ridge: 12.5 km, 800 m climb
```
=== hint
Inside `summary()`, `return super().summary() + f", {self.climb} m climb"`.
=== starter
class Trail:
    def __init__(self, name, km):
        self.name = name
        self.km = km

    def summary(self):
        return f"{self.name}: {self.km} km"


class MountainTrail(Trail):
    pass  # Your __init__ and summary() go here


print(Trail("River Loop", 4).summary())
# Create ridge and print its summary

=== solution
class Trail:
    def __init__(self, name, km):
        self.name = name
        self.km = km

    def summary(self):
        return f"{self.name}: {self.km} km"


class MountainTrail(Trail):
    def __init__(self, name, km, climb):
        super().__init__(name, km)
        self.climb = climb

    def summary(self):
        return super().summary() + f", {self.climb} m climb"


print(Trail("River Loop", 4).summary())
ridge = MountainTrail("Eagle Ridge", 12.5, 800)
print(ridge.summary())
=== tests
output | Prints both summaries | River Loop: 4 km\nEagle Ridge: 12.5 km, 800 m climb
expr | MountainTrail stores name, km and climb | vars(MountainTrail("Pine Pass", 7, 450)) == {"name": "Pine Pass", "km": 7, "climb": 450}
expr | summary() extends the parent's text | MountainTrail("Pine Pass", 7, 450).summary() == "Pine Pass: 7 km, 450 m climb"
code | Calls super().__init__() | /super\(\s*\)\.__init__\s*\(/
code | Reuses the parent's summary() | /super\(\s*\)\.summary\s*\(/
=== quiz
? A subclass defines its own `__init__` but never calls `super().__init__()`. What happens to the parent's `__init__`?
- It still runs automatically, before the child's
+ It doesn't run, so the attributes it sets are missing
- Python raises an error when the class is defined
> The child's `__init__` replaces the parent's. Only `super().__init__(...)` runs the parent's setup.

? What does this print?
```python
class Badge:
    def text(self):
        return "Explorer"


class GoldBadge(Badge):
    def text(self):
        return "Gold " + super().text()


print(GoldBadge().text())
```
- `Explorer`
- `Gold`
+ `Gold Explorer`
> `super().text()` returns the parent's `"Explorer"`, and the child puts `"Gold "` in front of it.

? The parent's `__init__(self, name)` takes just a name. Which line correctly runs it inside a child's `__init__(self, name, size)`?
- `super.__init__(name)`
- `super().__init__(self, name)`
+ `super().__init__(name)`
> Call `super()` with brackets, then the method. Don't pass `self` again: `super()` already knows the object.
