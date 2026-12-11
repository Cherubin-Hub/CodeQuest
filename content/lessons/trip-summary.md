---
title: Step 4: Trip Summary
kind: theory_practice
xp: 15
---
=== theory
Final step! Let's finish with a neat **summary card** that friends could screenshot and drop into the group chat.

A multi-line template literal is perfect for this: every line break inside the backticks shows up in the output, and every `${}` can hold a value or a calculation:

```js
const quest = "Dragon Cave";
const reward = 120.5;
const report = `== Quest Report ==
Quest: ${quest}
Reward: ${reward.toFixed(2)} gold`;
console.log(report);
```

Remember: don't indent the lines inside the backticks, or the spaces will be printed too. Build the whole card in one variable, then print it once.
=== task
Below the existing code, create a variable `summary` that holds this multi-line text (built with **one** template literal and your variables), then print it:

```
===== Trip Summary =====
Trip: Pixel Beach Weekend
Friends: 3
Costs: fuel $55, food $85, lodging $260
Fee: $40.00
Total: $440.00
Each pays: $146.67
```

Use `toFixed(2)` for the fee and the total, and `shareText` for the last line.

The full output is the four lines from earlier steps followed by the summary.
=== hint
Open the backtick right after `const summary =`, write the header line, press Enter and continue with `Trip: ${tripName}` on the next line (no indentation).
=== starter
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
const share = total / friends;
const shareText = share.toFixed(2);
if (friends === 1) {
  console.log(`Solo trip! You pay $${total.toFixed(2)}`);
} else {
  console.log(`Each friend pays $${shareText}`);
}
// Step 4: build a multi-line summary and print it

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
const share = total / friends;
const shareText = share.toFixed(2);
if (friends === 1) {
  console.log(`Solo trip! You pay $${total.toFixed(2)}`);
} else {
  console.log(`Each friend pays $${shareText}`);
}
const summary = `===== Trip Summary =====
Trip: ${tripName}
Friends: ${friends}
Costs: fuel $${fuel}, food $${food}, lodging $${lodging}
Fee: $${fee.toFixed(2)}
Total: $${total.toFixed(2)}
Each pays: $${shareText}`;
console.log(summary);
=== tests
expr | summary holds the trip details | typeof summary === "string" && summary.includes("Trip: Pixel Beach Weekend") && summary.includes("Total: $440.00")
expr | summary includes the share | summary.includes("Each pays: $146.67")
code | Uses ${tripName} in the summary | /summary\s*=\s*`[\s\S]*\$\{\s*tripName\s*\}/
output | Prints the full trip report | Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.\nSubtotal: $400\nTotal with 10% fee: $440\nEach friend pays $146.67\n===== Trip Summary =====\nTrip: Pixel Beach Weekend\nFriends: 3\nCosts: fuel $55, food $85, lodging $260\nFee: $40.00\nTotal: $440.00\nEach pays: $146.67
=== quiz
? What does this print?
```js
const report = `== Report ==
Gold: 5`;
console.log(report);
```
- `== Report == Gold: 5` on one line
+ `== Report ==` and `Gold: 5` on two lines
- An error, strings can't span lines
> A line break inside backticks becomes part of the string.

? What does this print?
```js
const reward = 120.5;
console.log(`Reward: ${reward.toFixed(2)} gold`);
```
- `Reward: 120.5 gold`
+ `Reward: 120.50 gold`
- `Reward: ${reward.toFixed(2)} gold`
> Method calls work inside `${ }` too, so the formatted value is inserted.

? Why shouldn't you indent the lines inside a multi-line template literal?
- Indentation causes a syntax error
+ The spaces would be printed as part of the text
- Template literals ignore indentation anyway
> Everything between the backticks is kept, including leading spaces.

? What is the plan for printing the summary card?
+ Build the whole card in one variable, then print it once
- Use one `console.log` per character
- Print each variable without labels
> One template literal held in a variable keeps the card tidy and easy to print.
