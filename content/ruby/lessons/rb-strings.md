---
title: Strings and Interpolation
kind: theory_practice
xp: 10
---
=== theory
Double-quoted strings `"..."` support `#{expr}` interpolation and escape sequences like `\n`; single-quoted strings `'...'` keep characters literal:
```ruby
name = "  ada lovelace  "
puts "Hello, #{name.strip.capitalize}!" # Hello, Ada lovelace!
puts 'Literal #{name}'                   # Literal #{name}
```
Essential Ruby string methods:
- `.length` / `.size`, `.empty?`
- `.strip`, `.upcase`, `.downcase`, `.capitalize`
- `.split(" ")`, `.include?("ada")`, `.start_with?("a")`, `.end_with?("e")`
- `.gsub("old", "new")` (replaces all matches)
=== task
Given `raw_line = "  ruby-quest-2026  "`:
1. Create `cleaned = raw_line.strip.gsub("-", " ")`.
2. Create `title = cleaned.upcase`.
3. Create `parts = cleaned.split(" ")`.
4. Print:
   - `"Title: #{title} (#{cleaned.length})"`
   - `"Checks: #{cleaned.start_with?('ruby')},#{cleaned.end_with?('2026')},#{cleaned.include?('quest')},#{"".empty?}"`
   - `"First=#{parts[0].capitalize} Count=#{parts.size}"`
=== hint
Chain `raw_line.strip.gsub("-", " ")` to get `"ruby quest 2026"`, then call `.upcase`, `.split(" ")`, `.length`, `.start_with?`, `.end_with?`, and `.include?`.
=== starter
raw_line = "  ruby-quest-2026  "
# Clean, transform, split, and print the three summary lines
=== solution
raw_line = "  ruby-quest-2026  "
cleaned = raw_line.strip.gsub("-", " ")
title = cleaned.upcase
parts = cleaned.split(" ")

puts "Title: #{title} (#{cleaned.length})"
puts "Checks: #{cleaned.start_with?('ruby')},#{cleaned.end_with?('2026')},#{cleaned.include?('quest')},#{"".empty?}"
puts "First=#{parts[0].capitalize} Count=#{parts.size}"
=== tests
output | Prints formatted string transformations and checks | Title: RUBY QUEST 2026 (15)\nChecks: true,true,true,true\nFirst=Ruby Count=3
expr | Produces cleaned and title variables | $var("cleaned") === "ruby quest 2026" && $var("title") === "RUBY QUEST 2026"
code | Uses #{} interpolation and gsub | /\.gsub[\s\S]*#\{/
