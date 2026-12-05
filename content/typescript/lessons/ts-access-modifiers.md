---
title: Access Modifiers
kind: theory_practice
---
=== theory
TypeScript lets you decide who may touch each field or method:

| Modifier | Who can use it |
|---|---|
| `public` (default) | anyone |
| `private` | only code inside this class |
| `protected` | this class and classes that `extends` it |
| `readonly` | anyone can read it, nobody can change it after the constructor |

```ts
class PiggyBank {
  private coins: number = 0;
  readonly owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }
}

const bank = new PiggyBank("Juno");
bank.coins = 1000; // ✗ Property 'coins' is private
bank.owner = "Max"; // ✗ Cannot assign to 'owner' because it is a read-only property
```

These checks happen at **compile time** only: the JavaScript that runs has no idea a field was `private`. (JavaScript's own `#coins` fields are private at runtime too.) Use them so the rest of your program goes through your methods instead of poking at the data directly.
=== task
The `ArcadeMachine` works, but anyone can give themselves free credits. Protect it:

- Make `credits` **private**.
- Make `name` **readonly**.
- Add a method `getCredits(): number` that returns the current credits.

Keep the rest as it is. The program should print `Star Blaster: game on!` and then `Star Blaster: insert coin`.
=== hint
Put the modifier in front of the field: `private credits: number = 0;` and `readonly name: string;`.
=== starter
class ArcadeMachine {
  credits: number = 0;
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  insertCoin(): void {
    this.credits += 1;
  }

  play(): string {
    if (this.credits > 0) {
      this.credits -= 1;
      return `${this.name}: game on!`;
    }
    return `${this.name}: insert coin`;
  }

  // Add getCredits() here
}

const cabinet = new ArcadeMachine("Star Blaster");
cabinet.insertCoin();
console.log(cabinet.play());
console.log(cabinet.play());
=== solution
class ArcadeMachine {
  private credits: number = 0;
  readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  insertCoin(): void {
    this.credits += 1;
  }

  play(): string {
    if (this.credits > 0) {
      this.credits -= 1;
      return `${this.name}: game on!`;
    }
    return `${this.name}: insert coin`;
  }

  getCredits(): number {
    return this.credits;
  }
}

const cabinet = new ArcadeMachine("Star Blaster");
cabinet.insertCoin();
console.log(cabinet.play());
console.log(cabinet.play());
=== tests
output | Plays once, then asks for a coin | Star Blaster: game on!\nStar Blaster: insert coin
typeerror | credits can't be changed from outside | cabinet.credits = 99;
typeerror | name is read-only | cabinet.name = "Free Play";
typeok | getCredits() returns a number | const left: number = cabinet.getCredits();
expr | getCredits() counts inserted coins | (() => { const m = new ArcadeMachine("Test"); m.insertCoin(); m.insertCoin(); return m.getCredits() === 2; })()
