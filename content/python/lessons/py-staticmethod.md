---
title: Static Methods and Choosing a Method Kind
kind: theory_practice
---
=== theory
Some helpers belong with a class but don't need the object **or** the class, like converting units. Mark them `@staticmethod`: they get no `self` and no `cls`, just their own parameters.

```python
class Roastery:
    def __init__(self, beans_kg):
        self.beans_kg = beans_kg

    @staticmethod
    def kg_to_lb(kg):
        return round(kg * 2.2046, 1)

    def stock_lb(self):
        return self.kg_to_lb(self.beans_kg)

print(Roastery.kg_to_lb(10))        # 22.0
print(Roastery(5).stock_lb())       # 11.0
```

You can call a static method on the class or through `self`. It's really a plain function, kept inside the class because it's part of that topic.

Which kind should you write?

| Kind | First parameter | Use it when the method needs... |
|---|---|---|
| instance method | `self` | one object's data |
| `@classmethod` | `cls` | the class: alternative constructors, class attributes |
| `@staticmethod` | none | neither: a helper or a check |

A good habit: start with a normal method. If it never touches `self`, ask whether it's a static helper.
=== task
Create a class `WeatherStation`. `__init__(self, name, temps)` stores the station name and a list of Celsius temperatures. Add:

- `@staticmethod c_to_f(celsius)`: returns `round(celsius * 9 / 5 + 32, 1)`.
- `@staticmethod is_valid_temp(celsius)`: returns `True` when `celsius` is between `-90` and `60` (both included).
- `@classmethod from_line(cls, line)`: the line looks like `"Harbor Point: 12.5, 18, 99, 15.5"`. Split it on `":"` to get the name (stripped) and the temperatures. Split the temperatures on `","`, turn each into a `float`, keep only valid ones (use `is_valid_temp`), and return `cls(name, temps)`.
- `peak_f(self)`: returns the highest temperature converted with `c_to_f`.

The program at the bottom is already written. It should print:

```
77.0
False
Harbor Point [12.5, 18.0, 15.5]
Peak: 64.4 F
```
=== hint
In `from_line`, try `name, rest = line.split(":")`, then a comprehension: `[float(t) for t in rest.split(",") if cls.is_valid_temp(float(t))]`.
=== starter
class WeatherStation:
    def __init__(self, name, temps):
        self.name = name
        self.temps = temps

    # Add c_to_f, is_valid_temp, from_line and peak_f here


print(WeatherStation.c_to_f(25))
print(WeatherStation.is_valid_temp(75))
station = WeatherStation.from_line("Harbor Point: 12.5, 18, 99, 15.5")
print(station.name, station.temps)
print(f"Peak: {station.peak_f()} F")
=== solution
class WeatherStation:
    def __init__(self, name, temps):
        self.name = name
        self.temps = temps

    @staticmethod
    def c_to_f(celsius):
        return round(celsius * 9 / 5 + 32, 1)

    @staticmethod
    def is_valid_temp(celsius):
        return -90 <= celsius <= 60

    @classmethod
    def from_line(cls, line):
        name, rest = line.split(":")
        readings = [float(t) for t in rest.split(",")]
        temps = [t for t in readings if cls.is_valid_temp(t)]
        return cls(name.strip(), temps)

    def peak_f(self):
        return self.c_to_f(max(self.temps))


print(WeatherStation.c_to_f(25))
print(WeatherStation.is_valid_temp(75))
station = WeatherStation.from_line("Harbor Point: 12.5, 18, 99, 15.5")
print(station.name, station.temps)
print(f"Peak: {station.peak_f()} F")
=== tests
expr | c_to_f and is_valid_temp are static methods | isinstance(WeatherStation.__dict__["c_to_f"], staticmethod) and isinstance(WeatherStation.__dict__["is_valid_temp"], staticmethod)
expr | c_to_f converts correctly | WeatherStation.c_to_f(-40) == -40.0 and WeatherStation.c_to_f(100) == 212.0 and WeatherStation.c_to_f(21.3) == 70.3
expr | is_valid_temp includes both ends | WeatherStation.is_valid_temp(-90) and WeatherStation.is_valid_temp(60) and not WeatherStation.is_valid_temp(60.5)
expr | from_line keeps valid readings | (lambda s: isinstance(s, WeatherStation) and s.name == "Ridge" and s.temps == [1.0, 3.5])(WeatherStation.from_line("Ridge: 1, 70, 3.5, -95"))
expr | peak_f converts the highest reading | WeatherStation("Bay", [10, 30, 20]).peak_f() == 86.0
output | Prints the station report | 77.0\nFalse\nHarbor Point [12.5, 18.0, 15.5]\nPeak: 64.4 F
=== quiz
? Which method kind fits a helper that checks whether a postcode is valid, using only its argument?
- An instance method
- A class method
+ A static method
> It needs neither the object nor the class, so `@staticmethod` is the right fit.

? What does this print?
```python
class Scale:
    @staticmethod
    def grams(kg):
        return kg * 1000

print(Scale.grams(2.5))
```
- `2.5`
+ `2500.0`
- An error, because `self` is missing
> A static method has no `self`, so `2.5` arrives as `kg`. `2.5 * 1000` is `2500.0`.

? You want `Order.from_receipt(text)` to build an `Order` object. Which kind of method is it?
- Static method, because it doesn't use `self`
+ Class method, because it needs `cls` to create the object
- Instance method, because it returns an object
> Alternative constructors need the class, so they are class methods that end with `return cls(...)`.
