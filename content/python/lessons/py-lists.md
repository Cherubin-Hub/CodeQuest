---
title: Creating Lists
kind: theory_practice
---
=== theory
So far each variable has held **one** value. A **list** holds many values in order, all inside one variable. Write the items between square brackets `[]`, separated by commas:

```python
party = ["knight", "archer", "healer"]
lucky_numbers = [7, 13, 21]
profile = ["Bolt", 4, 12.5, True]   # types can be mixed
loot = []                           # an empty list, ready to fill later

print(party)
print(loot)
```

Output:

```
['knight', 'archer', 'healer']
[]
```

Notice that Python prints lists with square brackets and shows strings in single quotes. An empty list `[]` is handy when you want to collect things as your program runs.
=== task
Create three lists:

- `inventory` containing the strings `"sword"`, `"shield"` and `"potion"` (in that order)
- `pet` containing `"Rex"`, `7` and `True`
- `empty_bag`, an empty list

Then print all three, one per line. Expected output:

```
['sword', 'shield', 'potion']
['Rex', 7, True]
[]
```
=== hint
`inventory = ["sword", "shield", "potion"]` and `empty_bag = []`. Then `print(inventory)` and so on.
=== starter
# Create your three lists, then print them
# Your code here

=== solution
inventory = ["sword", "shield", "potion"]
pet = ["Rex", 7, True]
empty_bag = []

print(inventory)
print(pet)
print(empty_bag)
=== tests
expr | inventory has the three items | inventory == ["sword", "shield", "potion"]
expr | pet mixes a string, a number and a boolean | pet == ["Rex", 7, True] and pet[2] is True
expr | empty_bag is an empty list | empty_bag == [] and isinstance(empty_bag, list)
output | Prints all three lists | ['sword', 'shield', 'potion']\n['Rex', 7, True]\n[]
