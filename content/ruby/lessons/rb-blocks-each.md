---
title: Blocks, each, and each_with_index
kind: theory_practice
xp: 10
---
=== theory
In Ruby, **blocks** are anonymous chunks of code passed to methods:
- Use `{ |x| ... }` for concise single-line blocks.
- Use `do |x| ... end` for multi-line blocks.
```ruby
%w[alpha beta].each_with_index do |word, idx|
  puts "#{idx + 1}. #{word.upcase}"
end
```
Notice `.each` yields every element, and `.each_with_index` yields both the element and its zero-based index `idx`.
=== task
Given `tasks = ["Lint", "Test", "Build"]`:
1. Use `tasks.each_with_index do |task, idx| ... end` to print lines `1: Lint`, `2: Test`, `3: Build`.
2. Also accumulate `total_chars = 0` using `tasks.each { |t| total_chars += t.length }`.
3. Print `"Chars=#{total_chars}"`.
=== hint
Inside `tasks.each_with_index do |task, idx|`, print `"#{idx + 1}: #{task}"`.
=== starter
tasks = ["Lint", "Test", "Build"]
total_chars = 0
# Print numbered tasks with each_with_index, sum lengths with each, and print Chars
=== solution
tasks = ["Lint", "Test", "Build"]
total_chars = 0

tasks.each_with_index do |task, idx|
  puts "#{idx + 1}: #{task}"
end

tasks.each { |t| total_chars += t.length }
puts "Chars=#{total_chars}"
=== tests
output | Prints indexed tasks and character total | 1: Lint\n2: Test\n3: Build\nChars=13
expr | Computes total_chars = 13 | $var("total_chars") === 13
code | Uses do..end and each_with_index | /\.each_with_index\s+do\b[\s\S]*\.each\b/
