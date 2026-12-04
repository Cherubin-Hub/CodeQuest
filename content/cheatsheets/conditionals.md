## Comparison
`===` `!==` `>` `<` `>=` `<=` → always return a boolean.

## Logical
`&&` (and) · `||` (or) · `!` (not)

## if / else if / else
```js
if (score >= 90) {
  grade = "A";
} else if (score >= 80) {
  grade = "B";
} else {
  grade = "C";
}
```

## Nested if
```js
if (hasKey) {
  if (level >= 20) {
    open();
  }
}
```

## switch
```js
switch (drink) {
  case "latte":
    price = 4;
    break;      // stop here!
  default:
    price = 3;  // no case matched
}
```
