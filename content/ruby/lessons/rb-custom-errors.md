---
title: Custom Exceptions and Domain Errors
kind: theory_practice
xp: 10
---
=== theory
In idiomatic Ruby, define domain-specific errors by subclassing `StandardError`:
```ruby
class ValidationError < StandardError; end
class AuthError < StandardError; end

def check_age(age)
  raise ValidationError, "Age must be positive" if age <= 0
  age
end
```
You can stack multiple `rescue` clauses from most specific to most general so callers handle each failure mode cleanly.
=== task
1. Define two custom exception classes:
   - `class EmptyNameError < StandardError; end`
   - `class LimitExceededError < StandardError; end`
2. Write `def register_seat(name, seat_num)`:
   - `raise EmptyNameError, "Name is blank"` if `name.nil? || name.strip.empty?`.
   - `raise LimitExceededError, "Seat #{seat_num} out of range"` if `seat_num < 1 || seat_num > 50`.
   - Return `"Assigned #{name.strip} -> ##{seat_num}"`.
3. Run each input in `[["", 10], ["Ada", 99], ["Ada", 12]]` inside `begin ... rescue`:
   - `rescue EmptyNameError => e` -> print `"EMPTY: #{e.message}"`
   - `rescue LimitExceededError => e` -> print `"LIMIT: #{e.message}"`
   - Otherwise print the returned string.
=== hint
Inside the loop over `[["", 10], ["Ada", 99], ["Ada", 12]]`, wrap `puts register_seat(name, seat)` in `begin ... rescue EmptyNameError => e ... rescue LimitExceededError => e ... end`.
=== starter
class EmptyNameError < StandardError; end
class LimitExceededError < StandardError; end

def register_seat(name, seat_num)
  # Raise EmptyNameError or LimitExceededError when invalid
end

[["", 10], ["Ada", 99], ["Ada", 12]].each do |name, seat|
  # Call register_seat and rescue each custom error
end
=== solution
class EmptyNameError < StandardError; end
class LimitExceededError < StandardError; end

def register_seat(name, seat_num)
  raise EmptyNameError, "Name is blank" if name.nil? || name.strip.empty?
  raise LimitExceededError, "Seat #{seat_num} out of range" if seat_num < 1 || seat_num > 50
  "Assigned #{name.strip} -> ##{seat_num}"
end

[["", 10], ["Ada", 99], ["Ada", 12]].each do |name, seat|
  begin
    puts register_seat(name, seat)
  rescue EmptyNameError => e
    puts "EMPTY: #{e.message}"
  rescue LimitExceededError => e
    puts "LIMIT: #{e.message}"
  end
end
=== tests
output | Catches each custom StandardError subclass distinctly | EMPTY: Name is blank\nLIMIT: Seat 99 out of range\nAssigned Ada -> #12
expr | Returns formatted seat string on valid input | $call("register_seat", "Bob", 5) === "Assigned Bob -> #5"
code | Subclasses StandardError for custom errors | /class\s+EmptyNameError\s*<\s*StandardError[\s\S]*class\s+LimitExceededError\s*<\s*StandardError/
