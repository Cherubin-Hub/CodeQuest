---
title: Final Project: Expense Tracker
kind: project
xp: 100
gems: 25
---
=== theory
🏆 This is the **final project of the Beginner level**. Pass every requirement and you complete the level!

💰 **The brief:** your friend keeps losing track of where their money goes. They wrote down a week of expenses as three matching arrays: what they bought, how much it cost and which category it belongs to. Your job is to build a small **expense tracker** that turns that list into a clear report: every expense on its own line, the total, a total per category, the biggest purchase and whether they stayed within their budget.

This time there are no steps: you get the data and an almost empty editor, and you build the whole thing yourself.

**Beginner skills you'll pull together:**

- **Variables & operators** to keep running totals and compare numbers
- **Conditionals** to decide if the budget was kept
- **Output & types** to format money with `toFixed(2)` and template literals
- **Loops** to walk through every expense
- **Functions** to split the work into small, reusable pieces
- **Arrays** to read matching items by their index

**Tips:**

1. 🗺️ **Plan first.** Read all the requirements, then write the small functions before the big report. Each one is just a few lines.
2. ▶️ **Run often.** After each function, try it with a quick `console.log` to see it working before moving on.
3. 🧪 **Test with your own values.** The checks call your functions with *different* data, so make sure they work for any array, not just the one given.
=== task
Using the given `items`, `amounts`, `categories` and `budget`, write these functions:

1. `formatMoney(amount)` returns the amount as dollars with two decimals, e.g. `formatMoney(4.5)` → `"$4.50"`.
2. `expenseLine(name, category, amount)` returns one line like `"Coffee (food): $4.50"`.
3. `total(amounts)` returns the sum of all amounts (`0` for an empty array).
4. `categoryTotal(amounts, categories, category)` returns the sum of only the amounts whose category (at the same index) matches `category`, or `0` if none match.
5. `biggestIndex(amounts)` returns the **index** of the largest amount, choosing the first index when amounts tie. Return `-1` for an empty array. Use a loop, not `Math.max`.
6. `budgetStatus(amounts, budget)` returns:
   - `Over budget by <money>` when the total is more than the budget
   - `Under budget by <money>` when the total is less than the budget
   - `Right on budget` when they are equal

   where `<money>` is the difference formatted with `formatMoney`.
7. `printReport(items, amounts, categories, budget)` prints the full report:
   - the heading `Expense Report`
   - one numbered line per expense, e.g. `1. Coffee (food): $4.50`
   - `Total: <money>`
   - one line each for the `food`, `transport` and `fun` totals, e.g. `food: $70.75`
   - `Biggest: <item> (<money>)`, or `Biggest: none` when there are no expenses
   - the budget status
8. Finally, call `printReport(items, amounts, categories, budget)`. Expected output:

```
Expense Report
1. Coffee (food): $4.50
2. Bus pass (transport): $30.00
3. Lunch (food): $12.00
4. Movie (fun): $15.00
5. Groceries (food): $48.25
6. Snacks (food): $6.00
Total: $115.75
food: $70.75
transport: $30.00
fun: $15.00
Biggest: Groceries ($48.25)
Over budget by $15.75
```
=== hint
Build from the bottom up. `total` and `categoryTotal` both start with `let sum = 0;` and loop over the indexes; `categoryTotal` only adds when `categories[i] === category`. For `biggestIndex`, remember the index of the best value so far (start at `0`). In `printReport`, loop with `for (let i = 0; i < items.length; i++)` and reuse your other functions for every line, so the report works for any data.
=== starter
const items = ["Coffee", "Bus pass", "Lunch", "Movie", "Groceries", "Snacks"];
const amounts = [4.5, 30, 12, 15, 48.25, 6];
const categories = ["food", "transport", "food", "fun", "food", "food"];
const budget = 100;

// 1. formatMoney(amount)

// 2. expenseLine(name, category, amount)

// 3. total(amounts)

// 4. categoryTotal(amounts, categories, category)

// 5. biggestIndex(amounts)

// 6. budgetStatus(amounts, budget)

// 7. printReport(items, amounts, categories, budget)

// 8. Print the report for the data above
=== solution
const items = ["Coffee", "Bus pass", "Lunch", "Movie", "Groceries", "Snacks"];
const amounts = [4.5, 30, 12, 15, 48.25, 6];
const categories = ["food", "transport", "food", "fun", "food", "food"];
const budget = 100;

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function expenseLine(name, category, amount) {
  return `${name} (${category}): ${formatMoney(amount)}`;
}

