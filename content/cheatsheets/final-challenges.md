## Nested loops (rows and columns)
```js
for (let row = 1; row <= n; row++) {
  for (let col = 1; col <= row; col++) {
    // runs row times
  }
}
```

## Build a string step by step
```js
let line = "";
line += 1;
line += " ";   // "1 "
```

## Min, max and sum in one loop
```js
let min = nums[0];
let max = nums[0];
let sum = 0;
for (const n of nums) {
  if (n < min) { min = n; }
  if (n > max) { max = n; }
  sum += n;
}
const avg = (sum / nums.length).toFixed(1); // "22.4"
```

## Compare and report
```js
if (total > budget) {
  // over by total - budget
} else if (total < budget) {
  // under by budget - total
} else {
  // exactly on budget
}
```
