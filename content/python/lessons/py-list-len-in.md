---
title: Length and Membership
kind: theory_practice
---
=== theory
`len()` works on lists just like on strings: it tells you how many items there are. And the `in` / `not in` operators you used with text also check whether a value is **in a list**:

```python
crew = ["Juno", "Ozzy", "Bea"]
print(len(crew))          # 3
print("Ozzy" in crew)     # True
print("Max" not in crew)  # True

if "Bea" in crew:
    print("Bea is on board!")
```

Membership checks compare whole items, so `"Oz" in crew` is `False`. These two tools are perfect inside functions that work with **any** list you pass in.
=== task
1. Store the number of guests in `count` using `len()`, then print `4 guests` using an f-string.
2. Write a function `is_invited(guests, name)` that **returns** `True` if `name` is in the `guests` list and `False` otherwise.
3. The starter's last two lines use your function. The full output should be:

```
4 guests
Max is invited
Leo is not on the list
```
=== hint
`count = len(guests)` and `print(f"{count} guests")`. The function can simply be `return name in guests`.
=== starter
guests = ["Ivy", "Max", "Zoe", "Sam"]

# Your code here


def is_invited(guests, name):
    pass


if is_invited(guests, "Max"):
    print("Max is invited")
if not is_invited(guests, "Leo"):
    print("Leo is not on the list")
=== solution
guests = ["Ivy", "Max", "Zoe", "Sam"]

count = len(guests)
print(f"{count} guests")


def is_invited(guests, name):
    return name in guests


if is_invited(guests, "Max"):
    print("Max is invited")
if not is_invited(guests, "Leo"):
    print("Leo is not on the list")
=== tests
code | Uses len() | /len\s*\(\s*guests\s*\)/
expr | count is 4 | count == 4
expr | is_invited works with other lists | is_invited(["Ada", "Bo"], "Bo") is True and is_invited(["Ada", "Bo"], "Cy") is False and is_invited([], "Ada") is False
output | Prints the guest report | 4 guests\nMax is invited\nLeo is not on the list
