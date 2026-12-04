---
title: Mastery Challenge
kind: mastery
---
=== theory
🍕 **Pizza night!** Your team ordered pizzas and needs to split the bill fairly.

Use what you know about arithmetic operators and parentheses to solve it.
=== task
Given:

```js
const pizzas = 3;
const pricePerPizza = 12;
const deliveryFee = 6;
const people = 4;
```

Calculate:

- `total` → the cost of all pizzas plus the delivery fee
- `perPerson` → `total` split evenly between `people`

Print exactly:

```
Total: 42
Each pays: 10.5
```
=== hint
`const total = pizzas * pricePerPizza + deliveryFee;`
=== starter
const pizzas = 3;
const pricePerPizza = 12;
const deliveryFee = 6;
const people = 4;
// Your code here

=== solution
const pizzas = 3;
const pricePerPizza = 12;
const deliveryFee = 6;
const people = 4;
const total = pizzas * pricePerPizza + deliveryFee;
const perPerson = total / people;
console.log(`Total: ${total}`);
console.log(`Each pays: ${perPerson}`);
=== tests
expr | total is 42 | total === 42
expr | perPerson is 10.5 | perPerson === 10.5
code | Calculates with the variables | /pizzas\s*\*\s*pricePerPizza|pricePerPizza\s*\*\s*pizzas/
output | Prints the bill | Total: 42\nEach pays: 10.5
