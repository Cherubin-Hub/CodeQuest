---
title: Unpacking
kind: theory_practice
---
=== theory
**Unpacking** pulls a tuple (or list) apart into separate variables in one line. Put the names on the left, separated by commas:

```python
champion = ("Rook", 31)
name, wins = champion
print(name, wins)       # Rook 31
```

The number of names must match the number of items, or Python raises a `ValueError`.

That makes **swapping** two values a one-liner. The right side builds a tuple first, then it's unpacked into the names on the left:

```python
attack, defense = 5, 9
attack, defense = defense, attack
print(attack, defense)  # 9 5
```

When you only care about some items, a **starred** name collects all the leftovers into a **list**:

```python
dice = [6, 2, 5, 3]
first, *rest = dice
print(first, rest)      # 6 [2, 5, 3]

top, *middle, bottom = dice
print(middle)           # [2, 5]
```

Only one name can have a star, and it gets `[]` if nothing is left over.
=== task
1. Unpack `winner` into `name` and `points`, and print `<name> wins with <points> points`.
2. Unpack `turn_order` into `first`, `middle` (with a star) and `last`. Print `<first> starts, <last> ends`, then print `Middle: <middle>`.
3. Swap `left` and `right` in a single line, then print `Colors swapped: <left> <right>`.

Expected output:

```
Mira wins with 42 points
Tess starts, Lio ends
Middle: ['Odin', 'Pax']
Colors swapped: blue red
```
=== hint
`first, *middle, last = turn_order` and `left, right = right, left`.
=== starter
winner = ("Mira", 42)
turn_order = ["Tess", "Odin", "Pax", "Lio"]
left, right = "red", "blue"

# Your code here

=== solution
winner = ("Mira", 42)
turn_order = ["Tess", "Odin", "Pax", "Lio"]
left, right = "red", "blue"

name, points = winner
print(f"{name} wins with {points} points")

first, *middle, last = turn_order
print(f"{first} starts, {last} ends")
print(f"Middle: {middle}")

left, right = right, left
print(f"Colors swapped: {left} {right}")
=== tests
expr | winner is unpacked | name == "Mira" and points == 42
expr | turn_order is unpacked with a star | first == "Tess" and middle == ["Odin", "Pax"] and last == "Lio"
expr | left and right are swapped | left == "blue" and right == "red"
code | Swaps in one line | /\bleft\s*,\s*right\s*=\s*right\s*,\s*left\b/
code | Uses a starred name | /\*\s*middle\b/
output | Prints the game summary | Mira wins with 42 points\nTess starts, Lio ends\nMiddle: ['Odin', 'Pax']\nColors swapped: blue red
=== quiz
? What happens when this runs?
```python
a, b = (1, 2, 3)
```
- `a` is `1` and `b` is `2`
- `a` is `1` and `b` is `(2, 3)`
+ It raises a `ValueError`
> There are three items but only two names. Use a starred name like `a, *b` to collect the extras.

? What does this print?
```python
head, *tail = ["kite"]
print(tail)
```
- `None`
+ `[]`
- `['kite']`
> `head` takes the only item, so the starred name collects nothing: an empty list.

? What does this print?
```python
x, y = 1, 2
x, y = y, x
print(x, y)
```
- `1 2`
+ `2 1`
- `2 2`
> The right side is evaluated first into `(2, 1)`, then unpacked, so the values swap.
