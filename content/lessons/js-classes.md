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
