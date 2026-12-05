---
title: Typed Classes
kind: theory_practice
---
=== theory
Classes work just like in JavaScript, with one new rule: TypeScript wants to know about every **field** up front. You declare each field with its type at the top of the class body:

```ts
class Robot {
  name: string;
  battery: number = 100; // a field can start with a value

  constructor(name: string) {
    this.name = name;
  }

  recharge(amount: number): void {
    this.battery += amount;
  }
}
```

If you write `this.name = name` without declaring `name: string`, you get `Property 'name' does not exist on type 'Robot'`. Under `strict`, every field must also get a value, either right where it's declared or in the constructor.

Constructor and method parameters are annotated like any other function, so `new Robot(7)` or `robot.recharge("full")` is caught before it runs.
=== task
Finish the `Plant` class so it type-checks:

- Declare a field `name` of type `string` and a field `water` of type `number` that starts at `0`.
- Annotate the constructor parameter `name` as a `string`.
- `addWater(ml)` takes a `number` and returns `void`.
- `status()` returns a `string`.

The program should print `Fern has 200 ml`.
=== hint
Fields go at the top of the class: `name: string;` and `water: number = 0;`. Then add types to the parameters and return values.
=== starter
class Plant {
  // Declare the fields here

  constructor(name) {
    this.name = name;
  }

  addWater(ml) {
    this.water += ml;
  }

  status() {
    return `${this.name} has ${this.water} ml`;
  }
}

const fern = new Plant("Fern");
fern.addWater(150);
fern.addWater(50);
console.log(fern.status());
=== solution
class Plant {
  name: string;
  water: number = 0;

  constructor(name: string) {
    this.name = name;
  }

  addWater(ml: number): void {
    this.water += ml;
  }

  status(): string {
    return `${this.name} has ${this.water} ml`;
  }
}

const fern = new Plant("Fern");
fern.addWater(150);
fern.addWater(50);
console.log(fern.status());
=== tests
output | Prints the plant status | Fern has 200 ml
code | water is declared as a number field | /water\s*:\s*number/
typeerror | addWater only accepts numbers | new Plant("Cactus").addWater("lots");
typeerror | The constructor needs a string name | new Plant(42);
typeok | status() returns a string | const s: string = new Plant("Ivy").status();
