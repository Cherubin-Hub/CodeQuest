---
title: for Loops and Integer#times
kind: theory_practice
xp: 10
---
=== theory
Ruby lets you loop over ranges with `for ... in ...` or even more idiomatically with `n.times`:
```ruby
sum = 0
for n in 1..4
  sum += n
end

steps = []
3.times { |i| steps << "S#{i}" }
```
`n.times` yields indices `0` through `n - 1`. You can also use `1.upto(3) { |n| ... }` when starting from `1`.
=== task
1. Use `for n in 1..5` to accumulate the product `fact = 1` (`1 * 2 * 3 * 4 * 5`).
2. Use `4.times { |i| ... }` to build `labels = []` containing `"tag-0"`, `"tag-1"`, `"tag-2"`, `"tag-3"`.
3. Print `"Fact=#{fact} Labels=#{labels.join(',')}"`.
=== hint
Inside `4.times { |i| labels << "tag-#{i}" }`, `i` takes values `0, 1, 2, 3`.
=== starter
fact = 1
labels = []
# Use a for..in loop for fact and 4.times for labels
=== solution
fact = 1
for n in 1..5
  fact *= n
end

labels = []
4.times { |i| labels << "tag-#{i}" }

puts "Fact=#{fact} Labels=#{labels.join(',')}"
=== tests
output | Prints factorial and times labels | Fact=120 Labels=tag-0,tag-1,tag-2,tag-3
expr | Computes fact=120 and 4 labels | $var("fact") === 120 && $var("labels").length === 4
code | Uses for..in and .times | /\bfor\s+\w+\s+in\b[\s\S]*\.times\b/
