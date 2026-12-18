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
2. Write a function `is_invited(people, name)` that **returns** `True` if `name` is in the `people` list and `False` otherwise.
3. The starter's last two lines use your function. The full output should be:

```
4 guests
Max is invited
Leo is not on the list
```
=== hint
Use `len()` on the `guests` list for `count`, then put `count` in your f-string. In the function, an `in` check already gives `True` or `False`, so you can `return` it directly without an `if`.
=== starter
guests = ["Ivy", "Max", "Zoe", "Sam"]

# Your code here


def is_invited(people, name):
    pass  # placeholder: replace this with your code


if is_invited(guests, "Max"):
    print("Max is invited")
if not is_invited(guests, "Leo"):
    print("Leo is not on the list")
=== solution
guests = ["Ivy", "Max", "Zoe", "Sam"]

count = len(guests)
print(f"{count} guests")


def is_invited(people, name):
    return name in people


if is_invited(guests, "Max"):
    print("Max is invited")
if not is_invited(guests, "Leo"):
    print("Leo is not on the list")
=== tests
code | Uses len() | /len\s*\(\s*guests\s*\)/
expr | count is 4 | count == 4
expr | is_invited works with other lists | is_invited(["Ada", "Bo"], "Bo") is True and is_invited(["Ada", "Bo"], "Cy") is False and is_invited([], "Ada") is False
output | Prints the guest report | 4 guests\nMax is invited\nLeo is not on the list
=== quiz
? What does this print?
```python
crew = ["Juno", "Ozzy", "Bea"]
print(len(crew))
```
- `2`
+ `3`
- `11`
> For a list, `len()` counts the items, not the letters inside them.

? With `crew = ["Juno", "Ozzy", "Bea"]`, what is `"Oz" in crew`?
- `True`
+ `False`
- An error
> `in` compares whole items. `"Oz"` is only part of `"Ozzy"`, so it isn't an item of the list.

? What does this print?
```python
def has_room(seats):
    return len(seats) < 4

print(has_room(["A", "B", "C", "D"]))
```
- `True`
+ `False`
- `4`
> The list has 4 items, and `4 < 4` is `False`. The function returns the result of the comparison.
