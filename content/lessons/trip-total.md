---
title: Step 2: Add Up the Costs
kind: theory_practice
xp: 15
---
=== theory
Now let's count the damage! A trip has several costs: fuel for the car, food (and plenty of snacks), and a place to sleep. On top of that, the booking app charges a **service fee** as a percentage.

To turn a percentage into an amount, multiply and divide by 100:

```js
const lootValue = 200;
const taxPercent = 5;
const tax = lootValue * taxPercent / 100; // 10
console.log(lootValue + tax);             // 210
```

The plan for this step:

1. Add the costs together into a `subtotal`.
2. Work out the `fee` from the percentage.
3. Add them up into the `total`.

Keep each part in its own variable, it makes the next steps much easier.
=== task
Below the welcome line:

1. Create `fuel = 55`, `food = 85`, `lodging = 260` and `feePercent = 10`.
2. Create `subtotal` = the sum of the three costs.
3. Create `fee` = `subtotal * feePercent / 100`.
4. Create `total` = `subtotal + fee`.
5. Print two lines:

```
Subtotal: $400
Total with 10% fee: $440
```

The full output should be:

```
Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.
Subtotal: $400
Total with 10% fee: $440
```
=== hint
To print a dollar sign before a value, write `$${subtotal}` inside the template literal.
=== starter
const tripName = "Pixel Beach Weekend";
const friends = 3;
console.log(`Welcome to ${tripName}! Splitting costs for ${friends} friends.`);
// Step 2: add the costs, the fee and the total

=== solution
const tripName = "Pixel Beach Weekend";
const friends = 3;
console.log(`Welcome to ${tripName}! Splitting costs for ${friends} friends.`);
const fuel = 55;
const food = 85;
const lodging = 260;
const feePercent = 10;
const subtotal = fuel + food + lodging;
const fee = subtotal * feePercent / 100;
const total = subtotal + fee;
console.log(`Subtotal: $${subtotal}`);
console.log(`Total with ${feePercent}% fee: $${total}`);
=== tests
expr | subtotal is 400 | subtotal === 400
expr | fee is 40 | fee === 40
expr | total is 440 | total === 440
code | Calculates the fee from feePercent | /feePercent\s*\/\s*100/
output | Prints the welcome, subtotal and total | Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.\nSubtotal: $400\nTotal with 10% fee: $440
