---
title: Methods, Defaults, Keyword Args, and ?/!
kind: theory_practice
xp: 10
---
=== theory
Ruby methods (`def ... end`) implicitly return the value of their last evaluated expression, and support defaults plus named keyword parameters:
```ruby
def format_badge(label, prefix = "[", suffix: "]")
  return "" if label.empty?
  "#{prefix}#{label}#{suffix}"
end
```
Naming conventions carry meaning in Ruby:
- Predicate methods end with `?` (`valid?`, `empty?`) and return a boolean.
- Bang methods end with `!` (`normalize!`) and mutate their argument or warn of side effects.
=== task
1. Define `def valid_tag?(tag)` returning `!tag.nil? && !tag.strip.empty?`.
2. Define `def build_alert(msg, level = "INFO", prefix: "[APP]")`:
   - Return `nil` if `!valid_tag?(msg)` (use postfix `return nil unless valid_tag?(msg)`).
   - Otherwise implicitly return `"#{prefix}[#{level}] #{msg.strip}"`.
3. Define `def promote!(tags, extra)` that mutates `tags` in place (`tags << extra.upcase`) and returns `tags`.
4. Create `tags = ["CLI"]`, call `promote!(tags, "gem")`, and print:
   - `build_alert("Server up")`
   - `build_alert("  Disk full  ", "WARN", prefix: "[OPS]")`
   - `"Valid=#{valid_tag?('   ')} Tags=#{tags.join(',')}"`
=== hint
Use `return nil unless valid_tag?(msg)` for the early guard, and let `"#{prefix}[#{level}] #{msg.strip}"` be the implicit last expression!
=== starter
def valid_tag?(tag)
  # Return true when tag is non-nil and non-blank
end

def build_alert(msg, level = "INFO", prefix: "[APP]")
  # Return nil unless valid_tag?(msg), otherwise return formatted alert
end

def promote!(tags, extra)
  # Mutate tags in place with << extra.upcase
end

tags = ["CLI"]
# Call promote!, and print the two alerts plus the Valid/Tags line
=== solution
def valid_tag?(tag)
  !tag.nil? && !tag.strip.empty?
end

def build_alert(msg, level = "INFO", prefix: "[APP]")
  return nil unless valid_tag?(msg)
  "#{prefix}[#{level}] #{msg.strip}"
end

def promote!(tags, extra)
  tags << extra.upcase
end

tags = ["CLI"]
promote!(tags, "gem")

puts build_alert("Server up")
puts build_alert("  Disk full  ", "WARN", prefix: "[OPS]")
puts "Valid=#{valid_tag?('   ')} Tags=#{tags.join(',')}"
=== tests
output | Prints default, keyword-arg, and bang mutation output | [APP][INFO] Server up\n[OPS][WARN] Disk full\nValid=false Tags=CLI,GEM
expr | Supports default and keyword args directly | $call("build_alert", "Ok") === "[APP][INFO] Ok" && $call("valid_tag?", "hi") === true
code | Uses keyword parameter and ?/! method names | /def\s+valid_tag\?[\s\S]*prefix:\s*"\[APP\]"[\s\S]*def\s+promote!/
