---
title: Step 1: Guest List
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first Python project: the **Pizza Party Planner**! Over five steps you will build a small program that works out how many pizzas to order, what it costs and how to split the bill.

Every good plan starts with the facts. We store them in variables with clear snake_case names so the rest of the program can use them:

```python
guests = 5
print(f"Party time! {guests} friends are coming.")
```

Later steps will build on these variables, so pick the names exactly as the task says.
=== task
1. Create a variable `guests` with the value `7`.
2. Create a variable `slices_per_person` with the value `3`.
3. Print a welcome message using an f-string:

```
Welcome to the pizza party! Guests: 7
```
=== hint
Write the two assignments first. Then copy the welcome text into an f-string and swap the `7` for `guests` in braces.
=== starter
# Pizza Party Planner
# Step 1: create guests and slices_per_person, then print the welcome

=== solution
# Pizza Party Planner
guests = 7
slices_per_person = 3

print(f"Welcome to the pizza party! Guests: {guests}")
=== tests
expr | guests is 7 | guests == 7
expr | slices_per_person is 3 | slices_per_person == 3
code | Uses an f-string with guests | /\bf["'][^"'\n]*\{guests\}/
output | Prints the welcome | Welcome to the pizza party! Guests: 7
