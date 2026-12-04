## Declaring
```js
let score = 10;      // can change
score = 15;
const MAX = 50;      // can't be reassigned
```

## Types
| Type    | Example            |
|---------|--------------------|
| string  | `"hello"`, `'hi'`  |
| number  | `42`, `3.14`, `-1` |
| boolean | `true`, `false`    |

```js
typeof 42;            // "number"
Number("42");         // 42
"code".length;        // 4
`Hi, ${name}!`;       // template literal
```

## Naming
- camelCase: `playerName`, `isGameOver`
- No leading digit, no spaces/dashes, no keywords
- Case sensitive: `score` ≠ `Score`

## Empty values
```js
let quest;          // undefined (not set yet)
let pet = null;     // null (empty on purpose)
```
