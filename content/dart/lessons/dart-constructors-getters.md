---
title: Named Constructors, Initializer Lists, and Getters
kind: theory_practice
xp: 15
---
=== theory
Classes can define **named constructors** (`ClassName.named(...)`), **initializer lists** (`: x = 0, y = 0`), and computed **getters** / **setters**:
```dart
class Rectangle {
  double _width;
  double _height;

  Rectangle(this._width, this._height);
  Rectangle.square(double size) : _width = size, _height = size;

  double get area => _width * _height;
  set width(double v) { _width = v < 0 ? 0.0 : v; }
}
```
=== task
1. Define `class Wallet`:
   - `double _balance;`
   - Default constructor `Wallet(this._balance);`
   - Named constructor `Wallet.empty() : _balance = 0.0;`
   - Getter `double get balance => _balance;`
   - Setter `set balance(double value) { _balance = value < 0 ? 0.0 : value; }`
   - Method `void deposit(double amount) { _balance += amount; }`
2. In `main()`:
   - Create `w = Wallet.empty();`
   - Set `w.balance = -20.0;` (clamps to `0.0`), then `w.deposit(45.5);`
   - Print `'Balance: ${w.balance.toStringAsFixed(2)}'`.
=== hint
Use `Wallet.empty() : _balance = 0.0;` for the named constructor with an initializer list.
=== starter
class Wallet {
  double _balance;

  // Add Wallet(this._balance), Wallet.empty(), getter/setter balance, and deposit()
}

void main() {
  final w = Wallet.empty();
  w.balance = -20.0;
  w.deposit(45.5);
  print('Balance: ${w.balance.toStringAsFixed(2)}');
}
=== solution
class Wallet {
  double _balance;

  Wallet(this._balance);
  Wallet.empty() : _balance = 0.0;

  double get balance => _balance;
  set balance(double value) {
    _balance = value < 0 ? 0.0 : value;
  }

  void deposit(double amount) {
    _balance += amount;
  }
}

void main() {
  final w = Wallet.empty();
  w.balance = -20.0;
  w.deposit(45.5);
  print('Balance: ${w.balance.toStringAsFixed(2)}');
}
=== tests
output | Clamps negative setter and prints deposited balance | Balance: 45.50
code | Defines named constructor Wallet.empty and getter/setter | /Wallet\.empty\s*\([\s\S]*\bget\s+balance\b[\s\S]*\bset\s+balance\b/
