---
title: Recap: Classes
kind: mastery
---
=== theory
Classes in TypeScript, in one breath:

- Declare **typed fields**, and give each one a value.
- `private` and `protected` limit who can touch a member; `readonly` stops changes after the constructor.
- **Parameter properties** (`constructor(private hp: number)`) declare and assign a field in one go.
- `implements` makes the compiler check that a class matches an interface.

Time to use them all on one small drone.
=== task
Write a class `Drone` that `implements Chargeable` (the interface is given):

- Constructor: `constructor(readonly callsign: string, private battery: number)`.
- `charge(amount: number): void` adds to the battery, but never above `100`.
- `level(): number` returns the battery.
- `fly(minutes: number): string` uses `2` battery per minute. If the battery is too low for the whole flight, return `<callsign> needs charging` and change nothing. Otherwise subtract the cost and return `<callsign> flew <minutes> min, battery <battery>%`.

The program should print:
`Hawk flew 10 min, battery 10%`
`Hawk needs charging`
`Hawk flew 5 min, battery 90%`
=== hint
In `fly`, compute `const cost = minutes * 2;` first and compare it with `this.battery`. For the cap, `Math.min(this.battery + amount, 100)` does the job.
=== starter
interface Chargeable {
  charge(amount: number): void;
  level(): number;
}

// Write the Drone class here

const hawk = new Drone("Hawk", 30);
console.log(hawk.fly(10));
console.log(hawk.fly(10));
hawk.charge(200);
console.log(hawk.fly(5));
=== solution
interface Chargeable {
  charge(amount: number): void;
  level(): number;
}

class Drone implements Chargeable {
  constructor(readonly callsign: string, private battery: number) {}

  charge(amount: number): void {
    this.battery = Math.min(this.battery + amount, 100);
  }

  level(): number {
    return this.battery;
  }

  fly(minutes: number): string {
    const cost = minutes * 2;
    if (cost > this.battery) {
      return `${this.callsign} needs charging`;
    }
    this.battery -= cost;
    return `${this.callsign} flew ${minutes} min, battery ${this.battery}%`;
  }
}

const hawk = new Drone("Hawk", 30);
console.log(hawk.fly(10));
console.log(hawk.fly(10));
hawk.charge(200);
console.log(hawk.fly(5));
=== tests
output | Flies, refuses, recharges and flies again | Hawk flew 10 min, battery 10%\nHawk needs charging\nHawk flew 5 min, battery 90%
code | Drone implements Chargeable | /class\s+Drone\s+implements\s+Chargeable\b/
typeerror | battery is private | hawk.battery = 100;
typeerror | callsign is read-only | hawk.callsign = "Eagle";
expr | charge() caps the battery at 100 | (() => { const d = new Drone("Test", 90); d.charge(50); return d.level() === 100; })()
