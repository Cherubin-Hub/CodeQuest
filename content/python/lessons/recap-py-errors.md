---
title: Recap: Error Handling
kind: mastery
---
=== theory
Your error-handling toolkit:

- `try`/`except SomeError:` catches the errors you expect; list several types in a tuple.
- `except ... as e` gives you the message (`str(e)`) and `type(e).__name__`.
- `else` runs on success; `finally` always runs.
- `raise ValueError("...")` signals bad input from your own functions.
- Validate in one function, collect errors in the caller.

Let's build a safe parser for a farmers' market's messy sales log!
=== task
Each line of `market_log` should look like `item,quantity,price`.

1. Write `parse_record(line)` that returns a dict `{"item": ..., "qty": ..., "price": ...}`:
   - Split on `","` and strip every part. If there aren't exactly 3 parts, raise `ValueError("expected 3 fields")`.
   - If the quantity text isn't all digits (`.isdigit()`), raise `ValueError("bad quantity: <text>")`.
   - Convert it with `int()`. If it's `0`, raise `ValueError("quantity must be at least 1")`.
   - Convert the price with `float()` and let its own `ValueError` pass through unchanged.
2. Write `parse_all(lines)` that returns a tuple `(records, errors)`. For each bad line, add `"line <n>: <message>"` to `errors`, counting lines from 1.
3. The starter prints the report. The takings are the sum of `qty * price` over the good records.

Expected output:

```
Parsed 2 of 6 lines
line 2: bad quantity: twelve
line 3: expected 3 fields
line 4: quantity must be at least 1
line 5: could not convert string to float: 'cheap'
Takings: $28.75
```
=== hint
`parts = [p.strip() for p in line.split(",")]`, then check `len(parts)`. In `parse_all`, use `try` / `except ValueError as e` / `else` inside an `enumerate(lines, start=1)` loop.
=== starter
market_log = [
    "honey, 3, 6.50",
    "apples, twelve, 0.40",
    "bread, 2",
    "jam, 0, 4.00",
    "plums, 4, cheap",
    "cheese, 1, 9.25",
]


def parse_record(line):
    # Your code here
    pass


def parse_all(lines):
    # Your code here
    return [], []


records, errors = parse_all(market_log)
print(f"Parsed {len(records)} of {len(market_log)} lines")
for error in errors:
    print(error)
takings = sum([r["qty"] * r["price"] for r in records])
print(f"Takings: ${takings:.2f}")
=== solution
market_log = [
    "honey, 3, 6.50",
    "apples, twelve, 0.40",
    "bread, 2",
    "jam, 0, 4.00",
    "plums, 4, cheap",
    "cheese, 1, 9.25",
]


def parse_record(line):
    parts = [p.strip() for p in line.split(",")]
    if len(parts) != 3:
        raise ValueError("expected 3 fields")
    item, qty_text, price_text = parts
    if not qty_text.isdigit():
        raise ValueError(f"bad quantity: {qty_text}")
    qty = int(qty_text)
    if qty == 0:
        raise ValueError("quantity must be at least 1")
    price = float(price_text)
    return {"item": item, "qty": qty, "price": price}


def parse_all(lines):
    records = []
    errors = []
    for n, line in enumerate(lines, start=1):
        try:
            record = parse_record(line)
        except ValueError as e:
            errors.append(f"line {n}: {e}")
        else:
            records.append(record)
    return records, errors


records, errors = parse_all(market_log)
print(f"Parsed {len(records)} of {len(market_log)} lines")
for error in errors:
    print(error)
takings = sum([r["qty"] * r["price"] for r in records])
print(f"Takings: ${takings:.2f}")
=== tests
expr | parse_record() parses a good line | parse_record(" figs , 5 , 2.5 ") == {"item": "figs", "qty": 5, "price": 2.5}
expr | parse_record() rejects bad fields and quantities | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^expected 3 fields$", parse_record, "a,1,2,3") is None and __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^bad quantity: -2$", parse_record, "kale,-2,1") is None and __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^quantity must be at least 1$", parse_record, "kale,0,1") is None
expr | parse_all() collects records and errors | parse_all(["leek,2,1.5", "oops"]) == ([{"item": "leek", "qty": 2, "price": 1.5}], ["line 2: expected 3 fields"])
code | Uses try, except ... as and else | /try\s*:[\s\S]*except\s+ValueError\s+as\s+\w+\s*:[\s\S]*else\s*:/
output | Prints the market report | Parsed 2 of 6 lines\nline 2: bad quantity: twelve\nline 3: expected 3 fields\nline 4: quantity must be at least 1\nline 5: could not convert string to float: 'cheap'\nTakings: $28.75
