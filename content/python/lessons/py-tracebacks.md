---
title: Reading Tracebacks
kind: theory_practice
---
=== theory
When an error escapes, Python prints a **traceback**: the trail of calls that led to the crash. Read it from the **bottom up**:

```
Traceback (most recent call last):
  File "shop.py", line 12, in <module>
    print(order_total(basket))
  File "shop.py", line 8, in order_total
    total += item_price(item)
  File "shop.py", line 3, in item_price
    return prices[name]
KeyError: 'kiwi'
```

1. The **last line** names the exception and its message: `KeyError: 'kiwi'`.
2. The frame just above it is where it happened: `item_price`, line 3.
3. Going up shows who called whom, back to the top-level code, `<module>`.

(Recent Python versions also underline the exact spot with `~` and `^` marks.)

Often the bug isn't in the bottom frame. It's in a caller that passed bad data. So follow the trail upwards.

The **traceback** module lets your program read the same trail after catching an error:

```python
import traceback

try:
    order_total(basket)
except KeyError as err:
    for frame in traceback.extract_tb(err.__traceback__):
        print(frame.name, frame.lineno)
    print(traceback.format_exception_only(err)[-1].strip())
```

`extract_tb()` returns the frames from top to bottom. Each has a `.name` (the function) and a `.lineno`. `format_exception_only()` gives the familiar last line.
=== task
The farmers' market report crashes on a price typed with a comma. Don't fix the functions. Diagnose the crash instead:

1. Wrap `market_report(stalls)` in `try`/`except ValueError as err:`.
2. In the `except` block, use `traceback.extract_tb(err.__traceback__)` to print:
   - `"Call chain: "` followed by every frame's `name`, joined with `" -> "`
   - `"Failed in: "` followed by the last frame's `name`
   - `"Error: "` followed by the last line of `traceback.format_exception_only(err)`, stripped

The first stall prints fine before the crash. Expected output:

```
Honey Hut: $10.50
Call chain: <module> -> market_report -> stall_total -> parse_price
Failed in: parse_price
Error: ValueError: could not convert string to float: '3,50'
```
=== hint
Save the frames in a variable first. Then `" -> ".join(frame.name for frame in frames)` builds the chain, and `frames[-1]` is the deepest frame.
=== starter
import traceback


def parse_price(text: str) -> float:
    return float(text)


def stall_total(prices: list[str]) -> float:
    total = 0.0
    for price in prices:
        total += parse_price(price)
    return total


def market_report(stalls: dict[str, list[str]]) -> None:
    for name, prices in stalls.items():
        print(f"{name}: ${stall_total(prices):.2f}")


stalls = {"Honey Hut": ["4.50", "6.00"], "Green Crate": ["2.25", "3,50"]}

# Your code here: call market_report(stalls) inside try/except and diagnose the error
=== solution
import traceback


def parse_price(text: str) -> float:
    return float(text)


def stall_total(prices: list[str]) -> float:
    total = 0.0
    for price in prices:
        total += parse_price(price)
    return total


def market_report(stalls: dict[str, list[str]]) -> None:
    for name, prices in stalls.items():
        print(f"{name}: ${stall_total(prices):.2f}")


stalls = {"Honey Hut": ["4.50", "6.00"], "Green Crate": ["2.25", "3,50"]}

try:
    market_report(stalls)
except ValueError as err:
    frames = traceback.extract_tb(err.__traceback__)
    print("Call chain:", " -> ".join(frame.name for frame in frames))
    print("Failed in:", frames[-1].name)
    print("Error:", traceback.format_exception_only(err)[-1].strip())
=== tests
code | Uses traceback.extract_tb() | /extract_tb\s*\(/
code | Uses traceback.format_exception_only() | /format_exception_only\s*\(/
nocode | Builds the chain from the frames | /<module>\s*->/
expr | The functions are unchanged | parse_price("4.50") == 4.5 and stall_total(["1.25", "2.00"]) == 3.25
output | Prints the diagnosis | Honey Hut: $10.50\nCall chain: <module> -> market_report -> stall_total -> parse_price\nFailed in: parse_price\nError: ValueError: could not convert string to float: '3,50'
=== quiz
? Where should you start reading a traceback?
- At the top line, `Traceback (most recent call last):`
+ At the bottom: the exception type and message
- In the middle, at the longest line
> The last line says *what* went wrong. The frames above it show *where*, with the most recent call nearest the bottom.

? In the shop traceback from the theory, which function was running when the `KeyError` was raised?
- `<module>`
- `order_total`
+ `item_price`
> The frame closest to the bottom is the one that was running when the error happened.

? What does `traceback.extract_tb(err.__traceback__)[0].name` give for an error caught in top-level code?
+ `'<module>'`
- The name of the function that raised the error
- `'Traceback'`
> Frames are listed from the top-level code downwards. Top-level code is named `<module>`, and the raising function is last, at `[-1]`.
