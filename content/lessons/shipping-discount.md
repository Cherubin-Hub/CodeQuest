---
title: Step 3: Discounts
kind: theory_practice
xp: 15
---
=== theory
Time to reward loyal customers! QuestPost gives **10% off** when:

- the customer is a **member**, **or**
- the shipping cost is **20 or more** (a big order)

Taking 10% off is the same as paying 90%: `cost * 0.9`. The `||` operator lets one `if` cover both cases:

```js
if (isMember || cost >= 20) {
  cost = cost * 0.9;
}
```

Multiplying by `0.9` can create long decimals, so print money with `toFixed(2)` to get exactly two decimal places.
=== task
Below the Step 3 comment, write `finalCost(weightKg, express = false, isMember = false)` that:

- starts with `shippingCost(weightKg, express)`
- applies the 10% discount if `isMember` is `true` **or** the cost is `20` or more
- **returns** the cost

Then print these two lines using `toFixed(2)`. The full output should be:

```
Base rate for 4 kg: 10
Express 4 kg: 16
Member, express 4 kg: 14.40
Big parcel, 10 kg: 19.80
```
=== hint
`console.log("Member, express 4 kg:", finalCost(4, true, true).toFixed(2));`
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

// Step 3: write finalCost(weightKg, express = false, isMember = false) and print two discounted costs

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
=== tests
expr | No discount for small non-member orders | finalCost(1) === 6 && finalCost(4, true) === 16
expr | Members get 10% off | Math.abs(finalCost(1, false, true) - 5.4) < 0.001
expr | Orders of 20 or more get 10% off | Math.abs(finalCost(9) - 19.8) < 0.001 && Math.abs(finalCost(6, true) - 18.9) < 0.001
output | Prints all four lines | Base rate for 4 kg: 10\nExpress 4 kg: 16\nMember, express 4 kg: 14.40\nBig parcel, 10 kg: 19.80
