---
title: Changing Items
kind: theory_practice
---
=== theory
Lists are **changeable** (programmers say *mutable*). To replace an item, assign a new value to its index:

```python
toppings = ["cheese", "olives", "ham"]
toppings[1] = "mushrooms"
print(toppings)   # ['cheese', 'mushrooms', 'ham']
```

Since `toppings[0]` behaves just like a variable, the shortcut operators work too:

```python
stamina = [30, 45, 60]
stamina[0] += 20      # 30 becomes 50
stamina[-1] -= 10     # 60 becomes 50
print(stamina)        # [50, 45, 50]
```

The list keeps the same length and order; only the value at that spot changes.
=== task
1. In `pets`, replace `"hamster"` with `"parrot"`.
2. In `scores`, set the **second** score to `60`.
3. Add `10` to the **last** score using `+=` and a negative index.
4. Print `pets`, then `scores`.

Expected output:

```
['cat', 'dog', 'parrot']
[40, 60, 80]
```
=== hint
Assign to a position with `list[index] = new_value`, counting from `0`: `"hamster"` is the third item. For the last score, put `-1` in the brackets and use `+=`.
=== starter
pets = ["cat", "dog", "hamster"]
scores = [40, 55, 70]

# Your code here

print(pets)
print(scores)
=== solution
pets = ["cat", "dog", "hamster"]
scores = [40, 55, 70]

pets[2] = "parrot"
scores[1] = 60
scores[-1] += 10

print(pets)
print(scores)
=== tests
expr | hamster was replaced by parrot | pets == ["cat", "dog", "parrot"]
expr | scores were updated | scores == [40, 60, 80]
code | Uses += with a negative index | /scores\s*\[\s*-1\s*\]\s*\+=\s*10/
output | Prints both lists | ['cat', 'dog', 'parrot']\n[40, 60, 80]
=== quiz
? What does this print?
```python
seats = ["A", "B", "C"]
seats[0] = "Z"
print(seats)
```
+ `['Z', 'B', 'C']`
- `['Z', 'A', 'B', 'C']`
- `['A', 'Z', 'C']`
> Assigning to index `0` replaces the first item. Nothing is added or shifted.

? What does this print?
```python
water = [5, 8, 3]
water[-1] += 4
print(water)
```
- `[9, 8, 3]`
+ `[5, 8, 7]`
- `[5, 8, 3, 4]`
> `water[-1]` is the last item, `3`. Adding `4` to it makes `7`.

? A list has 3 items. After `toppings[1] = "mushrooms"`, how many items does it have?
- 2
+ 3
- 4
> Changing an item replaces the value at that spot. The list keeps the same length.
