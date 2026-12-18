---
title: Chained Comparisons
kind: theory_practice
---
=== theory
Want to know if a value is *between* two others? In many languages you'd write two comparisons joined with `and`:

```python
temp = 22
print(temp >= 18 and temp <= 26)   # True
```

Python lets you **chain** them, just like in math:

```python
print(18 <= temp <= 26)            # True
```

Both lines mean the same thing: `temp` must be at least 18 **and** at most 26. The chained version is shorter and reads naturally: "18 is less than or equal to temp, which is less than or equal to 26".

You can chain any comparison operators, e.g. `1 < level < 10` or `a == b == c`. Each pair is checked, and the result is `True` only if every pair is `True`.
=== task
A coffee is perfect when its temperature is from 60 to 70 degrees (inclusive).

1. Create `perfect_coffee` with a **chained** comparison checking `60 <= coffee_temp <= 70`.
2. Create `is_teen` with a chained comparison: `age` is from 13 to 19 (inclusive).
3. Print both on one line.

Expected output:

```
True False
```
=== hint
Write the smallest allowed number, then the variable, then the biggest allowed number, joined with `<=`. Use the same pattern for `age`.
=== starter
coffee_temp = 65
age = 21
# Your code here
=== solution
coffee_temp = 65
age = 21
perfect_coffee = 60 <= coffee_temp <= 70
is_teen = 13 <= age <= 19
print(perfect_coffee, is_teen)
=== tests
code | Chains the coffee check | /60\s*<=\s*coffee_temp\s*<=\s*70|70\s*>=\s*coffee_temp\s*>=\s*60/
code | Chains the age check | /13\s*<=\s*age\s*<=\s*19|19\s*>=\s*age\s*>=\s*13/
expr | perfect_coffee is True | perfect_coffee is True
expr | is_teen is False | is_teen is False
output | Prints both results | True False
=== quiz
? What does this print?
```python
x = 15
print(10 < x < 20)
```
+ `True`
- `False`
- An error
> 10 is less than 15, and 15 is less than 20. Both pairs are `True`, so the result is `True`.

? Which of these means the same as `1 <= dice <= 6`?
- `dice >= 1 or dice <= 6`
+ `dice >= 1 and dice <= 6`
- `dice == 1 and dice == 6`
> A chain checks every pair, and all of them must be `True`. That's what `and` does.

? What does this print?
```python
score = 50
print(0 <= score < 50)
```
- `True`
+ `False`
- `50`
> `<` doesn't include the number itself. `50 < 50` is `False`, so the whole chain is `False`.
