## Declaration
```js
function add(a, b) {
  return a + b;
}
add(2, 3); // 5
```

## Arrow functions
```js
const double = (n) => n * 2;
const greet = (name) => {
  return `Hi, ${name}`;
};
```

## Default parameters
```js
function greet(name = "stranger") { ... }
```

## Function expressions
```js
const xpForLevel = function (level) {
  return level * 10;
};
// Not hoisted: define it before you call it
```

## Scope
```js
let coins = 10;            // global: visible everywhere
function shop() {
  const left = coins - 3;  // function scope
}
if (coins > 0) {
  let note = "hi";         // block scope: only inside { }
}
```
