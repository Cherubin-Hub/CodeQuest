---
title: yield and block_given?
kind: theory_practice
xp: 10
---
=== theory
Any Ruby method can accept a block implicitly and run it with `yield`. Use `block_given?` to make the block optional:
```ruby
def wrap_box(title)
  content = block_given? ? yield(title) : title.upcase
  "[#{content}]"
end

puts wrap_box("ruby")                # [RUBY]
puts wrap_box("ruby") { |t| "*#{t}*" } # [*ruby*]
```
You can also `yield` multiple times inside a method to build custom iterators or retry wrappers!
=== task
1. Write `def transform_text(text)`:
   - If `block_given?`, return `yield(text.strip)`.
   - Otherwise return `text.strip.upcase`.
2. Write `def repeat_join(count, sep = "-")`:
   - Collect `parts = []` by running `count.times { |i| parts << yield(i) }`.
   - Return `parts.join(sep)`.
3. Print:
   - `transform_text("  ruby  ")`
   - `transform_text("  ruby  ") { |s| "<#{s}>" }`
   - `repeat_join(3) { |i| "S#{i + 1}" }`
=== hint
Inside `transform_text`, check `if block_given?` and call `yield(text.strip)`. Inside `repeat_join`, call `yield(i)` inside `count.times`.
=== starter
def transform_text(text)
  # Use block_given? and yield(text.strip)
end

def repeat_join(count, sep = "-")
  # Collect yield(i) count times and join with sep
end

# Print all three calls
=== solution
def transform_text(text)
  return yield(text.strip) if block_given?
  text.strip.upcase
end

def repeat_join(count, sep = "-")
  parts = []
  count.times { |i| parts << yield(i) }
  parts.join(sep)
end

puts transform_text("  ruby  ")
puts transform_text("  ruby  ") { |s| "<#{s}>" }
puts repeat_join(3) { |i| "S#{i + 1}" }
=== tests
output | Prints fallback, yielded transform, and repeat_join output | RUBY\n<ruby>\nS1-S2-S3
expr | Returns default uppercase when no block is given | $call("transform_text", "  ok ") === "OK"
code | Uses yield and block_given? | /\bblock_given\?[\s\S]*\byield\b/
