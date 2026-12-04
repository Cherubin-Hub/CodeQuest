## Tiered pricing
```js
function baseRate(weightKg) {
  if (weightKg <= 2) return 6;
  else if (weightKg <= 5) return 10;
  else return 22;
}
```

## Optional flags with defaults
```js
function shippingCost(weightKg, express = false) {
  let cost = baseRate(weightKg);
  if (express) cost += 6;
  return cost;
}
```

## Percentage discount
```js
if (isMember || cost >= 20) cost = cost * 0.9; // 10% off
```

## Money formatting in a loop
```js
for (let w = 2; w <= 10; w += 2) {
  console.log(`${w} kg: ${finalCost(w).toFixed(2)}`);
}
```
