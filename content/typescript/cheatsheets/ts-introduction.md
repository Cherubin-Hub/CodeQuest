## Type annotations
```ts
const shipName: string = "Comet";
let fuel: number = 80;
fuel = "full"; // ✗ type error
```
`: type` after a name says what it may hold. Run type-checks first; code only runs with no errors.

## Reading a type error
```
Line 2: Type 'string' is not assignable to type 'number'.
```
On line 2, you gave a `string` where a `number` belongs. Fix the **value**, not the type.

## Inference
```ts
let lives = 3;      // inferred: number
lives = "three";    // ✗ still caught
```
A value lets TypeScript work out the type, so no annotation is needed.

## Declaring without a value
```ts
let winner: string;
winner = "Kael";
```
| Declaration | Checked? |
|---|---|
| `let score = 0;` | Yes, inferred `number` |
| `let winner: string;` | Yes, annotated |
| `let winner;` | No, anything goes |
