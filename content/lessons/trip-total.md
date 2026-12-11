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
=== quiz
? What does this print?
```js
const lootValue = 200;
const taxPercent = 5;
console.log(lootValue * taxPercent / 100);
```
- `1000`
+ `10`
- `0.25`
> 5% of 200: `200 * 5` is `1000`, divided by `100` is `10`.

? How do you work out a 10% fee on `subtotal`?
- `subtotal + 10`
- `subtotal / 10 * 100`
+ `subtotal * 10 / 100`
> Multiply by the percentage, then divide by 100.

? What does this print?
```js
const a = 20;
const b = 30;
const subtotal = a + b;
const fee = subtotal * 10 / 100;
console.log(subtotal + fee);
```
- `50`
+ `55`
- `60`
> `subtotal` is `50`, the fee is `5`, so the total is `55`.

? Why keep `subtotal`, `fee` and `total` in separate variables?
+ Each part can be printed and reused in later steps
- JavaScript can't do more than one operation per line
- It makes the numbers more precise
> Named parts make the code easier to read and to build on.

? What does this print?
```js
const total = 440;
console.log(`Total with 10% fee: $${total}`);
```
- `Total with 10% fee: ${total}`
+ `Total with 10% fee: $440`
- `Total with 10% fee: 440`
> The first `$` is plain text. Only `${` starts a placeholder, so you get a dollar sign followed by the value.
