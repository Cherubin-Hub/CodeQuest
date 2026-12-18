---
title: Step 4: Splitting the Bill
kind: theory_practice
xp: 15
---
=== theory
Fair is fair: everyone chips in the same amount. Dividing the bill by the number of guests usually gives a long float, so format it with `:.2f`:

```python
bill = 25.0
friends = 3
share = bill / friends          # 8.333333333333334
print(f"Each pays ${share:.2f}")  # Each pays $8.33
```

But a "split" with one guest is a bit lonely. A quick `if`/`else` lets the planner say something special in that case.
=== task
Below the `# Step 4` comment:

1. Create `cost_per_guest` as `total_cost` divided by `guests`.
2. If `guests` is `1`, print `Party of one? More pizza for you!`
3. Otherwise, print `Each guest pays: $` followed by the cost per guest with 2 decimals.

Expected output:

```
Welcome to the pizza party! Guests: 7
Total slices: 21
Pizzas to order: 3
Total cost: $41.50
Each guest pays: $5.93
```
=== hint
Divide first. Then use `if`/`else`: check whether `guests` equals `1` (remember, comparing uses `==`), and print the share with `:.2f` in the `else` branch.
=== starter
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

price_per_pizza = 12.5
delivery_fee = 4.0
total_cost = pizzas * price_per_pizza + delivery_fee

print(f"Total cost: ${total_cost:.2f}")

# Step 4: split the bill between the guests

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

price_per_pizza = 12.5
delivery_fee = 4.0
total_cost = pizzas * price_per_pizza + delivery_fee

print(f"Total cost: ${total_cost:.2f}")

cost_per_guest = total_cost / guests
if guests == 1:
    print("Party of one? More pizza for you!")
else:
    print(f"Each guest pays: ${cost_per_guest:.2f}")
=== tests
expr | cost_per_guest is the bill divided by guests | abs(cost_per_guest - 41.5 / 7) < 1e-9
code | Checks for a single guest | /if\s+(guests\s*(==|!=|<=|>)\s*1\b|guests\s*(<|>=)\s*2\b|1\s*(==|!=|>=|<)\s*guests\b|2\s*(>|<=)\s*guests\b)/
code | Has the special message | /Party of one\? More pizza for you!/
code | Formats with .2f | /cost_per_guest:\.2f/
output | Prints the full plan so far | Welcome to the pizza party! Guests: 7\nTotal slices: 21\nPizzas to order: 3\nTotal cost: $41.50\nEach guest pays: $5.93
