---
title: Recap: Backpack Manager
kind: mastery
---
=== theory
Quick recap of your list toolkit:

- Create lists with `[]`; read items with `bag[0]` or `bag[-1]`.
- Change an item with `bag[1] = "new"`.
- Add with `.append(x)` or `.insert(i, x)`.
- Remove with `.remove(x)` or `.pop(i)`; `pop` gives the item back.
- `len(bag)` counts items and `x in bag` checks membership.
- A function that changes a list it receives changes the original list.

Time to combine them into a small backpack manager!
=== task
Write a function `pack(bag, item)` that checks things in this order:

1. If `item` is already in `bag`, return `"<item> is already packed"`.
2. Otherwise, if the bag already holds **4 or more** items, return `"Backpack is full"`.
3. Otherwise, append `item` to `bag` and return `"Packed <item>"`.

Then, below the function (where the starter shows), pop the **first** item of `backpack` into `dropped`. The full output should be:

```
Packed rope
map is already packed
Packed snack
Backpack is full
Dropped map
['water', 'rope', 'snack']
```
=== hint
Check the rules in the task's order, each with its own `return`: first membership with `in`, then the size with `len()`. Only append when both checks pass. For the drop, `pop` the item at index `0` instead of setting `None`.
=== starter
def pack(bag, item):
    pass  # placeholder: replace this with your code


backpack = ["map", "water"]
print(pack(backpack, "rope"))
print(pack(backpack, "map"))
print(pack(backpack, "snack"))
print(pack(backpack, "tent"))

dropped = None  # replace None: pop the first item
print(f"Dropped {dropped}")
print(backpack)
=== solution
def pack(bag, item):
    if item in bag:
        return f"{item} is already packed"
    if len(bag) >= 4:
        return "Backpack is full"
    bag.append(item)
    return f"Packed {item}"


backpack = ["map", "water"]
print(pack(backpack, "rope"))
print(pack(backpack, "map"))
print(pack(backpack, "snack"))
print(pack(backpack, "tent"))

dropped = backpack.pop(0)
print(f"Dropped {dropped}")
print(backpack)
=== tests
expr | Packs a new item into the bag | (lambda b: pack(b, "lamp") == "Packed lamp" and b == ["key", "lamp"])(["key"])
expr | Refuses duplicates | pack(["coin", "gem"], "gem") == "gem is already packed"
expr | Refuses when the bag is full | (lambda b: pack(b, "e") == "Backpack is full" and len(b) == 4)(["a", "b", "c", "d"])
code | Uses pop(0) | /\.pop\s*\(\s*0\s*\)/
output | Prints the full backpack log | Packed rope\nmap is already packed\nPacked snack\nBackpack is full\nDropped map\n['water', 'rope', 'snack']
