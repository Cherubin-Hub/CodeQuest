---
title: Classes, Instance Variables, and attr_accessor
kind: theory_practice
xp: 10
---
=== theory
Ruby classes store object state in `@ivar` instance variables initialized in `def initialize(...)`. Instead of writing boilerplate getters and setters by hand, use `attr_reader`, `attr_writer`, and `attr_accessor`:
```ruby
class User
  attr_reader :id
  attr_accessor :name

  def initialize(id, name)
    @id = id
    @name = name
  end

  def label
    "##{@id} #{self.name}"
  end
end
```
Inside instance methods, `self` refers to the current object instance.
=== task
1. Define `class Account`:
   - `attr_reader :owner`
   - `attr_accessor :balance`
   - `def initialize(owner, balance = 0)` storing `@owner` and `@balance`.
   - `def deposit(amount)` adding `amount` to `self.balance` (or `@balance`) and returning `self`.
   - `def summary` returning `"#{@owner}: $#{@balance}"`.
2. Create `acc = Account.new("Ada", 50)`.
3. Chain `acc.deposit(25).deposit(10)`, then update `acc.balance += 5`.
4. Print `acc.summary`.
=== hint
Returning `self` at the end of `deposit` enables method chaining like `acc.deposit(25).deposit(10)`!
=== starter
class Account
  # Add attr_reader :owner, attr_accessor :balance, initialize, deposit, and summary
end

acc = Account.new("Ada", 50)
# Deposit 25, deposit 10, add 5 to acc.balance, and print acc.summary
=== solution
class Account
  attr_reader :owner
  attr_accessor :balance

  def initialize(owner, balance = 0)
    @owner = owner
    @balance = balance
  end

  def deposit(amount)
    self.balance += amount
    self
  end

  def summary
    "#{@owner}: $#{@balance}"
  end
end

acc = Account.new("Ada", 50)
acc.deposit(25).deposit(10)
acc.balance += 5
puts acc.summary
=== tests
output | Prints updated Account summary | Ada: $90
expr | Updates acc.balance to 90 and keeps owner Ada | $var("acc").owner === "Ada" && $var("acc").balance === 90
code | Uses attr_reader, attr_accessor, @ivar, and self | /\battr_reader\b[\s\S]*\battr_accessor\b[\s\S]*\bself\b/
