---
title: Adding Items
kind: theory_practice
---
=== theory
Lists can grow! Two **methods** (tools that belong to the list, used with a dot) add items:

- `.append(item)` adds the item to the **end**.
- `.insert(index, item)` puts the item **at** that index and shifts the rest to the right.

```python
queue = ["Sam", "Ria"]
queue.append("Theo")      # ['Sam', 'Ria', 'Theo']
queue.insert(0, "Gus")    # ['Gus', 'Sam', 'Ria', 'Theo']
```

`append` is great inside a loop, building a list one item at a time from an empty start:

```python
evens = []
for n in range(2, 9, 2):
    evens.append(n)
print(evens)   # [2, 4, 6, 8]
```

**Lists inside functions.** `.append()` and `list[i] = ...` change **the list itself**, not the name. A function that receives a list, or uses a global list, changes the same list the rest of the program sees, so it needs no `return`:

```python
def add_guest(names, guest):
    names.append(guest)

party = ["Ada"]
add_guest(party, "Bo")
print(party)   # ['Ada', 'Bo']
```

The same goes for `b = a`: it gives one list a second name, not a copy, so `b.append(...)` changes `a` too. Only assigning a whole new value with `=` (like `names = []`) inside a function makes a new local variable instead.
=== task
1. Write a function `add_quest(log, quest)` that appends `quest` to the end of `log`. It needs no `return`.
2. Call `add_quest(quest_log, "Cross the bridge")`.
3. Insert `"Talk to the elder"` at the **start** of `quest_log`.
4. Use a `for` loop with `range()` and `.append()` to fill `stars` with the numbers `1` to `5`.
5. The starter prints `quest_log`, then `stars`.

Expected output:

```
['Talk to the elder', 'Find the map', 'Cross the bridge']
[1, 2, 3, 4, 5]
```
=== hint
Inside `add_quest`, call `.append()` on the `log` parameter. For the start of the list, `.insert()` needs the index `0` first. For `stars`, remember that the end of `range(1, ___)` is not included.
=== starter
def add_quest(log, quest):
    pass  # placeholder: replace this with your code


quest_log = ["Find the map"]
stars = []

# Your code here

print(quest_log)
print(stars)
=== solution
def add_quest(log, quest):
    log.append(quest)


quest_log = ["Find the map"]
stars = []

add_quest(quest_log, "Cross the bridge")
quest_log.insert(0, "Talk to the elder")

for n in range(1, 6):
    stars.append(n)

print(quest_log)
print(stars)
=== tests
expr | add_quest() changes the list it is given | (lambda q: (add_quest(q, "Rest"), q)[1] == ["Go", "Rest"])(["Go"])
code | Calls add_quest() with quest_log | /add_quest\s*\(\s*quest_log\s*,/
code | Uses .insert() at index 0 | /\.insert\s*\(\s*0\s*,/
code | Fills stars with a loop and .append() | /for\s+\w+\s+in\s+range\s*\([\s\S]*stars\s*\.\s*append\s*\(/
output | Prints both lists | ['Talk to the elder', 'Find the map', 'Cross the bridge']\n[1, 2, 3, 4, 5]
=== quiz
? What does this print?
```python
line = ["Ana", "Ben"]
line.insert(0, "Cleo")
print(line)
```
+ `['Cleo', 'Ana', 'Ben']`
- `['Ana', 'Ben', 'Cleo']`
- `['Cleo', 'Ben']`
> `.insert(0, ...)` puts the item at the start and shifts the others to the right. Nothing is replaced.

? What does this print?
```python
def add_plant(shelf, plant):
    shelf.append(plant)

pots = ["fern"]
add_plant(pots, "cactus")
print(pots)
```
- `['fern']`, because the function has no `return`
+ `['fern', 'cactus']`
- `None`
> `shelf` is another name for the same list as `pots`, so `.append()` inside the function changes the original list.

? What does this print?
```python
a = [1, 2]
b = a
b.append(3)
print(a)
```
- `[1, 2]`
+ `[1, 2, 3]`
- `[3]`
> `b = a` doesn't copy the list. Both names point to the same list, so appending through `b` changes what `a` shows too.
