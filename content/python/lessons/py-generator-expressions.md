---
title: Generator Expressions
kind: theory_practice
---
=== theory
A **generator expression** looks like a list comprehension with round brackets instead of square ones:

```python
weights = [4, 9, 2]
squares_list = [w * w for w in weights]   # builds a whole list
squares_gen = (w * w for w in weights)    # a lazy generator
```

It doesn't build a list. It hands out values one at a time, just like a generator function. That's perfect for functions that only need to walk through the values once: `sum()`, `min()`, `max()`, `any()`, `all()` and `"".join()`.

When the generator is the only argument, you can drop its own brackets:

```python
total = sum(w * w for w in weights)              # 101
heavy = any(w > 8 for w in weights)              # True
count = sum(1 for w in weights if w < 5)         # 2
labels = ", ".join(str(w) for w in weights)      # 4, 9, 2
```

The `sum(1 for ... if ...)` trick counts matching items without making a list.

Watch out: like every generator, it's **one-shot**. After it has been used up, it gives nothing:

```python
print(sum(squares_gen), sum(squares_gen))   # 101 0
```
=== task
A music festival checks its ticket sales. Using **generator expressions** passed straight into the functions (no list comprehensions), set:

| Variable | Value |
|---|---|
| `revenue` | the sum of every ticket's `price` |
| `main_count` | how many tickets are for the `"Main"` stage, using `sum(1 for ...)` |
| `has_minor` | whether `any` ticket holder's `age` is under 18 |
| `oldest` | the `max` age |
| `names` | the names of tickets that cost under 80, joined with `", "` |

Keep the given `print` lines. Expected output:

```
Revenue: 275.5
Main stage: 2
Any under 18: True
Oldest: 31
Budget tickets: Sol, Bea
```
=== hint
For example, `revenue = sum(t["price"] for t in tickets)`.
=== starter
tickets = [
    {"name": "Rio", "stage": "Main", "age": 24, "price": 85.0},
    {"name": "Sol", "stage": "Forest", "age": 17, "price": 60.0},
    {"name": "Kit", "stage": "Main", "age": 31, "price": 85.0},
    {"name": "Bea", "stage": "Tent", "age": 19, "price": 45.5},
]

# Your code here: replace each None
revenue = None
main_count = None
has_minor = None
oldest = None
names = None

print(f"Revenue: {revenue}")
print(f"Main stage: {main_count}")
print(f"Any under 18: {has_minor}")
print(f"Oldest: {oldest}")
print(f"Budget tickets: {names}")
=== solution
tickets = [
    {"name": "Rio", "stage": "Main", "age": 24, "price": 85.0},
    {"name": "Sol", "stage": "Forest", "age": 17, "price": 60.0},
    {"name": "Kit", "stage": "Main", "age": 31, "price": 85.0},
    {"name": "Bea", "stage": "Tent", "age": 19, "price": 45.5},
]

revenue = sum(t["price"] for t in tickets)
main_count = sum(1 for t in tickets if t["stage"] == "Main")
has_minor = any(t["age"] < 18 for t in tickets)
oldest = max(t["age"] for t in tickets)
names = ", ".join(t["name"] for t in tickets if t["price"] < 80)

print(f"Revenue: {revenue}")
print(f"Main stage: {main_count}")
print(f"Any under 18: {has_minor}")
print(f"Oldest: {oldest}")
print(f"Budget tickets: {names}")
=== tests
expr | The variables hold the right results | revenue == 275.5 and main_count == 2 and has_minor is True and oldest == 31 and names == "Sol, Bea"
code | Counts with sum(1 for ...) | /sum\s*\(\s*1\s+for\b/
code | Feeds a generator straight into any() | /any\s*\(\s*[^\[\s)][^)]*\bfor\b/
nocode | No list comprehensions inside the calls | /(sum|any|max|join)\s*\(\s*\[/
output | Prints the ticket stats | Revenue: 275.5\nMain stage: 2\nAny under 18: True\nOldest: 31\nBudget tickets: Sol, Bea
=== quiz
? What is the difference between `[x * 2 for x in nums]` and `(x * 2 for x in nums)`?
- None, both build a list
+ The first builds a whole list; the second makes values lazily, one at a time
- The second builds a tuple
> Round brackets give a generator expression, not a tuple. It produces values only when asked.

? What does this print?
```python
gen = (n for n in [3, 4, 5])
print(sum(gen), max([1, 2]), sum(gen))
```
- `12 2 12`
+ `12 2 0`
- An error, because a generator can't be summed twice
> The first `sum()` uses the generator up. Summing an empty generator gives `0`, not an error.

? Which line counts the words longer than 5 letters without building a list?
- `len(w for w in words if len(w) > 5)`
+ `sum(1 for w in words if len(w) > 5)`
- `count(w for w in words if len(w) > 5)`
> Generators have no length, so `len()` fails, and there is no built-in `count()`. Adding up a `1` per match works.
