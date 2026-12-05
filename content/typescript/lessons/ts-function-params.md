---
title: Typing Parameters
kind: theory_practice
---
=== theory
Function parameters get annotations just like variables, written right after each name:

```ts
function waterPlant(plant: string, cups: number) {
  console.log(`${plant} got ${cups} cups of water`);
}

waterPlant("Basil", 2);     // ✓
waterPlant("Basil", "two"); // ✗ Argument of type 'string' is not assignable to parameter of type 'number'.
waterPlant("Basil");        // ✗ Expected 2 arguments, but got 1.
```

TypeScript can't infer a parameter's type from a value, because the value only arrives when someone calls the function. So under strict mode, leaving a parameter bare is an error:

```
Parameter 'plant' implicitly has an 'any' type.
```

Once the parameters are typed, every call is checked: the right types, and the right number of arguments.
=== task
`feedPet` doesn't type-check yet. Annotate its parameters: `name` is a `string` and `treats` is a `number`. The program should print:
```
Mochi ate 3 treats
Biscuit ate 5 treats
```
=== hint
`function feedPet(name: string, treats: number) { ... }`
=== starter
// Annotate both parameters
function feedPet(name, treats) {
  console.log(`${name} ate ${treats} treats`);
}

feedPet("Mochi", 3);
feedPet("Biscuit", 5);
=== solution
function feedPet(name: string, treats: number) {
  console.log(`${name} ate ${treats} treats`);
}

feedPet("Mochi", 3);
feedPet("Biscuit", 5);
=== tests
output | Prints both feedings | Mochi ate 3 treats\nBiscuit ate 5 treats
typeerror | treats must be a number | feedPet("Mochi", "three");
typeerror | name must be a string | feedPet(3, 2);
typeerror | Both arguments are required | feedPet("Mochi");
