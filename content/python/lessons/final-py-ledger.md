---
title: Final: Club Ledger
kind: mastery
xp: 40
gems: 10
---
=== theory
The hiking club's treasurer types every payment into a list, one line per transaction. Most lines are fine, but a few have typos, unknown payment types or missing fields. One bad line must never crash the whole ledger!

Split the job in two: a **parser** that turns one line into clean values or raises a `ValueError` with a clear message, and a **builder** that loops over every line, keeps the balances for the good ones and collects the problems in an error list for the treasurer to fix.
=== task
Each transaction is `"member,type,amount"`.

1. Write `parse_transaction(line)` that returns a tuple `(member, type, amount)` with spaces stripped from each part and `amount` as a `float`. Check in this order and raise `ValueError` with these exact messages:
   - not exactly 3 parts: `expected 3 fields`
   - type not one of `dues`, `fine`, `refund`: `unknown type <type>`
   - amount isn't a number: `bad amount <amount>`
   - amount is 0 or less: `amount must be positive`
2. Write `build_ledger(lines)` that returns a tuple `(balances, errors)`. `balances` is a dict of member to total paid: `dues` and `fine` add the amount, `refund` subtracts it. `errors` is a list of `Line <n>: <message>` strings, with lines numbered from 1. Members with no valid lines don't appear in `balances`.
3. For `transactions`, print each member in alphabetical order as `f"{member:<6}{balance:>8.2f}"`, then `Total: <sum with 2 decimals>`, then `<count> errors:` and each error on its own line.

Expected output:

```
Ana      30.00
Leo      35.50
Mia      20.00
Total: 85.50
4 errors:
Line 4: bad amount abc
Line 6: amount must be positive
Line 8: unknown type donation
Line 9: expected 3 fields
```
=== hint
Inside `parse_transaction`, wrap only `float(raw_amount)` in `try` and raise your own message in the `except`. In `build_ledger`, catch `ValueError as error` and use `f"Line {number}: {error}"`.
=== starter
transactions = [
    "Mia,dues,30",
    "Leo,dues,30",
    "Mia,refund,10",
    "Ana,dues,abc",
    "Leo,fine,5.50",
    "Zoe,dues,-20",
    "Ana,dues,30",
    "Ben,donation,15",
    "Kim,dues",
]


def parse_transaction(line):
    pass


def build_ledger(lines):
    pass


# Print the balances, the total and the errors

=== solution
transactions = [
    "Mia,dues,30",
    "Leo,dues,30",
    "Mia,refund,10",
    "Ana,dues,abc",
    "Leo,fine,5.50",
    "Zoe,dues,-20",
    "Ana,dues,30",
    "Ben,donation,15",
    "Kim,dues",
]

KINDS = {"dues", "fine", "refund"}


def parse_transaction(line):
    parts = [part.strip() for part in line.split(",")]
    if len(parts) != 3:
        raise ValueError("expected 3 fields")
    member, kind, raw_amount = parts
    if kind not in KINDS:
        raise ValueError(f"unknown type {kind}")
    try:
        amount = float(raw_amount)
    except ValueError:
        raise ValueError(f"bad amount {raw_amount}")
    if amount <= 0:
        raise ValueError("amount must be positive")
    return member, kind, amount


def build_ledger(lines):
    balances = {}
    errors = []
    for number, line in enumerate(lines, start=1):
        try:
            member, kind, amount = parse_transaction(line)
        except ValueError as error:
            errors.append(f"Line {number}: {error}")
            continue
        if kind == "refund":
            amount = -amount
        balances[member] = balances.get(member, 0) + amount
    return balances, errors


balances, errors = build_ledger(transactions)
for member in sorted(balances):
    print(f"{member:<6}{balances[member]:>8.2f}")
print(f"Total: {sum(balances.values()):.2f}")
print(f"{len(errors)} errors:")
for error in errors:
    print(error)
=== tests
output | Prints the balances, total and errors | Ana      30.00\nLeo      35.50\nMia      20.00\nTotal: 85.50\n4 errors:\nLine 4: bad amount abc\nLine 6: amount must be positive\nLine 8: unknown type donation\nLine 9: expected 3 fields
expr | parse_transaction() strips spaces and converts the amount | parse_transaction(" Eva , fine , 2.5 ") == ("Eva", "fine", 2.5)
expr | parse_transaction() raises the right messages | all(__import__("unittest").TestCase().assertRaisesRegex(ValueError, "^" + msg + "$", parse_transaction, line) is None for line, msg in [("Eva,dues", "expected 3 fields"), ("Eva,gift,5", "unknown type gift"), ("Eva,dues,ten", "bad amount ten"), ("Eva,dues,0", "amount must be positive")])
expr | build_ledger() subtracts refunds and numbers the errors | build_ledger(["Ola,dues,10", "Ola,refund,4", "Ray,fine,x", "Ray,fine,1.5"]) == ({"Ola": 6.0, "Ray": 1.5}, ["Line 3: bad amount x"])
code | Raises and catches ValueError | /\braise\s+ValueError[\s\S]*except\s+ValueError|except\s+ValueError[\s\S]*\braise\s+ValueError/
