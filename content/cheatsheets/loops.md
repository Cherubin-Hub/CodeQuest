## for
```js
for (let i = 1; i <= 5; i++) {
  console.log(i);
}
```

## while
```js
while (hp > 0) {
  hp -= 10;
}
```

## Control
```js
continue;  // skip to next round
break;     // exit the loop
```

## Accumulator
```js
let total = 0;
for (let i = 1; i <= 10; i++) total += i;
```

## do...while
```js
do {
  shield += 25;      // runs at least once
} while (shield < 100);
```

## Nested loops
```js
for (let row = 1; row <= 3; row++) {
  let line = "";
  for (let col = 1; col <= 3; col++) line += `${row * col} `;
  console.log(line);
}
```
