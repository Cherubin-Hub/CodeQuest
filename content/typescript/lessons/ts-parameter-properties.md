---
title: Parameter Properties
kind: theory_practice
---
=== theory
Declaring a field, adding a constructor parameter, and copying one into the other is a lot of typing for one value. TypeScript has a shortcut: put a modifier (`public`, `private`, `protected` or `readonly`) in front of a constructor parameter, and it becomes a field automatically.

```ts
// Long way
class Lamp {
  private brightness: number;
  constructor(brightness: number) {
    this.brightness = brightness;
  }
}

// Short way: the same class
class Lamp {
  constructor(private brightness: number) {}
}
```

These are called **parameter properties**. The field is declared *and* assigned for you, so the constructor body is often empty. You can mix them with normal parameters and combine modifiers like `private readonly`. A parameter without a modifier stays just a parameter and does not become a field.
=== task
Rewrite the `Train` class using parameter properties. The constructor should be exactly `constructor(readonly line: string, private speed: number) {}`, and the separate field declarations and the `this.line = ...` / `this.speed = ...` lines should be gone.

Keep `accelerate` and `report` as they are. The program should print `Blue line at 100 km/h`.
=== hint
Delete the two field lines and the two assignments, then move `readonly` and `private` into the constructor's parameter list.
=== starter
class Train {
  readonly line: string;
  private speed: number;

  constructor(line: string, speed: number) {
    this.line = line;
    this.speed = speed;
  }

  accelerate(kmh: number): void {
    this.speed += kmh;
  }

  report(): string {
    return `${this.line} line at ${this.speed} km/h`;
  }
}

const express = new Train("Blue", 60);
express.accelerate(40);
console.log(express.report());
=== solution
class Train {
  constructor(readonly line: string, private speed: number) {}

  accelerate(kmh: number): void {
    this.speed += kmh;
  }

  report(): string {
    return `${this.line} line at ${this.speed} km/h`;
  }
}

const express = new Train("Blue", 60);
express.accelerate(40);
console.log(express.report());
=== tests
output | Prints the train report | Blue line at 100 km/h
code | Uses parameter properties in the constructor | /constructor\s*\(\s*readonly\s+line\s*:\s*string\s*,\s*private\s+speed\s*:\s*number\s*\)/
nocode | No manual assignments left | /this\.(line|speed)\s*=[^=]/
typeerror | speed is still private | express.speed = 300;
typeerror | line is still read-only | express.line = "Red";
