---
title: begin, rescue, ensure, and raise
kind: theory_practice
xp: 10
---
=== theory
Ruby handles runtime failures with `begin` / `rescue` / `ensure` / `end` and throws exceptions using `raise`:
```ruby
begin
  raise ArgumentError, "Negative amount" if amount < 0
  puts "OK: #{amount}"
rescue ArgumentError => e
  puts "Rescued: #{e.message}"
ensure
  puts "Cleanup complete"
end
```
- `rescue SomeError => e` binds the exception object to `e`, where `e.message` holds its description.
- `ensure` always runs whether an error was raised or not.
=== task
Write `def safe_divide(a, b)`:
1. Inside a `begin ... rescue ... ensure ... end` block:
   - If `b == 0`, `raise ZeroDivisionError, "Cannot divide by zero"`.
   - Compute `result = a / b`, print `"Result: #{result}"`, and return `result`.
2. In `rescue ZeroDivisionError => e`:
   - Print `"Error: #{e.message}"` and return `nil`.
3. In `ensure`:
   - Print `"Done"`.
4. Call `safe_divide(10, 2)` and `safe_divide(10, 0)`.
=== hint
Remember `ensure` runs right before `safe_divide` returns, so store or return the result cleanly inside `begin` and `rescue`.
=== starter
def safe_divide(a, b)
  # Use begin, raise ZeroDivisionError, rescue ZeroDivisionError => e, and ensure
end

safe_divide(10, 2)
safe_divide(10, 0)
=== solution
def safe_divide(a, b)
  begin
    raise ZeroDivisionError, "Cannot divide by zero" if b == 0
    result = a / b
    puts "Result: #{result}"
    result
  rescue ZeroDivisionError => e
    puts "Error: #{e.message}"
    nil
  ensure
    puts "Done"
  end
end

safe_divide(10, 2)
safe_divide(10, 0)
=== tests
output | Prints division result, rescued error, and ensure cleanup | Result: 5\nDone\nError: Cannot divide by zero\nDone
expr | Returns 5 on valid division and null on zero division | $call("safe_divide", 12, 3) === 4 && $call("safe_divide", 12, 0) === null
code | Uses begin, rescue => e, raise, and ensure | /\bbegin\b[\s\S]*\braise\b[\s\S]*\brescue\s+ZeroDivisionError\s*=>\s*e[\s\S]*\bensure\b/
