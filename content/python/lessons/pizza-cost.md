---
title: Step 3: The Bill
kind: theory_practice
xp: 15
---
=== theory
Now that we know how many pizzas to order, let's see what the party costs. The bill is the pizzas times their price, plus a one-time delivery fee:

```python
tacos = 4
taco_price = 2.25
service = 1.5
bill = tacos * taco_price + service
print(f"Bill: ${bill:.2f}")   # Bill: $10.50
```

Remember: `*` happens before `+`, so the fee is added only once. And `:.2f` keeps money looking like money.
=== task
Below the `# Step 3` comment:

1. Create `price_per_pizza = 12.5` and `delivery_fee = 4.0`.
2. Create `total_cost` as the pizzas times their price, plus the delivery fee.
3. Print the cost with 2 decimals and a `$` sign.

Expected output:

```
Welcome to the pizza party! Guests: 7
Total slices: 21
Pizzas to order: 3
Total cost: $41.50
```
=== hint
Multiply `pizzas` by `price_per_pizza`, then add the fee once. In the f-string, the `$` goes just before the braces and `:.2f` goes inside them.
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

# Step 3: add the prices and work out total_cost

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
=== tests
expr | Prices are set | price_per_pizza == 12.5 and delivery_fee == 4.0
expr | total_cost is 41.5 | total_cost == 41.5
code | Calculates from pizzas | /pizzas\s*\*\s*price_per_pizza|price_per_pizza\s*\*\s*pizzas/
output | Prints the full plan so far | Welcome to the pizza party! Guests: 7\nTotal slices: 21\nPizzas to order: 3\nTotal cost: $41.50
