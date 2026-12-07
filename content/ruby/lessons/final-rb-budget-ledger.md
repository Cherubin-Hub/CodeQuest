---
title: Challenge: Budget Ledger Aggregator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `Struct.new`, keyword parameters, `group_by`, `reduce`, `sort_by`, and Hashes into a **Budget Ledger Aggregator**.
=== task
1. Define `Entry = Struct.new(:category, :amount, :kind)` (where `:kind` is `:income` or `:expense`).
2. Write `def summarize_ledger(entries, currency: "$")`:
   - Compute `income = entries.select { |e| e.kind == :income }.sum(&:amount)`.
   - Compute `expense = entries.select { |e| e.kind == :expense }.sum(&:amount)`.
   - Compute `net = income - expense`.
   - Group expenses by `category` using `.group_by(&:category)` and transform each category array into its summed total (e.g. `by_cat = expense_groups.transform_values { |list| list.sum(&:amount) }`).
   - Sort categories by total descending (`by_cat.to_a.sort_by { |_cat, amt| -amt }`) and format each as `"#{cat}=#{currency}#{amt}"`.
   - Return `{ net: net, summary: "Net=#{currency}#{net} | #{formatted.join(', ')}" }`.
3. Test with:
   ```ruby
   entries = [
     Entry.new(:salary, 3000, :income),
     Entry.new(:rent, 1200, :expense),
     Entry.new(:food, 350, :expense),
     Entry.new(:food, 150, :expense)
   ]
   ```
   and print `summarize_ledger(entries)[:summary]`.
=== hint
Filter expenses first (`expenses = entries.select { |e| e.kind == :expense }`), then `expenses.group_by(&:category).transform_values { |rows| rows.sum(&:amount) }`.
=== starter
Entry = Struct.new(:category, :amount, :kind)

def summarize_ledger(entries, currency: "$")
  # Compute income, expense, net, and top expense categories
end

entries = [
  Entry.new(:salary, 3000, :income),
  Entry.new(:rent, 1200, :expense),
  Entry.new(:food, 350, :expense),
  Entry.new(:food, 150, :expense)
]
# Print summarize_ledger(entries)[:summary]
=== solution
Entry = Struct.new(:category, :amount, :kind)

def summarize_ledger(entries, currency: "$")
  income = entries.select { |e| e.kind == :income }.sum(&:amount)
  expenses = entries.select { |e| e.kind == :expense }
  expense = expenses.sum(&:amount)
  net = income - expense

  by_cat = expenses.group_by(&:category).transform_values { |rows| rows.sum(&:amount) }
  formatted = by_cat.to_a.sort_by { |_cat, amt| -amt }.map { |cat, amt| "#{cat}=#{currency}#{amt}" }

  {
    net: net,
    summary: "Net=#{currency}#{net} | #{formatted.join(', ')}"
  }
end

entries = [
  Entry.new(:salary, 3000, :income),
  Entry.new(:rent, 1200, :expense),
  Entry.new(:food, 350, :expense),
  Entry.new(:food, 150, :expense)
]

report = summarize_ledger(entries)
puts report[:summary]
=== tests
output | Prints net balance and sorted expense categories | Net=$1300 | rent=$1200, food=$500
expr | Returns net=1300 in report | $var("report").net === 1300
code | Uses Struct.new, group_by, and sort_by | /Struct\.new[\s\S]*\.group_by[\s\S]*\.sort_by/
