---
title: Validating Data
kind: theory_practice
---
=== theory
Real data is messy, so a common design splits the work in two:

1. A **validator** checks one record. It returns the cleaned value, or raises `ValueError` with a clear message at the first problem it finds.
2. The **caller** loops over all records, catches the errors, and **collects** them instead of stopping at the first bad one.

```python
def check_plant(plant):
    if plant["price"] <= 0:
        raise ValueError("price must be above 0")
    return plant["name"].title()

stock = [{"name": "fern", "price": 6}, {"name": "ivy", "price": 0}]
ok, problems = [], []
for plant in stock:
    try:
        name = check_plant(plant)
    except ValueError as e:
        problems.append(f"{plant['name']}: {e}")
    else:
        ok.append(name)
print(ok, problems)
```

```
['Fern'] ['ivy: price must be above 0']
```

The validator never prints and never decides what happens next; it only says "this is wrong, and here's why". The caller decides: skip the record, report it, or ask for a fix. That keeps each function small, easy to test, and reusable in other programs.
=== task
A climbing club checks sign-ups for its junior team. `LEVELS` holds the allowed levels.

1. Write `validate_member(member)`. It checks, **in this order**, and raises `ValueError` with these exact messages:
   - the name, after `.strip()`, is empty: `"name is missing"`
   - `member["age"]` is below 8: `"must be 8 or older"`
   - `member["level"]` isn't in `LEVELS`: `"unknown level: <level>"`

   If everything is fine, it returns the stripped name in title case.
2. Write `register(applicants)` that returns a tuple `(accepted, errors)`. `accepted` lists the cleaned names; `errors` lists `"#<position>: <message>"`, counting positions from 1.

The starter prints the result. Expected output:

```
Accepted: Maya, Rosa
Rejected: 3
#2: name is missing
#3: must be 8 or older
#4: unknown level: expert
```
=== hint
In `register`, loop with `enumerate(applicants, start=1)`, call the validator in `try`, append the error in `except ValueError as e:` and the name in `else:`.
=== starter
LEVELS = {"beginner", "intermediate", "advanced"}

applicants = [
    {"name": "maya", "age": 12, "level": "beginner"},
    {"name": "  ", "age": 10, "level": "advanced"},
    {"name": "Theo", "age": 6, "level": "beginner"},
    {"name": "sam lee", "age": 15, "level": "expert"},
    {"name": " rosa ", "age": 9, "level": "intermediate"},
]


def validate_member(member):
    # Your code here
    pass


def register(applicants):
    # Your code here
    return [], []


accepted, errors = register(applicants)
print("Accepted:", ", ".join(accepted))
print("Rejected:", len(errors))
for error in errors:
    print(error)
=== solution
LEVELS = {"beginner", "intermediate", "advanced"}

applicants = [
    {"name": "maya", "age": 12, "level": "beginner"},
    {"name": "  ", "age": 10, "level": "advanced"},
    {"name": "Theo", "age": 6, "level": "beginner"},
    {"name": "sam lee", "age": 15, "level": "expert"},
    {"name": " rosa ", "age": 9, "level": "intermediate"},
]


def validate_member(member):
    name = member["name"].strip()
    if not name:
        raise ValueError("name is missing")
    if member["age"] < 8:
        raise ValueError("must be 8 or older")
    if member["level"] not in LEVELS:
        raise ValueError(f"unknown level: {member['level']}")
    return name.title()


def register(applicants):
    accepted = []
    errors = []
    for position, member in enumerate(applicants, start=1):
        try:
            name = validate_member(member)
        except ValueError as e:
            errors.append(f"#{position}: {e}")
        else:
            accepted.append(name)
    return accepted, errors


accepted, errors = register(applicants)
print("Accepted:", ", ".join(accepted))
print("Rejected:", len(errors))
for error in errors:
    print(error)
=== tests
expr | validate_member() returns the cleaned name | validate_member({"name": " juno park ", "age": 8, "level": "advanced"}) == "Juno Park"
expr | Raises for a missing name | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^name is missing$", validate_member, {"name": "", "age": 3, "level": "pro"}) is None
expr | Raises for age, then for level | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^must be 8 or older$", validate_member, {"name": "Al", "age": 7, "level": "pro"}) is None and __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^unknown level: pro$", validate_member, {"name": "Al", "age": 9, "level": "pro"}) is None
expr | register() collects names and errors | register([{"name": "kim", "age": 11, "level": "beginner"}, {"name": "Lu", "age": 5, "level": "beginner"}]) == (["Kim"], ["#2: must be 8 or older"])
code | Raises ValueError in the validator | /raise\s+ValueError\s*\(/
output | Prints the sign-up report | Accepted: Maya, Rosa\nRejected: 3\n#2: name is missing\n#3: must be 8 or older\n#4: unknown level: expert
=== quiz
? In the validator pattern, which job belongs to the **caller**, not the validator?
- Checking whether the age is high enough
- Raising `ValueError` with a message
+ Deciding what to do with a bad record, such as skipping and reporting it
> The validator only detects and explains problems. The caller chooses how to react.

? What does this print?
```python
def check(qty):
    if qty < 1:
        raise ValueError("too few")
    return qty

errors = []
for q in [2, 0, -1]:
    try:
        check(q)
    except ValueError as e:
        errors.append(str(e))
print(len(errors))
```
- `0`
- `1`
+ `2`
- `3`
> `0` and `-1` both raise. Because each error is caught inside the loop, the loop keeps going and collects both.

? Why put the `try` **inside** the loop instead of around the whole loop?
+ So one bad record doesn't stop the remaining records from being checked
- Because `try` isn't allowed around a `for` loop
- So that `finally` runs only once
> With `try` around the loop, the first error would jump out of the loop entirely and skip the rest.
