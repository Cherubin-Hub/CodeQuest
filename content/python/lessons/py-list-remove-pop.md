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

Use `remove` when you know **what** to delete, and `pop` when you know **where** it is, or when you want to keep the removed item.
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
`cart.remove("candy")`, `last_item = cart.pop()`, `first_item = cart.pop(0)`, then `print(last_item, first_item)`.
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
