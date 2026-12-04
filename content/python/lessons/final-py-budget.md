---
title: Final: Budget Check
kind: mastery
xp: 40
gems: 10
---
=== theory
Your last challenge is a real-life helper: checking a weekend trip's spending against a budget. You'll add up a list, find the biggest item, compare against a limit and format money neatly with two decimals.

Remember that money stored as floats can produce long decimals like `27.740000000000009`, so always format it with `:.2f` when you show it.
=== task
1. Write a function `budget_message(expenses, budget)` that returns:
   - `Over budget by $X` if the total is more than the budget,
   - `Under budget by $X` if the total is less than the budget,
   - `Right on budget!` if they are equal,
   where `X` is the difference formatted with 2 decimals.
2. Using `expenses` and `budget`, print the total, the largest expense (both with 2 decimals) and the message.

Expected output:

```
Total: $177.74
Largest: $89.99
Over budget by $27.74
```
=== hint
`total = sum(expenses)`. If over, the difference is `total - budget`; if under, it's `budget - total`. Use `f"{amount:.2f}"`.
=== starter
expenses = [45.5, 12.0, 89.99, 30.25]
budget = 150


def budget_message(expenses, budget):
    pass


# Your code here
=== solution
expenses = [45.5, 12.0, 89.99, 30.25]
budget = 150


def budget_message(expenses, budget):
    total = sum(expenses)
    if total > budget:
        return f"Over budget by ${total - budget:.2f}"
    elif total < budget:
        return f"Under budget by ${budget - total:.2f}"
    else:
        return "Right on budget!"


total = sum(expenses)
largest = max(expenses)
print(f"Total: ${total:.2f}")
print(f"Largest: ${largest:.2f}")
print(budget_message(expenses, budget))
=== tests
output | Prints total, largest and message | Total: $177.74\nLargest: $89.99\nOver budget by $27.74
expr | Under budget message | budget_message([10, 20], 50) == "Under budget by $20.00"
expr | Right on budget message | budget_message([25, 25], 50) == "Right on budget!"
expr | Over budget message | budget_message([60.5], 50) == "Over budget by $10.50"
