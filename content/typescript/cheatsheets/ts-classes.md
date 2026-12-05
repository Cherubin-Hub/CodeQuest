## Typed fields
```ts
class Robot {
  name: string;          // declared with a type
  battery: number = 100; // or with a starting value

  constructor(name: string) {
    this.name = name;    // every field needs a value
  }

  recharge(amount: number): void {
    this.battery += amount;
  }
}
```

## Access modifiers
| Modifier | Who can use it |
|---|---|
| `public` (default) | anyone |
| `private` | only this class |
| `protected` | this class and subclasses |
| `readonly` | read anywhere, set only in the constructor |

```ts
bank.coins = 1000;  // ✗ 'coins' is private
bank.owner = "Max"; // ✗ 'owner' is read-only
```
Checked at compile time only: `#field` is JavaScript's runtime-private field.

## Parameter properties
```ts
class Train {
  constructor(readonly line: string, private speed: number) {}
}
```
A modifier on a constructor parameter declares the field and assigns it.

## implements
```ts
interface Playable {
  title: string;
  play(): string;
}

class Song implements Playable {
  constructor(public title: string) {}
  play(): string {
    return `Now playing: ${this.title}`;
  }
}
```
Missing or wrongly typed members are errors. Several interfaces: `implements A, B`.
