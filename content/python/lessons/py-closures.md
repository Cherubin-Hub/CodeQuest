---
title: Closures
kind: theory_practice
---
=== theory
You can define a function **inside** another function, and even return it. The inner function remembers the variables around it, even after the outer function has finished. That remembering inner function is called a **closure**.

```python
def make_sign(stage):
    def announce(band):
        return f"{band} plays the {stage} stage"
    return announce

main = make_sign("Main")
tent = make_sign("Tent")
print(main("The Comets"))   # The Comets plays the Main stage
print(tent("Low Tide"))     # Low Tide plays the Tent stage
```

Each call to `make_sign` builds a fresh `announce` with its own `stage`. Functions that build functions like this are often called **factories**.

Reading an outer variable just works. To **change** one, declare it `nonlocal` first. Otherwise, `count += 1` would try to create a new local variable and fail with `UnboundLocalError`.

```python
def make_clicker():
    count = 0
    def click():
        nonlocal count
        count += 1
        return count
    return click

door = make_clicker()
door()
print(door())   # 2
```
=== task
Help a music festival box office.

1. Write `make_discount(percent)`. It returns a function that takes a `price` and returns the price with `percent` taken off, rounded to 2 decimals: `round(price * (100 - percent) / 100, 2)`.
2. Write `make_ticket_counter(limit)`. It returns a function `sell()` that takes no arguments. Each call sells one ticket and returns `"Ticket <n>"` (`n` counts from 1). Once `limit` tickets are sold, every further call returns `"Sold out"` without counting. Use `nonlocal`.

Each counter must keep its own count. The starter prints some results. Expected output:

```
64.0
40.0
Ticket 1
Ticket 2
Sold out
```
=== hint
Inside `make_ticket_counter`, start with `sold = 0`. In `sell()`, write `nonlocal sold`, return `"Sold out"` if `sold >= limit`, otherwise add 1 and return the ticket.
=== starter
def make_discount(percent):
    def apply(price):
        # Your code here
        return price
    return apply


def make_ticket_counter(limit):
    sold = 0

    def sell():
        # Your code here (remember nonlocal)
        return "Sold out"
    return sell


early_bird = make_discount(20)
student = make_discount(50)
gate = make_ticket_counter(2)

print(early_bird(80))
print(student(80))
print(gate())
print(gate())
print(gate())
=== solution
def make_discount(percent):
    def apply(price):
        return round(price * (100 - percent) / 100, 2)
    return apply


def make_ticket_counter(limit):
    sold = 0

    def sell():
        nonlocal sold
        if sold >= limit:
            return "Sold out"
        sold += 1
        return f"Ticket {sold}"
    return sell


early_bird = make_discount(20)
student = make_discount(50)
gate = make_ticket_counter(2)

print(early_bird(80))
print(student(80))
print(gate())
print(gate())
print(gate())
=== tests
expr | make_discount returns a working discount | make_discount(10)(50) == 45.0 and make_discount(25)(12) == 9.0
expr | A counter sells up to its limit | (lambda sell: [sell(), sell(), sell(), sell()])(make_ticket_counter(3)) == ["Ticket 1", "Ticket 2", "Ticket 3", "Sold out"]
expr | Each counter keeps its own count | (lambda a, b: (a(), a(), b()))(make_ticket_counter(5), make_ticket_counter(5)) == ("Ticket 1", "Ticket 2", "Ticket 1")
code | Uses nonlocal | /\bnonlocal\s+\w+/
output | Prints the box office results | 64.0\n40.0\nTicket 1\nTicket 2\nSold out
=== quiz
? What does this print?
```python
def make_adder(extra):
    def add(n):
        return n + extra
    return add

add_five = make_adder(5)
print(add_five(3))
```
- `5`
+ `8`
- `3`
> `add_five` remembers `extra = 5` from the call that created it, so `add_five(3)` is `3 + 5`.

? In `make_clicker`, what happens if you leave out the `nonlocal count` line?
- Nothing changes; it still counts
+ Calling `click()` raises `UnboundLocalError`
- `count` becomes a global variable
> Assigning to `count` inside `click` makes it a new local variable, and `count += 1` then reads it before it has a value.

? What does this print, using `make_clicker` from the theory?
```python
a = make_clicker()
b = make_clicker()
a()
a()
print(b())
```
+ `1`
- `3`
- `2`
> Each call to `make_clicker` creates its own `count`, so `b` starts from zero no matter how often `a` was clicked.
