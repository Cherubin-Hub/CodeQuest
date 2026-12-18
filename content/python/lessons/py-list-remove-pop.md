---
title: Removing Items
kind: theory_practice
---
=== theory
There are two main ways to take items out of a list:

- `.remove(value)` deletes the **first** item equal to that value. If the value isn't in the list, you get a `ValueError`.
- `.pop(index)` removes the item **at** an index and **gives it back** to you. With no index, `.pop()` removes the **last** item.

```python
deck = ["ace", "joker", "king", "queen", "joker"]
deck.remove("joker")       # only the first joker goes
top = deck.pop()           # removes and returns "joker"
bottom = deck.pop(0)       # removes and returns "ace"
print(deck)                # ['king', 'queen']
print(top, bottom)         # joker ace
```

Use `remove` when you know **what** to delete, and `pop` when you know **where** it is, or when you want to keep the removed item. Like `.append()`, both change the list itself, even when called inside a function.
=== task
Using the `cart` list:

1. Remove `"candy"` by value.
2. Pop the **last** item and store it in `last_item`.
3. Pop the **first** item and store it in `first_item`.
4. Print `cart`, then print `last_item` and `first_item` on one line.

Expected output:

```
['bread', 'eggs']
juice milk
```
=== hint
Do the steps in the task's order. `.remove()` takes the value, `.pop()` with nothing in the brackets takes the last item, and `.pop()` with an index takes the item at that spot. Store what `pop` gives back: `last_item = cart.___()`.
=== starter
cart = ["milk", "bread", "candy", "eggs", "juice"]

# Your code here

=== solution
cart = ["milk", "bread", "candy", "eggs", "juice"]

cart.remove("candy")
last_item = cart.pop()
first_item = cart.pop(0)

print(cart)
print(last_item, first_item)
=== tests
code | Uses .remove() | /\.remove\s*\(\s*["']candy["']\s*\)/
code | Uses .pop() | /\.pop\s*\(/
expr | pop() results were saved | last_item == "juice" and first_item == "milk"
expr | cart has two items left | cart == ["bread", "eggs"]
output | Prints the cart and the popped items | ['bread', 'eggs']\njuice milk
=== quiz
? What does this print?
```python
flavors = ["mint", "lemon", "mint"]
flavors.remove("mint")
print(flavors)
```
+ `['lemon', 'mint']`
- `['lemon']`
- `['mint', 'lemon']`
> `.remove()` deletes only the **first** item that matches. The second `"mint"` stays.

? What does this print?
```python
tools = ["saw", "drill", "tape"]
item = tools.pop()
print(item)
```
- `saw`
+ `tape`
- `['saw', 'drill']`
> With no index, `.pop()` removes the **last** item and gives it back, so `item` is `"tape"`.

? You want to take out the item at index `2` of `shelf` **and** keep it in a variable. Which line does that?
+ `book = shelf.pop(2)`
- `book = shelf.remove(2)`
- `book = shelf[2]`
> `.pop(2)` takes the item out and gives it back. `shelf[2]` only reads the item and leaves it in the list, and `.remove()` looks for a value, not a position.
