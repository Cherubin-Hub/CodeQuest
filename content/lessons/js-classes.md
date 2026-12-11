---
title: Encapsulate State in a Class
kind: theory_practice
---
=== theory
A class defines a constructor and methods for its instances. `new` creates an instance and calls the constructor. Each instance owns its state; methods are shared through the prototype. Private fields such as `#balance` can only be read inside the class. Validate an operation before changing a field.
=== task
Implement `Wallet`. Its constructor accepts a nonnegative initial balance (default 0). `deposit(amount)` adds a positive finite amount; `spend(amount)` removes a positive finite amount only if sufficient funds exist. Invalid operations throw RangeError. `balance()` returns the current balance. Invalid construction also throws RangeError.
=== hint
Initialize one field per instance. Check the whole operation before changing it, especially insufficient funds.
=== starter
class Wallet {
  // Constructor, private state, and three methods.
}
=== solution
class Wallet {
    #amount;
    constructor(start = 0) {
        if (!Number.isFinite(start) || start < 0)
            throw new RangeError("Invalid balance");
        this.#amount = start;
    }
    deposit(n) {
        if (!Number.isFinite(n) || n <= 0)
            throw new RangeError("Invalid deposit");
        this.#amount += n;
    }
    spend(n) {
        if (!Number.isFinite(n) || n <= 0 || n > this.#amount)
            throw new RangeError("Invalid spend");
        this.#amount -= n;
    }
    balance() {
        return this.#amount;
    }
}
=== tests
expr | Updates a valid wallet | (() => { const w=new Wallet(10); w.deposit(4); w.spend(3); return w.balance()===11; })()
expr | Invalid spending leaves state intact | (() => { const w=new Wallet(2); try { w.spend(3); return false; } catch(e) { return e instanceof RangeError && w.balance()===2; } })()
expr | Validates construction and deposits | (() => { let errors=0; for(const start of [-1,NaN,Infinity]) try { new Wallet(start); } catch(e) { if(e instanceof RangeError) errors++; } const w=new Wallet(); for(const n of [0,-1,NaN,Infinity]) try {w.deposit(n);} catch(e){if(e instanceof RangeError) errors++;} return errors===7 && w.balance()===0; })()

=== quiz
? What does `new Wallet(5)` do?
+ Creates a new instance and runs the constructor with `5`
- Calls the `deposit` method
- Makes a copy of the class
> `new` creates the object and calls `constructor` to set it up.

? Outside the class, what does `wallet.balance` give if the class stores `#balance`?
- The balance
+ `undefined`
- `0`
> `#balance` is a private field; it's not a normal property, so it can only be read inside the class.

? Two wallets: `a = new Wallet(5)`, `b = new Wallet()`, then `b.deposit(1)`. What is `a.balance()`?
- `6`
+ `5`
- `1`
> Each instance owns its own state; methods are shared but act on their own instance.

? What happens with `Wallet(1)` (no `new`)?
- It works like `new Wallet(1)`
- It returns `undefined`
+ A `TypeError` is thrown
> Class constructors can't be called without `new`.

? In `spend(amount)`, what's the right order?
- Subtract first, then throw if the balance went negative
+ Check the amount and funds first, then subtract
- Subtract, then check inside `finally`
> Validate before changing the field so a failed spend leaves the balance untouched.
