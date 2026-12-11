---
title: Step 4: Price Table
kind: theory_practice
xp: 15
---
=== theory
Final step! Customers want to compare prices at a glance, so let's print a **price table**. A `for` loop can count weights in steps of 2 with `weight += 2`:

```js
for (let weight = 2; weight <= 10; weight += 2) {
  // 2, 4, 6, 8, 10
}
```

Inside the loop, call `finalCost` twice (standard and express), format both with `toFixed(2)` and print one row per weight. Your three functions now work together to build the whole report. 🎉
=== task
Below the Step 4 comment, print the heading `Shipping table:`, then use a `for` loop over weights `2, 4, 6, 8, 10` to print one row each (no member discount):

```
<weight> kg: standard <standard cost>, express <express cost>
```

The full output should be:

```
Base rate for 4 kg: 10
Express 4 kg: 16
Member, express 4 kg: 14.40
Big parcel, 10 kg: 19.80
Shipping table:
2 kg: standard 6.00, express 12.00
4 kg: standard 10.00, express 16.00
6 kg: standard 15.00, express 18.90
8 kg: standard 15.00, express 18.90
10 kg: standard 19.80, express 25.20
```
=== hint
Inside the loop: `const standard = finalCost(weight).toFixed(2);` and `const fast = finalCost(weight, true).toFixed(2);`
=== starter
function baseRate(weightKg) {
  if (weightKg <= 2) {
    return 6;
  } else if (weightKg <= 5) {
    return 10;
  } else if (weightKg <= 8) {
    return 15;
  } else {
    return 22;
  }
}

console.log("Base rate for 4 kg:", baseRate(4));

function shippingCost(weightKg, express = false) {
  let cost = baseRate(weightKg);
  if (express) {
    cost += 6;
  }
  return cost;
}

console.log("Express 4 kg:", shippingCost(4, true));

function finalCost(weightKg, express = false, isMember = false) {
  let cost = shippingCost(weightKg, express);
  if (isMember || cost >= 20) {
    cost = cost * 0.9;
  }
  return cost;
}

console.log("Member, express 4 kg:", finalCost(4, true, true).toFixed(2));
console.log("Big parcel, 10 kg:", finalCost(10).toFixed(2));

// Step 4: print a price table for weights 2, 4, 6, 8 and 10

=== solution
function baseRate(weightKg) {
  if (weightKg <= 2) {
    return 6;
  } else if (weightKg <= 5) {
    return 10;
  } else if (weightKg <= 8) {
    return 15;
  } else {
    return 22;
  }
}

console.log("Base rate for 4 kg:", baseRate(4));

function shippingCost(weightKg, express = false) {
  let cost = baseRate(weightKg);
  if (express) {
    cost += 6;
  }
  return cost;
}

console.log("Express 4 kg:", shippingCost(4, true));

function finalCost(weightKg, express = false, isMember = false) {
  let cost = shippingCost(weightKg, express);
  if (isMember || cost >= 20) {
    cost = cost * 0.9;
  }
  return cost;
}

console.log("Member, express 4 kg:", finalCost(4, true, true).toFixed(2));
console.log("Big parcel, 10 kg:", finalCost(10).toFixed(2));

console.log("Shipping table:");
for (let weight = 2; weight <= 10; weight += 2) {
  const standard = finalCost(weight).toFixed(2);
  const fast = finalCost(weight, true).toFixed(2);
  console.log(`${weight} kg: standard ${standard}, express ${fast}`);
}
=== tests
code | Uses a for loop | /for\s*\(/
code | Formats with toFixed(2) | /toFixed\(2\)/
nocode | Doesn't hard-code a row | /express 18\.90/
includes | Prints the heading | Shipping table:
output | Prints the full report | Base rate for 4 kg: 10\nExpress 4 kg: 16\nMember, express 4 kg: 14.40\nBig parcel, 10 kg: 19.80\nShipping table:\n2 kg: standard 6.00, express 12.00\n4 kg: standard 10.00, express 16.00\n6 kg: standard 15.00, express 18.90\n8 kg: standard 15.00, express 18.90\n10 kg: standard 19.80, express 25.20
=== quiz
? Which weights does this loop visit?
```js
for (let weight = 2; weight <= 10; weight += 2) {
  console.log(weight);
}
```
- `2`, `3`, `4`, ..., `10`
+ `2`, `4`, `6`, `8`, `10`
- `2`, `4`, `6`, `8`
> The step `weight += 2` jumps by 2, and `<= 10` still includes 10.

? What would happen with `weight < 10` instead of `weight <= 10`?
- Nothing changes
+ The row for 10 kg would be missing
- The loop would never end
> When `weight` reaches 10, `10 < 10` is false, so that round is skipped.

? What does this print?
```js
function cost(kg, express = false) {
  if (express) {
    return kg + 6;
  }
  return kg;
}
for (let kg = 1; kg <= 2; kg++) {
  console.log(`${kg} kg: ${cost(kg).toFixed(2)}, ${cost(kg, true).toFixed(2)}`);
}
```
+ `1 kg: 1.00, 7.00` and `2 kg: 2.00, 8.00`
- `1 kg: 1, 7` and `2 kg: 2, 8`
- `1 kg: 1.00, 1.00` and `2 kg: 2.00, 2.00`
> Each round calls the function twice, once with express, and `toFixed(2)` formats both with two decimals.

? Where should the `Shipping table:` heading be printed?
- Inside the loop
+ Once, before the loop starts
- After the loop ends
> Code inside the loop runs every round. The heading should appear only once, above the rows.
