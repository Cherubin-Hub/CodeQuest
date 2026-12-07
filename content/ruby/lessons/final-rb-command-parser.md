---
title: Challenge: Mini Command Router
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `split`, symbol conversion (`.to_sym`), `case`/`when`, symbol-keyed handler lambdas, and `raise`/`rescue` into a **Mini Command Router**.
=== task
1. Define `class CommandError < StandardError; end`.
2. Build a `handlers` hash mapping command symbols to lambdas:
   - `add:` `->(a, b) { a + b }`
   - `mul:` `->(a, b) { a * b }`
   - `max:` `->(a, b) { [a, b].max }`
3. Write `def dispatch(line, handlers)`:
   - Split `parts = line.strip.split`.
   - Raise `CommandError, "Empty command"` if `parts.empty?`.
   - Convert `cmd = parts[0].downcase.to_sym`.
   - Look up `fn = handlers[cmd]`; raise `CommandError, "Unknown command: #{cmd}"` unless `fn`.
   - Parse `args = parts.drop(1).map(&:to_i)`.
   - Return `fn.call(args[0], args[1])`.
4. Run `commands = ["ADD 4 5", "mul 3 7", "noop 1 2", "max 9 2"]`:
   - Inside `begin ... rescue CommandError => e`:
     - Print `"#{line.split.first.downcase}=#{dispatch(line, handlers)}"` on success, or `"ERR:#{e.message}"` on `CommandError`.
=== hint
Use `parts.drop(1).map(&:to_i)` to turn the remaining string tokens into integers, then invoke `fn.call(args[0], args[1])`.
=== starter
class CommandError < StandardError; end

handlers = {
  add: ->(a, b) { a + b },
  mul: ->(a, b) { a * b },
  max: ->(a, b) { [a, b].max }
}

def dispatch(line, handlers)
  # Parse line, look up handler by symbol, raise CommandError if missing, and call handler
end

commands = ["ADD 4 5", "mul 3 7", "noop 1 2", "max 9 2"]
# Dispatch each command with begin/rescue CommandError
=== solution
class CommandError < StandardError; end

handlers = {
  add: ->(a, b) { a + b },
  mul: ->(a, b) { a * b },
  max: ->(a, b) { [a, b].max }
}

def dispatch(line, handlers)
  parts = line.strip.split
  raise CommandError, "Empty command" if parts.empty?

  cmd = parts[0].downcase.to_sym
  fn = handlers[cmd]
  raise CommandError, "Unknown command: #{cmd}" unless fn

  args = parts.drop(1).map(&:to_i)
  fn.call(args[0], args[1])
end

commands = ["ADD 4 5", "mul 3 7", "noop 1 2", "max 9 2"]
commands.each do |line|
  begin
    result = dispatch(line, handlers)
    puts "#{line.split.first.downcase}=#{result}"
  rescue CommandError => e
    puts "ERR:#{e.message}"
  end
end
=== tests
output | Dispatches lambda handlers and rescues unknown command | add=9\nmul=21\nERR:Unknown command: noop\nmax=9
expr | Evaluates dispatch directly | $call("dispatch", "add 10 20", $var("handlers")) === 30
code | Uses lambdas, to_sym, drop, and rescue CommandError | /->\s*\([^)]*\)[\s\S]*\.to_sym[\s\S]*\.drop\s*\([\s\S]*\brescue\s+CommandError/
