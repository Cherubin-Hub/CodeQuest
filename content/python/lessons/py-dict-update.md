---
title: Changing a Dictionary
kind: theory_practice
---
=== theory
Dictionaries can change after you create them. The same square-bracket assignment both **adds** a new key and **changes** an existing one:

```python
lockers = {"Ana": 12, "Raj": 7}
lockers["Zoe"] = 30   # new key: added
lockers["Raj"] = 8    # existing key: value replaced
print(lockers)        # {'Ana': 12, 'Raj': 8, 'Zoe': 30}
```

To remove a pair, you have two tools:

| Tool | What it does |
|------|--------------|
| `del lockers["Ana"]` | Deletes the pair. `KeyError` if the key is missing. |
| `lockers.pop("Zoe")` | Deletes the pair **and returns its value**. |
| `lockers.pop("Kim", None)` | Returns the default (`None`) instead of failing when the key is missing. |

```python
freed = lockers.pop("Zoe")
print(freed)    # 30
print(lockers)  # {'Ana': 12, 'Raj': 8}
```

Use `del` when you just want the pair gone, and `pop()` when you still need the value it held.
=== task
An aquarium keeps a count of animals per tank in `tanks`. Update it in this order:

1. Add `"jellyfish"` with `12`.
2. Change `"seahorse"` to `5`.
3. Delete `"octopus"` with `del`.
4. Remove `"clownfish"` with `pop()` and store its value in `moved`.
5. Print `Moved 6 clownfish` using `moved`, then print `tanks`.

Expected output:

```
Moved 6 clownfish
{'seahorse': 5, 'turtle': 2, 'jellyfish': 12}
```
=== hint
`tanks["jellyfish"] = 12` adds a pair; `moved = tanks.pop("clownfish")` removes one and hands you the value.
=== starter
tanks = {"clownfish": 6, "seahorse": 3, "octopus": 1, "turtle": 2}

# Your code here

=== solution
tanks = {"clownfish": 6, "seahorse": 3, "octopus": 1, "turtle": 2}

tanks["jellyfish"] = 12
tanks["seahorse"] = 5
del tanks["octopus"]
moved = tanks.pop("clownfish")

print(f"Moved {moved} clownfish")
print(tanks)
=== tests
expr | tanks has the right pairs | tanks == {"seahorse": 5, "turtle": 2, "jellyfish": 12}
expr | moved holds the clownfish count | moved == 6
code | Deletes with del | /\bdel\s+tanks\s*\[/
code | Removes with pop() | /tanks\.pop\s*\(/
output | Prints the move and the tanks | Moved 6 clownfish\n{'seahorse': 5, 'turtle': 2, 'jellyfish': 12}
=== quiz
? What does this print?
```python
scores = {"red": 3, "blue": 5}
scores["red"] = 4
scores["green"] = 1
print(scores)
```
- `{'red': 3, 'blue': 5, 'red': 4, 'green': 1}`
+ `{'red': 4, 'blue': 5, 'green': 1}`
- `{'green': 1, 'red': 4, 'blue': 5}`
> Assigning to an existing key replaces its value in place. A new key is added at the end.

? What is the difference between `del d["k"]` and `d.pop("k")`?
- `del` keeps the key but empties the value
- `pop()` only works on the last pair
+ Both remove the pair, but `pop()` also returns the removed value
> `del` is a statement that just deletes. `pop()` deletes and gives you the value back.

? What does `crates.pop("figs", 0)` return if `"figs"` isn't in `crates`?
+ `0`
- `None`
- It raises a `KeyError`
> With a second argument, `pop()` returns that default instead of raising an error.
