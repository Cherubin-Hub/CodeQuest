---
title: Container Classes
kind: theory_practice
---
=== theory
Lists work with `len()`, `[i]`, `in` and `for` loops. Your own classes can too, by defining four special methods:

| You write | Python calls |
|---|---|
| `len(box)` | `box.__len__()` |
| `box[2]` | `box.__getitem__(2)` |
| `"pen" in box` | `box.__contains__("pen")` |
| `for x in box:` | `box.__iter__()` |

Most container classes keep a list inside and hand each job to it:

```python
class Toolbox:
    def __init__(self):
        self._tools = []

    def __len__(self):
        return len(self._tools)

    def __getitem__(self, index):
        return self._tools[index]

    def __iter__(self):
        return iter(self._tools)
```

`iter(self._tools)` hands back the list's own "walker" object for the loop to use. You'll see exactly how that works in the Iterators chapter.

Because `__getitem__` passes the index straight to the list, negative indexes like `box[-1]` work for free. Write `__contains__` when membership needs a rule of its own, such as ignoring upper and lower case.
=== task
An aquarium tracks the fish in each tank. Finish the `Tank` class so it behaves like a container:

1. `__len__`: the number of fish.
2. `__getitem__(self, index)`: the fish at that index (negative indexes too).
3. `__contains__(self, fish)`: `True` if a fish with that name is in the tank, **ignoring case** (`"TANG" in tank` is `True`).
4. `__iter__`: loop over the fish names in the order they were added.

Keep the given lines at the bottom. Expected output:

```
3
clownfish goby
True
True
False
- clownfish
- tang
- goby
```
=== hint
For `__contains__`, compare lowercase versions: `fish.lower() in [f.lower() for f in self._fish]`.
=== starter
class Tank:
    def __init__(self, name):
        self.name = name
        self._fish = []

    def add(self, fish):
        self._fish.append(fish)

    # Your code here: __len__, __getitem__, __contains__ and __iter__


tank = Tank("Reef")
tank.add("clownfish")
tank.add("tang")
tank.add("goby")
print(len(tank))
print(tank[0], tank[-1])
print("tang" in tank)
print("TANG" in tank)
print("shark" in tank)
for fish in tank:
    print("-", fish)
=== solution
class Tank:
    def __init__(self, name):
        self.name = name
        self._fish = []

    def add(self, fish):
        self._fish.append(fish)

    def __len__(self):
        return len(self._fish)

    def __getitem__(self, index):
        return self._fish[index]

    def __contains__(self, fish):
        return fish.lower() in [f.lower() for f in self._fish]

    def __iter__(self):
        return iter(self._fish)


tank = Tank("Reef")
tank.add("clownfish")
tank.add("tang")
tank.add("goby")
print(len(tank))
print(tank[0], tank[-1])
print("tang" in tank)
print("TANG" in tank)
print("shark" in tank)
for fish in tank:
    print("-", fish)
=== tests
expr | len() counts the fish | (lambda t: (t.add("eel"), t.add("ray"), len(t) == 2 and len(Tank("y")) == 0)[-1])(Tank("x"))
expr | Indexing works, including negative indexes | (lambda t: (t.add("eel"), t.add("ray"), t[0] == "eel" and t[1] == "ray" and t[-1] == "ray")[-1])(Tank("x"))
expr | in ignores case | (lambda t: (t.add("Ray"), "ray" in t and "RAY" in t and "cod" not in t)[-1])(Tank("x"))
expr | Loops over the fish in order | (lambda t: (t.add("eel"), t.add("ray"), list(t) == ["eel", "ray"])[-1])(Tank("x"))
code | Defines __contains__ | /def\s+__contains__\s*\(/
output | Prints the tank details | 3\nclownfish goby\nTrue\nTrue\nFalse\n- clownfish\n- tang\n- goby
=== quiz
? Which method makes `len(shelf)` work?
- `__length__`
+ `__len__`
- `__size__`
- `__count__`
> `len()` calls the object's `__len__` method, which must return an int.

? What does this print?
```python
class Deck:
    def __init__(self):
        self._cards = ["ace", "king", "queen"]

    def __getitem__(self, index):
        return self._cards[index]

print(Deck()[-1])
```
- `ace`
+ `queen`
- An `IndexError`
> `__getitem__` passes `-1` straight to the list, and `-1` means the last item.

? A class defines `__contains__` that ignores case. Which expression calls it?
- `box.contains("Pen")`
+ `"Pen" in box`
- `box["Pen"]`
> The `in` operator calls `__contains__`. Square brackets call `__getitem__` instead.
