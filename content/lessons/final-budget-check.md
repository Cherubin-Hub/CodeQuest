---
title: Final: Budget Check
kind: mastery
xp: 40
gems: 10
---
=== theory
💸 Snacks, coffee, a new game... it adds up fast! Build a tiny budget checker that totals your spending and tells you whether you stayed on track.
=== task
Write three functions:

1. `totalSpent(expenses)` returns the sum of all expenses.
2. `largestExpense(expenses)` returns the biggest expense (use a loop, not `Math.max`), or `null` when there are no expenses. `totalSpent([])` returns `0`.
3. `budgetCheck(expenses, budget)` returns one of these messages:
   - `Over budget by <amount>` when the total is more than the budget
   - `Under budget by <amount>` when the total is less than the budget
   - `Right on budget` when they are equal

Then print three lines for the given `expenses` and `budget`. Expected output:

```
Total: 85
Largest: 30
Over budget by 15
```
=== hint
Reuse `totalSpent` inside `budgetCheck`. The amount is `total - budget` when over and `budget - total` when under.
=== starter
const expenses = [12, 30, 8, 25, 10];
const budget = 70;

// Your code here: write totalSpent, largestExpense and budgetCheck

// Print Total, Largest and the budget message
=== solution
const expenses = [12, 30, 8, 25, 10];
const budget = 70;

function totalSpent(expenses) {
  let total = 0;
  for (const cost of expenses) {
    total += cost;
  }
  return total;
}

function largestExpense(expenses) {
  if (expenses.length === 0) return null;
  let largest = expenses[0];
  for (const cost of expenses) {
    if (cost > largest) {
      largest = cost;
    }
  }
  return largest;
}

function budgetCheck(expenses, budget) {
  const total = totalSpent(expenses);
  if (total > budget) {
    return `Over budget by ${total - budget}`;
  } else if (total < budget) {
    return `Under budget by ${budget - total}`;
  }
  return "Right on budget";
}

console.log(`Total: ${totalSpent(expenses)}`);
console.log(`Largest: ${largestExpense(expenses)}`);
console.log(budgetCheck(expenses, budget));
=== tests
expr | Handles an empty expense list deliberately | totalSpent([]) === 0 && largestExpense([]) === null && budgetCheck([], 0) === 'Right on budget'
nocode | Doesn't use Math.max | /Math\.max/
expr | totalSpent and largestExpense work | totalSpent([1, 2, 3]) === 6 && largestExpense([4, 9, 2]) === 9
expr | Reports being under budget | budgetCheck([10, 20], 50) === 'Under budget by 20'
expr | Reports being right on budget | budgetCheck([25, 25], 50) === 'Right on budget'
expr | Reports being over budget | budgetCheck([40, 40, 5], 60) === 'Over budget by 25'
output | Prints the budget report | Total: 85\nLargest: 30\nOver budget by 15
