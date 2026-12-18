---
title: Generic Functions and Classes
kind: theory_practice
---
=== theory
Some functions don't care what type of item they handle, but the types still need to *match*. A function that returns the last item of a list gives back whatever the list holds. Write that link with a **type parameter** in square brackets after the name:

```python
def newest[T](items: list[T]) -> T:
    return items[-1]

newest([4, 8, 15])          # a checker knows this is an int
newest(["Azul", "Catan"])   # and this one is a str
```

`T` is a placeholder type. It means "whatever type the list holds, the result is that same type". Without generics you'd write `-> object` and lose that information.

Classes work the same way. The parameter can be used throughout the body:

```python
class Crate[T]:
    def __init__(self, item: T) -> None:
        self.item = item

    def open(self) -> T:
        return self.item

apples = Crate("apples")   # Crate[str]
coins = Crate[int](50)     # you can also name the type
```

This bracket syntax arrived in Python 3.12. Older code uses `TypeVar` and `Generic` from `typing` for the same idea. Like all hints, `T` isn't checked at runtime: `Crate[int]("oops")` still runs.
=== task
Make two generic tools for a board game café.

1. `pair_up[T](items: list[T]) -> list[tuple[T, T]]` pairs items in order: the 1st with the 2nd, the 3rd with the 4th, and so on. A leftover last item is left out.
2. A generic class `Shelf[T]` that works as a stack:
   - `__init__(self) -> None` starts with an empty list in `self._items`
   - `add(self, item: T) -> None` puts an item on top
   - `take(self) -> T` removes and returns the top (most recently added) item
   - `__len__(self) -> int` returns how many items it holds

Then run the code at the bottom of the starter. Expected output:

```
Matches: [('Ada', 'Ben'), ('Cy', 'Dee')]
Dice pairs: [(4, 6), (1, 3)]
Shelf holds 3 games
Took: Azul
Shelf holds 2 games
```
=== hint
`zip(items[::2], items[1::2])` lines up the 1st/2nd, 3rd/4th items. For the stack, `append()` and `pop()` are all you need.
=== starter
# Your code here: pair_up and Shelf


# Uncomment these lines when your code is ready:
# print("Matches:", pair_up(["Ada", "Ben", "Cy", "Dee", "Eli"]))
# print("Dice pairs:", pair_up([4, 6, 1, 3]))
# shelf = Shelf[str]()
# for game in ["Catan", "Carcassonne", "Azul"]:
#     shelf.add(game)
# print(f"Shelf holds {len(shelf)} games")
# print("Took:", shelf.take())
# print(f"Shelf holds {len(shelf)} games")
=== solution
def pair_up[T](items: list[T]) -> list[tuple[T, T]]:
    return list(zip(items[::2], items[1::2]))


class Shelf[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def add(self, item: T) -> None:
        self._items.append(item)

    def take(self) -> T:
        return self._items.pop()

    def __len__(self) -> int:
        return len(self._items)


print("Matches:", pair_up(["Ada", "Ben", "Cy", "Dee", "Eli"]))
print("Dice pairs:", pair_up([4, 6, 1, 3]))
shelf = Shelf[str]()
for game in ["Catan", "Carcassonne", "Azul"]:
    shelf.add(game)
print(f"Shelf holds {len(shelf)} games")
print("Took:", shelf.take())
print(f"Shelf holds {len(shelf)} games")
=== tests
code | pair_up uses the [T] syntax | /def\s+pair_up\s*\[\s*\w+\s*\]/
code | Shelf uses the [T] syntax | /class\s+Shelf\s*\[\s*\w+\s*\]/
expr | pair_up() works for any type | pair_up([1, 2, 3, 4]) == [(1, 2), (3, 4)] and pair_up(["solo"]) == [] and pair_up([True, False, True]) == [(True, False)]
expr | Shelf works as a stack | (lambda s: [s.add(x) for x in ["Go", "Uno", "Risk"]] and s.take() == "Risk" and s.take() == "Uno" and len(s) == 1)(Shelf())
output | Prints the matches and the shelf | Matches: [('Ada', 'Ben'), ('Cy', 'Dee')]\nDice pairs: [(4, 6), (1, 3)]\nShelf holds 3 games\nTook: Azul\nShelf holds 2 games
=== quiz
? In `def newest[T](items: list[T]) -> T:`, what does `T` promise?
- `T` is a short name for `type`, so any value can come back
+ The returned value has the same type as the list's items
- The list may only hold `tuple` items
- Python will raise an error if the items have different types
> `T` stands for one type, chosen by each call. A list of strings gives back a string, a list of ints gives back an int.

? What does this print?
```python
class Crate[T]:
    def __init__(self, item: T) -> None:
        self.item = item

print(Crate[int]("hay").item)
```
- A `TypeError`, because `"hay"` isn't an int
+ `hay`
- `None`
> Type parameters are hints too, so nothing is checked at runtime. A type checker would flag this line, though.

? Which line declares a generic class in modern Python (3.12+)?
- `class Crate<T>:`
- `class Crate(T):`
+ `class Crate[T]:`
- `generic class Crate[T]:`
> Python uses square brackets after the name. `class Crate(T):` would try to inherit from a class called `T`.
