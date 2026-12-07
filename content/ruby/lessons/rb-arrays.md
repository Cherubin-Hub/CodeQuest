---
title: Arrays and %w Word Lists
kind: theory_practice
xp: 10
---
=== theory
Ruby arrays are ordered, dynamic collections. Create them with `[1, 2, 3]` or use `%w[...]` for clean word lists without quotes:
```ruby
tags = %w[ruby rails gem]
tags << "rake"              # append with << or .push
last_tag = tags.pop         # removes & returns "rake"
```
Rich built-in array methods:
- `.first`, `.last`, `.length` / `.size`, `.empty?`, `.include?(x)`
- `.join(", ")`, `.uniq`, `.sort`, `.reverse`
- `.sum`, `.min`, `.max`, `.flatten`, `.compact` (removes `nil`s), `.take(n)`, `.drop(n)`
=== task
1. Start with `raw = [4, nil, 2, 4, 1, nil, 3]`.
2. Clean and sort it: `clean = raw.compact.uniq.sort` (`[1, 2, 3, 4]`).
3. Create `words = %w[gem ruby api]` and append `"cli"` with `<<` (or `.push`), then sort them into `sorted_words = words.sort`.
4. Also flatten `nested = [[10, 20], [30, 40]].flatten`, take the first `3` (`nested.take(3)`), and drop the first `1` (`nested.drop(1)`).
5. Print:
   - `"Clean=#{clean.join(',')} Sum=#{clean.sum} Min=#{clean.min} Max=#{clean.max}"`
   - `"Words=#{sorted_words.reverse.join('-')} First=#{sorted_words.first} Last=#{sorted_words.last}"`
   - `"Take=#{nested.take(3).join(',')} Drop=#{nested.drop(1).join(',')}"`
=== hint
Chain `raw.compact.uniq.sort` to drop `nil`s, remove duplicates, and sort ascending. Use `%w[gem ruby api]` for the word array.
=== starter
raw = [4, nil, 2, 4, 1, nil, 3]
# Clean raw, build %w[gem ruby api], flatten nested, and print the 3 summary lines
=== solution
raw = [4, nil, 2, 4, 1, nil, 3]
clean = raw.compact.uniq.sort

words = %w[gem ruby api]
words << "cli"
sorted_words = words.sort

nested = [[10, 20], [30, 40]].flatten

puts "Clean=#{clean.join(',')} Sum=#{clean.sum} Min=#{clean.min} Max=#{clean.max}"
puts "Words=#{sorted_words.reverse.join('-')} First=#{sorted_words.first} Last=#{sorted_words.last}"
puts "Take=#{nested.take(3).join(',')} Drop=#{nested.drop(1).join(',')}"
=== tests
output | Prints cleaned numbers, words, and take/drop slices | Clean=1,2,3,4 Sum=10 Min=1 Max=4\nWords=ruby-gem-cli-api First=api Last=ruby\nTake=10,20,30 Drop=20,30,40
expr | Produces clean and sorted_words arrays | $var("clean").join(",") === "1,2,3,4" && $var("sorted_words")[0] === "api"
code | Uses %w, compact, uniq, and flatten | /\.compact\b[\s\S]*\.uniq\b[\s\S]*%w\[[\s\S]*\.flatten\b/
