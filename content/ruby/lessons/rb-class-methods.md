---
title: Class Methods, @@cvars, and Constants
kind: theory_practice
xp: 10
---
=== theory
Inside a class, `def self.method_name` defines a **class method** (factory or utility), `@@cvar` shares a class-level counter across all instances, and `UPPER_CASE` defines a class constant:
```ruby
class Ticket
  DEFAULT_STATUS = :open
  @@issued = 0

  def self.create(title)
    new(title, DEFAULT_STATUS)
  end

  def self.issued
    @@issued
  end
end
```
Access class constants from outside with `Ticket::DEFAULT_STATUS`.
=== task
1. Define `class Session`:
   - Constant `DEFAULT_ROLE = :guest`.
   - Class variable `@@total = 0`.
   - `attr_reader :user, :role`.
   - `def initialize(user, role = DEFAULT_ROLE)`: sets `@user`, `@role`, increments `@@total += 1`.
   - Class factory `def self.create_admin(user)` returning `new(user, :admin)`.
   - Class reader `def self.total` returning `@@total`.
2. Create `s1 = Session.new("Sam")` and `s2 = Session.create_admin("Ada")`.
3. Print `"#{s1.user}=#{s1.role} #{s2.user}=#{s2.role} Total=#{Session.total} Default=#{Session::DEFAULT_ROLE}"`.
=== hint
Inside `def self.create_admin(user)`, `new(user, :admin)` calls `Session.new(user, :admin)` because `self` is the `Session` class!
=== starter
class Session
  # Define DEFAULT_ROLE, @@total, initialize, self.create_admin, and self.total
end

s1 = Session.new("Sam")
s2 = Session.create_admin("Ada")
# Print s1, s2, Session.total, and Session::DEFAULT_ROLE
=== solution
class Session
  DEFAULT_ROLE = :guest
  @@total = 0

  attr_reader :user, :role

  def initialize(user, role = DEFAULT_ROLE)
    @user = user
    @role = role
    @@total += 1
  end

  def self.create_admin(user)
    new(user, :admin)
  end

  def self.total
    @@total
  end
end

s1 = Session.new("Sam")
s2 = Session.create_admin("Ada")
puts "#{s1.user}=#{s1.role} #{s2.user}=#{s2.role} Total=#{Session.total} Default=#{Session::DEFAULT_ROLE}"
=== tests
output | Prints class factory, counter, and constant | Sam=guest Ada=admin Total=2 Default=guest
expr | Tracks s1 and s2 roles properly | $var("s1").role === ":guest" && $var("s2").role === ":admin"
code | Uses def self., @@total, and :: constant access | /def\s+self\.[\s\S]*@@total[\s\S]*Session::DEFAULT_ROLE/
