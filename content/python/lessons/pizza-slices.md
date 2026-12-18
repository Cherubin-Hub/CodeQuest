---
title: Step 2: Counting Pizzas
kind: theory_practice
xp: 15
---
=== theory
Each pizza has 8 slices. To find how many pizzas to order, divide the total slices by 8. But you can't order 2.6 pizzas!

Floor division `//` gives the whole pizzas, and `%` gives the leftover slices. If anything is left over, we need one extra pizza, so nobody goes hungry:

```python
needed = 19
boxes = needed // 6       # 3 full boxes
if needed % 6 > 0:        # 1 left over...
    boxes += 1            # ...so grab one more box
print(boxes)              # 4
```

A value that never changes, like slices per pizza, is written in UPPER_CASE by convention.
=== task
Below the `# Step 2` comment:

1. Create `SLICES_PER_PIZZA = 8`.
2. Create `total_slices` as `guests * slices_per_person`.
3. Create `pizzas` with `//`, then use an `if` with `%` to add one pizza when there are leftover slices.
4. Print `Total slices: ` and `Pizzas to order: ` lines.

Expected output:

```
Welcome to the pizza party! Guests: 7
Total slices: 21
Pizzas to order: 3
```
=== hint
`//` by `SLICES_PER_PIZZA` gives the full pizzas. Then use `%` to find the leftover slices: if there are more than 0, add 1 to `pizzas`. The example in the theory has the same shape.
=== starter
# Pizza Party Planner
guests = 7
slices_per_person = 3

print(f"Welcome to the pizza party! Guests: {guests}")

# Step 2: work out total_slices and pizzas (round up!)

=== solution
# Pizza Party Planner
guests = 7
slices_per_person = 3

print(f"Welcome to the pizza party! Guests: {guests}")

SLICES_PER_PIZZA = 8
total_slices = guests * slices_per_person
pizzas = total_slices // SLICES_PER_PIZZA
if total_slices % SLICES_PER_PIZZA > 0:
    pizzas += 1

print(f"Total slices: {total_slices}")
print(f"Pizzas to order: {pizzas}")
=== tests
expr | total_slices is 21 | total_slices == 21
expr | pizzas rounds up to 3 | pizzas == 3
code | Uses // and % | /\/\/[\s\S]*%|%[\s\S]*\/\//
code | Rounds up with an if | /\bif\b[^\n]*%/
output | Prints the full plan so far | Welcome to the pizza party! Guests: 7\nTotal slices: 21\nPizzas to order: 3
