## What you used in this project
| Step | Skill                          | Example                                  |
|------|--------------------------------|------------------------------------------|
| 1    | `const` + template literal     | `` `Welcome to ${tripName}!` ``          |
| 2    | Arithmetic & percentages       | `subtotal * feePercent / 100`            |
| 3    | `toFixed(2)` + `if/else`       | `share.toFixed(2)`, `if (friends === 1)` |
| 4    | Multi-line template literal    | one string, many lines                   |

## Money pattern
```js
const share = total / friends;     // do the math first
const shareText = share.toFixed(2); // then format: "146.67"
console.log(`Each pays $${shareText}`);
```

## Summary card
```js
const summary = `== Trip ==
Total: $${total.toFixed(2)}
Each pays: $${shareText}`;
console.log(summary);
```
