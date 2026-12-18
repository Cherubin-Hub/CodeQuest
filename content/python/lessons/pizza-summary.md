---
title: Step 5: Party Summary
kind: theory_practice
xp: 15
---
=== theory
Last step: a neat summary card to send to your friends! `print()` with `sep=` is great for putting several labelled values on one line:

```python
snacks = 5
drinks = 9
print(f"Snacks: {snacks}", f"Drinks: {drinks}", sep=" | ")
# Snacks: 5 | Drinks: 9
```

Each f-string is one value, and `sep` glues them together. Your planner is now a complete little program: data in, decisions made, a tidy report out. Nice work!
=== task
Below the `# Step 5` comment, print this summary. Build the two middle lines with **one `print()` each**, passing several f-strings and `sep=" | "`:

```
--- Pizza Party Summary ---
Guests: 7 | Slices: 21 | Pizzas: 3
Total: $41.50 | Per guest: $5.93
Enjoy the party!
```

The complete program output should be:

```
Welcome to the pizza party! Guests: 7
Total slices: 21
Pizzas to order: 3
Total cost: $41.50
Each guest pays: $5.93
--- Pizza Party Summary ---
Guests: 7 | Slices: 21 | Pizzas: 3
Total: $41.50 | Per guest: $5.93
Enjoy the party!
```
=== hint
Each labelled value is its own f-string. Separate them with commas inside one `print()`, then add `sep=" | "` at the end. Reuse `:.2f` for the money values. The heading and the last line are plain prints.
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

cost_per_guest = total_cost / guests
if guests == 1:
    print("Party of one? More pizza for you!")
else:
    print(f"Each guest pays: ${cost_per_guest:.2f}")

# Step 5: print the party summary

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

print("--- Pizza Party Summary ---")
print(f"Guests: {guests}", f"Slices: {total_slices}", f"Pizzas: {pizzas}", sep=" | ")
print(f"Total: ${total_cost:.2f}", f"Per guest: ${cost_per_guest:.2f}", sep=" | ")
print("Enjoy the party!")
=== tests
code | Uses sep= | /sep\s*=/
nocode | Uses the variables instead of typing the numbers | /Slices: 21|Total: \$41/
includes | Prints the summary heading | --- Pizza Party Summary ---
includes | Prints the counts line | Guests: 7 | Slices: 21 | Pizzas: 3
output | Prints the complete plan | Welcome to the pizza party! Guests: 7\nTotal slices: 21\nPizzas to order: 3\nTotal cost: $41.50\nEach guest pays: $5.93\n--- Pizza Party Summary ---\nGuests: 7 | Slices: 21 | Pizzas: 3\nTotal: $41.50 | Per guest: $5.93\nEnjoy the party!
