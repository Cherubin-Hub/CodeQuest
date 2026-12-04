---
title: Variables
kind: theory_practice
---
=== theory
A **variable** is a named box that stores a value. You create one with `=`:

```python
hero = "Luna"
coins = 50
print(hero, "has", coins, "coins")
```

The name goes on the left, the value on the right. After that, using the name gives you the value back.

Variables can change. Just assign a new value, and the old one is replaced:

```python
coins = 50
coins = 75
print(coins)   # 75
```

In Python you don't need a special keyword to create a variable: the first assignment creates it. The `=` sign means "store", not "is equal to" in the maths sense. Python runs top to bottom, so a variable must be assigned *before* you use it.
=== task
1. Create a variable `pet_name` with the value `"Biscuit"`.
2. Create a variable `pet_age` with the value `2`.
3. Then change `pet_age` to `3` (it had a birthday!).
4. Print them with one `print()` call so the output is exactly:

```
Biscuit is 3 years old
```
=== hint
`print(pet_name, "is", pet_age, "years old")`
=== starter
# Your code here
=== solution
pet_name = "Biscuit"
pet_age = 2
pet_age = 3
print(pet_name, "is", pet_age, "years old")
=== tests
expr | pet_name is "Biscuit" | pet_name == "Biscuit"
expr | pet_age is 3 | pet_age == 3
code | pet_age is reassigned | /pet_age\s*=\s*2[\s\S]*pet_age\s*=\s*3/
output | Prints the sentence | Biscuit is 3 years old