function total(amounts) {
  let sum = 0;
  for (const amount of amounts) {
    sum += amount;
  }
  return sum;
}

function categoryTotal(amounts, categories, category) {
  let sum = 0;
  for (let i = 0; i < amounts.length; i++) {
    if (categories[i] === category) {
      sum += amounts[i];
    }
  }
  return sum;
}

function biggestIndex(amounts) {
  if (amounts.length === 0) return -1;
  let best = 0;
  for (let i = 1; i < amounts.length; i++) {
    if (amounts[i] > amounts[best]) {
      best = i;
    }
  }
  return best;
}

function budgetStatus(amounts, budget) {
  const spent = total(amounts);
  if (spent > budget) {
    return `Over budget by ${formatMoney(spent - budget)}`;
  } else if (spent < budget) {
    return `Under budget by ${formatMoney(budget - spent)}`;
  }
  return "Right on budget";
}

function printReport(items, amounts, categories, budget) {
  console.log("Expense Report");
  for (let i = 0; i < items.length; i++) {
    console.log(`${i + 1}. ${expenseLine(items[i], categories[i], amounts[i])}`);
  }
  console.log(`Total: ${formatMoney(total(amounts))}`);
  console.log(`food: ${formatMoney(categoryTotal(amounts, categories, "food"))}`);
  console.log(`transport: ${formatMoney(categoryTotal(amounts, categories, "transport"))}`);
  console.log(`fun: ${formatMoney(categoryTotal(amounts, categories, "fun"))}`);
  const big = biggestIndex(amounts);
  if (big === -1) console.log("Biggest: none");
  else console.log(`Biggest: ${items[big]} (${formatMoney(amounts[big])})`);
  console.log(budgetStatus(amounts, budget));
}

printReport(items, amounts, categories, budget);
=== tests
expr | Handles empty and tied maximum values | biggestIndex([]) === -1 && biggestIndex([7, 7, 2]) === 0
expr | Prints a complete empty report without crashing | (() => { const out = [], original = console.log; console.log = line => out.push(line); try { printReport([], [], [], 0); } finally { console.log = original; } return out.join('/') === 'Expense Report/Total: $0.00/food: $0.00/transport: $0.00/fun: $0.00/Biggest: none/Right on budget'; })()
expr | formatMoney adds a $ and two decimals | formatMoney(7) === '$7.00' && formatMoney(3.5) === '$3.50'
expr | expenseLine formats one expense | expenseLine('Pizza', 'food', 9.5) === 'Pizza (food): $9.50'
expr | total adds up all amounts | total([5, 10, 2.5]) === 17.5 && total([]) === 0
expr | categoryTotal sums only the matching category | categoryTotal([10, 20, 5], ['fun', 'food', 'fun'], 'fun') === 15 && categoryTotal([10], ['fun'], 'food') === 0
expr | biggestIndex returns the index of the largest amount | biggestIndex([3, 99, 7]) === 1 && biggestIndex([50, 2, 8]) === 0 && biggestIndex([1, 2, 30]) === 2
nocode | Finds the biggest expense without Math.max | /Math\.max/
expr | budgetStatus reports being under budget | budgetStatus([20, 10], 50) === 'Under budget by $20.00'
expr | budgetStatus reports being right on budget | budgetStatus([25, 25], 50) === 'Right on budget'
expr | budgetStatus reports being over budget | budgetStatus([40, 40, 5], 60) === 'Over budget by $25.00'
expr | printReport works with any expense list | (function () { const out = []; const old = console.log; console.log = function () { out.push(Array.prototype.slice.call(arguments).join(" ")); }; try { printReport(['Tea', 'Taxi'], [3, 20], ['food', 'transport'], 30); } finally { console.log = old; } return out.join('/') === 'Expense Report/1. Tea (food): $3.00/2. Taxi (transport): $20.00/Total: $23.00/food: $3.00/transport: $20.00/fun: $0.00/Biggest: Taxi ($20.00)/Under budget by $7.00'; })()
nocode | Doesn't hard-code the report | /\$115\.75|\$70\.75|\$15\.75/
output | Prints the full expense report | Expense Report\n1. Coffee (food): $4.50\n2. Bus pass (transport): $30.00\n3. Lunch (food): $12.00\n4. Movie (fun): $15.00\n5. Groceries (food): $48.25\n6. Snacks (food): $6.00\nTotal: $115.75\nfood: $70.75\ntransport: $30.00\nfun: $15.00\nBiggest: Groceries ($48.25)\nOver budget by $15.75
