---
title: Reading a Configurable Reporter
kind: theory_practice
xp: 10
---
=== theory
Ruby modules often combine `Struct`, keyword arguments, lambdas, and `yield` to keep reporting code concise and extensible.
=== task
Read `report.rb` and `main.rb`, then complete `main.rb`:
1. Define a lambda `high_score = ->(r) { r.score >= 80 }`.
2. Call `Reporter.render(rows, filter: high_score)` **with a block** `{ |r| "#{r.name}=#{r.score}" }`, and print the returned joined string (use `puts`).
3. Also call `Reporter.render(rows)` **without** a filter or block and print it!
=== hint
Look at `Reporter.render` in `report.rb`: when a block is given, it formats each kept `Row` with `yield(row)`; otherwise it uses `row.default_line`.
=== starter
==> report.rb <==
Row = Struct.new(:name, :score) do
  def default_line
    "#{name}:#{score}"
  end
end

module Reporter
  def self.render(rows, filter: nil)
    kept = filter ? rows.select(&filter) : rows
    lines = kept.map { |r| block_given? ? yield(r) : r.default_line }
    lines.join(" | ")
  end
end

==> main.rb <==
require_relative "report"

rows = [
  Row.new("Ada", 95),
  Row.new("Bob", 60),
  Row.new("Cat", 88)
]

# Define high_score lambda and print both Reporter.render calls
=== solution
==> report.rb <==
Row = Struct.new(:name, :score) do
  def default_line
    "#{name}:#{score}"
  end
end

module Reporter
  def self.render(rows, filter: nil)
    kept = filter ? rows.select(&filter) : rows
    lines = kept.map { |r| block_given? ? yield(r) : r.default_line }
    lines.join(" | ")
  end
end

==> main.rb <==
require_relative "report"

rows = [
  Row.new("Ada", 95),
  Row.new("Bob", 60),
  Row.new("Cat", 88)
]

high_score = ->(r) { r.score >= 80 }
puts Reporter.render(rows, filter: high_score) { |r| "#{r.name}=#{r.score}" }
puts Reporter.render(rows)
=== tests
output | Prints filtered yielded report and default full report | Ada=95 | Cat=88\nAda:95 | Bob:60 | Cat:88
code | Passes lambda filter and block to Reporter.render | /Reporter\.render\s*\(\s*rows\s*,\s*filter:\s*high_score\s*\)/
