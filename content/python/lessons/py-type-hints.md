---
title: Type Hints
kind: theory_practice
---
=== theory
Welcome to the Expert level! Big programs are easier to read when every function says what it expects. **Type hints** do exactly that: add `: type` after a name and `-> type` before the colon of a `def`.

```python
station: str = "Hilltop"

def to_fahrenheit(celsius: float) -> float:
    return celsius * 9 / 5 + 32

def log_reading(place: str, temp: float) -> None:
    print(f"{place}: {temp}")
```

`-> None` means "this function returns nothing useful".

Here's the surprise: **Python does not check hints when your program runs.** They are notes for humans and tools.

```python
print(to_fahrenheit("hot"))
```

That line still runs and crashes inside the function with a `TypeError`, exactly as it would without hints. Tools like **mypy**, **pyright** and your editor read the hints *before* you run anything and warn you about that call. Python keeps the hints on the function, so you can look at them:

```python
print(to_fahrenheit.__annotations__)
```

```
{'celsius': <class 'float'>, 'return': <class 'float'>}
```

From now on, every function you write gets hints.
=== task
You're writing software for a coffee roaster. Add type hints and finish the code:

1. Annotate the variable: `shop: str = "Copper Kettle"`.
2. `roast_time(grams: int, dark: bool = False) -> float` returns `8 + grams / 100`, plus `3` more minutes when `dark` is `True`.
3. `label(batch: str, minutes: float) -> str` returns `"<batch>: <minutes> min"` with the minutes to 1 decimal place, like `"Batch A: 12.0 min"`.
4. `announce(text: str) -> None` prints `"[<shop>] <text>"`.

Keep the two `announce(...)` calls at the bottom. Expected output:

```
[Copper Kettle] Batch A: 12.0 min
[Copper Kettle] Batch B: 13.5 min
```
=== hint
Hints go after each parameter (`grams: int`) and after the parentheses (`) -> float:`). Use `{minutes:.1f}` in the label.
=== starter
shop = "Copper Kettle"


def roast_time(grams, dark=False):
    # Your code here
    pass


def label(batch, minutes):
    # Your code here
    pass


def announce(text):
    # Your code here
    pass


announce(label("Batch A", roast_time(400)))
announce(label("Batch B", roast_time(250, dark=True)))
=== solution
shop: str = "Copper Kettle"


def roast_time(grams: int, dark: bool = False) -> float:
    minutes = 8 + grams / 100
    if dark:
        minutes += 3
    return minutes


def label(batch: str, minutes: float) -> str:
    return f"{batch}: {minutes:.1f} min"


def announce(text: str) -> None:
    print(f"[{shop}] {text}")


announce(label("Batch A", roast_time(400)))
announce(label("Batch B", roast_time(250, dark=True)))
=== tests
expr | roast_time() is fully annotated | roast_time.__annotations__ == {"grams": int, "dark": bool, "return": float}
expr | label() and announce() are annotated | label.__annotations__ == {"batch": str, "minutes": float, "return": str} and announce.__annotations__ == {"text": str, "return": None}
code | Annotates the shop variable | /shop\s*:\s*str\s*=/
expr | roast_time() works out the minutes | roast_time(600) == 14.0 and roast_time(100, dark=True) == 12.0
output | Prints both batches | [Copper Kettle] Batch A: 12.0 min\n[Copper Kettle] Batch B: 13.5 min
=== quiz
? What does this print?
```python
def half(n: int) -> int:
    return n / 2

print(half(5))
```
- `2`
+ `2.5`
- A `TypeError`, because the result isn't an `int`
- `2.0`
> Hints aren't checked at runtime, so `5 / 2` gives `2.5` as usual. A type checker like mypy would warn you that the function doesn't return an `int`.

? Which return hint fits a function that only prints and returns nothing?
- `-> void`
- `-> null`
+ `-> None`
- `-> print`
> A function without a `return` gives back `None`, so its hint is `-> None`.

? Who checks that your calls match the type hints?
- Python, every time the function is called
+ Tools such as mypy, pyright or your editor, before the program runs
- Python, when it first reads the file
> Python only stores the hints. Static type checkers read them and warn you about mistakes before you run anything.
