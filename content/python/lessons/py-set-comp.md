---
title: Set Comprehensions
kind: theory_practice
---
=== theory
Curly braces **without** a colon give you a **set comprehension**. It works like a list comprehension, but duplicates disappear automatically:

```python
stubs = ["Dino Hall", "space wing", "dino hall ", "Gem Room"]
rooms = {s.strip().title() for s in stubs}
print(sorted(rooms))
print(len(rooms))
```

```
['Dino Hall', 'Gem Room', 'Space Wing']
3
```

Remember that sets have no order you can rely on, so use `sorted()` whenever you print one.

When should you pick which?

| You want... | Use |
|---|---|
| every result, in order, duplicates included | `[x for x in data]` |
| each distinct result once, or fast `in` checks | `{x for x in data}` |
| a lookup from one value to another | `{k: v for ...}` |

A set comprehension is perfect for questions like "which different X appear?". Cleaning the values first (strip, lower, title) matters: `"Gem Room"` and `"gem room"` are different strings, so they would both stay unless you make them match.

Careful: `{}` on its own is an empty **dict**. An empty set is written `set()`.
=== task
A farmers' market logs every sale by hand, so the stall names are messy.

1. Create `stalls` with a set comprehension: every name in `sales_log` with spaces stripped and made lowercase.
2. Write a function `first_letters(words)` that returns the **set** of first letters (lowercase) of the words, using a set comprehension. Skip empty strings with a filtering `if`.

The starter prints the results sorted. Expected output:

```
['apple barn', 'bee happy', 'green leaf']
3
['a', 'b', 'g']
```
=== hint
`{name.strip().lower() for name in sales_log}`. A word's first letter is `word[0]`, and `if word` skips empty strings.
=== starter
sales_log = ["Apple Barn", "bee happy ", "apple barn", "Green Leaf", " Bee Happy", "APPLE BARN"]

stalls = set()  # replace with a set comprehension


def first_letters(words):
    # Your code here
    return set()


print(sorted(stalls))
print(len(stalls))
print(sorted(first_letters(stalls)))
=== solution
sales_log = ["Apple Barn", "bee happy ", "apple barn", "Green Leaf", " Bee Happy", "APPLE BARN"]

stalls = {name.strip().lower() for name in sales_log}


def first_letters(words):
    return {word[0].lower() for word in words if word}


print(sorted(stalls))
print(len(stalls))
print(sorted(first_letters(stalls)))
=== tests
expr | stalls holds each cleaned name once | stalls == {"apple barn", "bee happy", "green leaf"}
expr | first_letters() returns a set | first_letters(["Kiwi", "kale", "Mint"]) == {"k", "m"} and isinstance(first_letters(["x"]), set)
expr | first_letters() skips empty strings | first_letters(["", "Plum"]) == {"p"}
code | Uses a set comprehension | /\{[^{}:]*\bfor\b[^{}:]*\}/
output | Prints the sorted results | ['apple barn', 'bee happy', 'green leaf']\n3\n['a', 'b', 'g']
=== quiz
? What does this print?
```python
codes = ["ab", "AB", "cd"]
print(len({c.lower() for c in codes}))
```
- `3`
+ `2`
- `1`
> After `.lower()` the values are `"ab"`, `"ab"` and `"cd"`. A set keeps one `"ab"`, so there are 2 items.

? What type is `{}`?
- An empty set
+ An empty dict
- A syntax error
> Empty curly braces make a dict. Write `set()` for an empty set.

? You need the list of visitor names **in arrival order, duplicates included**. Which do you use?
+ A list comprehension
- A set comprehension
- A dict comprehension
> Sets drop duplicates and don't keep order. A list keeps every item in the order it came.
