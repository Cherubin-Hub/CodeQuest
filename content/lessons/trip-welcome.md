---
title: Step 1: Welcome Aboard
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first **project**! Over four steps you'll build a **Trip Cost Splitter**: a little program that adds up the costs of a group trip and tells every friend how much they owe. No more awkward "who paid for the snacks?" chats!

Every program starts with its **data**. Our trip needs a name and the number of friends going. Since these won't change while the program runs, `const` is a great fit:

```js
const partyName = "Dungeon Crawlers";
const members = 5;
console.log(`${partyName} has ${members} members.`);
```

In this step you'll store the trip's basic info and greet the travellers with a template literal.
=== task
1. Create a constant `tripName` with the value `"Pixel Beach Weekend"`.
2. Create a constant `friends` with the value `3`.
3. Print a welcome line using a template literal with both variables:

```
Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.
```
=== hint
Inside backticks, put `${tripName}` and `${friends}` exactly where the values should appear.
=== starter
// Step 1: create tripName and friends, then print the welcome line

=== solution
const tripName = "Pixel Beach Weekend";
const friends = 3;
console.log(`Welcome to ${tripName}! Splitting costs for ${friends} friends.`);
=== tests
expr | tripName is "Pixel Beach Weekend" | tripName === "Pixel Beach Weekend"
expr | friends is 3 | friends === 3
code | Uses ${friends} in a template literal | /\$\{\s*friends\s*\}/
output | Prints the welcome line | Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.
=== quiz
? Why is `const` a good choice for the trip's name and number of friends?
- `const` values print faster
+ These values won't change while the program runs
- `let` can't store text
> Use `const` for values that stay the same. Switch to `let` only when something has to change.

? What does this print?
```js
const partyName = "Crawlers";
const members = 4;
console.log(`${partyName} has ${members} members.`);
```
- `${partyName} has ${members} members.`
+ `Crawlers has 4 members.`
- `partyName has members members.`
> Inside backticks, each `${ }` is replaced with the variable's value.

? Which line is a valid template literal?
- `"Hi ${name}!"`
+ `` `Hi ${name}!` ``
- `` `Hi {name}!` ``
> You need backticks **and** `${ }`. Without the `$`, the braces are printed as plain text.

? What does this print?
```js
const city = "Rome";
console.log("Trip to ${city}");
```
+ `Trip to ${city}`
- `Trip to Rome`
- An error
> In normal double quotes, `${city}` is just text. Template literals need backticks.
