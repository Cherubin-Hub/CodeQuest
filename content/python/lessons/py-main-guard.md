---
title: The Main Guard
kind: theory_practice
---
=== theory
Every Python file is a **module**, and every module gets a built-in variable called `__name__`. Its value depends on how the file is used:

| How the file is used | `__name__` holds |
|---|---|
| Run directly: `python ticket_desk.py` | `"__main__"` |
| Imported: `import ticket_desk` | `"ticket_desk"` |

When Python imports a module, it runs the whole file from top to bottom. So a stray `print()` or a `main()` call at the top level fires every time someone imports your helpers. Nobody wants that surprise. The fix is the **main guard**:

```python
def ticket_price(age: int) -> int:
    return 0 if age < 5 else 12


def main() -> None:
    print(f"Adult ticket: ${ticket_price(30)}")


if __name__ == "__main__":
    main()
```

Run the file and `main()` runs. Import it and you only get `ticket_price()`, ready to reuse, with nothing printed. A good habit: keep definitions at the top level and put the "do something" code inside `main()`.

In the lesson editor your code always runs as the main program, so `__name__` is `"__main__"` here.
=== task
Build the ticket desk for a science museum.

1. Write `ticket_price(age: int) -> int`. It returns `0` for ages under 5, `8` for ages 5 to 17, `10` for ages 65 and over, and `15` for everyone else.
2. Write `main() -> None`. It prints `Running as: __main__` using the `__name__` variable, then one line per age in `VISITORS` (`Age 3: $0`), then the total as `Total: $33`.
3. Remove the bare `main()` call at the bottom and call `main()` only inside an `if __name__ == "__main__":` guard.

Expected output:

```
Running as: __main__
Age 3: $0
Age 12: $8
Age 40: $15
Age 70: $10
Total: $33
```
=== hint
Check the ages from youngest to oldest with `if`/`elif`. In `main()`, add each price to a running total as you print it.
=== starter
VISITORS = [3, 12, 40, 70]


def ticket_price(age: int) -> int:
    # Your code here
    return 0


def main() -> None:
    # Your code here
    pass


main()  # Move this call under a main guard
=== solution
VISITORS = [3, 12, 40, 70]


def ticket_price(age: int) -> int:
    if age < 5:
        return 0
    if age < 18:
        return 8
    if age >= 65:
        return 10
    return 15


def main() -> None:
    print(f"Running as: {__name__}")
    total = 0
    for age in VISITORS:
        price = ticket_price(age)
        total += price
        print(f"Age {age}: ${price}")
    print(f"Total: ${total}")


if __name__ == "__main__":
    main()
=== tests
expr | ticket_price() handles every age group | [ticket_price(a) for a in (4, 5, 17, 18, 64, 65)] == [0, 8, 8, 15, 15, 10]
code | Uses a main guard | /if\s+__name__\s*==\s*["']__main__["']\s*:/
nocode | No bare main() call at the top level | /^main\s*\(\s*\)/m
output | Prints the ticket report | Running as: __main__\nAge 3: $0\nAge 12: $8\nAge 40: $15\nAge 70: $10\nTotal: $33
=== quiz
? The file `trail_utils.py` contains the line `print(__name__)`. Another file runs `import trail_utils`. What gets printed?
- `__main__`
+ `trail_utils`
- `trail_utils.py`
- Nothing, imports never print
> An imported module's `__name__` is its own name, without `.py`. Only the file you run directly is `__main__`. And yes, importing runs the file, so the print fires.

? Why do Python programs put their start-up code behind `if __name__ == "__main__":`?
- It makes the program run faster
+ So that importing the file doesn't run the program, only defines its functions
- Functions can't be imported from a file without it
> Imports run the whole file. The guard keeps the "do something" part for when the file is run directly.

? What does this print when the file is run directly?
```python
def greet() -> None:
    print("Welcome!")

if __name__ == "__main__":
    print("Opening")
greet()
```
+ `Opening`, then `Welcome!`
- Only `Welcome!`
- Only `Opening`
> Run directly, the guard is true, so `Opening` prints. `greet()` is outside the guard, so it runs either way, even on import.
