---
title: Hello, Ruby
kind: theory_practice
xp: 10
---
=== theory
Ruby is designed for programmer happiness and clean, readable syntax — no semicolons or `main()` wrapper required:
```ruby
# Single-line comments start with #
puts "Hello, World!"   # prints with a newline
print "Loading"        # prints without a newline
print "...done\n"
p :ready               # debug-inspects values (:ready, "text", nil)
```
Use `puts` for normal output lines, `print` when staying on the same line, and `p` to inspect exact Ruby types.
=== task
Write a Ruby program that prints three lines:
1. Use `puts` to print `Ruby Ready`.
2. Use `print` twice (`"Welcome to "` then `"CodeQuest\n"`) to print `Welcome to CodeQuest` on one line.
3. Use `p` to inspect the symbol `:ok`.
=== hint
Call `puts "Ruby Ready"`, then `print "Welcome to "` and `print "CodeQuest\n"`, and finally `p :ok`.
=== starter
# Print the welcome lines using puts, print, and p
=== solution
puts "Ruby Ready"
print "Welcome to "
print "CodeQuest\n"
p :ok
=== tests
output | Prints expected puts, print, and p output | Ruby Ready\nWelcome to CodeQuest\n:ok
code | Uses puts, print, and p | /\bputs\b[\s\S]*\bprint\b[\s\S]*\bp\s+:ok/
