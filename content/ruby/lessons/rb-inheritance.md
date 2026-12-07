---
title: Inheritance and super
kind: theory_practice
xp: 10
---
=== theory
Ruby supports single inheritance with `<`. Inside an overridden method, call `super` to invoke the parent class's implementation:
```ruby
class Notification
  attr_reader :message
  def initialize(message)
    @message = message
  end
  def format
    @message
  end
end

class UrgentNotification < Notification
  def format
    "[URGENT] " + super
  end
end
```
Calling `super` without parentheses forwards all arguments automatically; `super(arg)` passes explicit arguments.
=== task
1. Define `class Employee`:
   - `attr_reader :name, :base_pay`
   - `def initialize(name, base_pay)`
   - `def pay` returning `@base_pay`
   - `def describe` returning `"#{@name}: $#{pay}"`
2. Define `class Manager < Employee`:
   - `attr_reader :bonus`
   - `def initialize(name, base_pay, bonus)`: call `super(name, base_pay)` and set `@bonus = bonus`.
   - `def pay` returning `super + @bonus`.
   - `def describe` returning `"[MGR] " + super`.
3. Create `e = Employee.new("Bob", 1000)` and `m = Manager.new("Ada", 1200, 300)` and print `e.describe` and `m.describe`.
=== hint
Notice `Employee#describe` calls `pay` on `self`, so on a `Manager` instance `super` inside `Manager#describe` automatically invokes `Manager#pay` (`1500`)!
=== starter
class Employee
  attr_reader :name, :base_pay

  def initialize(name, base_pay)
    @name = name
    @base_pay = base_pay
  end

  def pay
    @base_pay
  end

  def describe
    "#{@name}: $#{pay}"
  end
end

# Define class Manager < Employee using super in initialize, pay, and describe
=== solution
class Employee
  attr_reader :name, :base_pay

  def initialize(name, base_pay)
    @name = name
    @base_pay = base_pay
  end

  def pay
    @base_pay
  end

  def describe
    "#{@name}: $#{pay}"
  end
end

class Manager < Employee
  attr_reader :bonus

  def initialize(name, base_pay, bonus)
    super(name, base_pay)
    @bonus = bonus
  end

  def pay
    super + @bonus
  end

  def describe
    "[MGR] " + super
  end
end

e = Employee.new("Bob", 1000)
m = Manager.new("Ada", 1200, 300)
puts e.describe
puts m.describe
=== tests
output | Prints Employee and Manager descriptions using super | Bob: $1000\n[MGR] Ada: $1500
expr | Sets Manager fields and computes pay | $var("m").name === "Ada" && $var("m").bonus === 300
code | Uses < inheritance and super | /class\s+Manager\s*<\s*Employee[\s\S]*\bsuper\s*\(/
