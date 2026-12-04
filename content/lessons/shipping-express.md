---
title: Step 2: Express Delivery
kind: theory_practice
xp: 15
---
=== theory
Some heroes can't wait! **Express delivery** adds a surcharge of `6` on top of the base rate.

Most customers choose standard shipping, so `express` should be optional. A **default parameter** handles that:

```js
function shippingCost(weightKg, express = false) {
  // express is false unless the caller passes true
}
```

Inside, you can **reuse** `baseRate` instead of copying its tiers. Functions calling other functions is how bigger programs stay tidy.
=== task
Below the Step 2 comment, write `shippingCost(weightKg, express = false)` that:

- starts with `baseRate(weightKg)`
- adds `6` if `express` is `true`
- **returns** the cost

Then print the express cost for 4 kg. The full output should be:

```
Base rate for 4 kg: 10
Express 4 kg: 16
```
=== hint
`let cost = baseRate(weightKg); if (express) { cost += 6; } return cost;`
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

// Step 2: write shippingCost(weightKg, express = false) and print the express cost for 4 kg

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
=== tests
code | Uses a default parameter | /express\s*=\s*false/
expr | Standard is the base rate | shippingCost(1) === 6 && shippingCost(7) === 15
expr | Express adds 6 | shippingCost(1, true) === 12 && shippingCost(9, true) === 28
expr | express: false means standard | shippingCost(4, false) === 10
output | Prints both lines | Base rate for 4 kg: 10\nExpress 4 kg: 16
