---
title: Recap: Cart & Inventory Aggregator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine Ruby **Arrays**, **Hashes**, symbol keys, `.fetch`, `.merge`, `.uniq`, and `.sum` to build a **Cart & Inventory Aggregator**.
=== task
Write `def summarize_cart(orders, stock)`:
- `orders` is an array of hashes like `[{ sku: :a1, qty: 2 }, { sku: :b2, qty: 1 }, { sku: :a1, qty: 3 }]`.
- `stock` is a hash of available units like `{ a1: 10, b2: 4 }`.
1. Accumulate total ordered quantity per SKU into a `counts = {}` hash (use `counts.fetch(sku, 0) + qty`).
2. Compute `total_units = counts.values.sum`.
3. Compute `remaining` by merging updated quantities into `stock` (`stock.merge(...)` or updating a copy where each key `sku` becomes `stock.fetch(sku, 0) - qty`).
4. Return `{ counts: counts, total_units: total_units, remaining: remaining }`.
5. Call `res = summarize_cart(orders, stock)` with:
   - `orders = [{ sku: :a1, qty: 2 }, { sku: :b2, qty: 1 }, { sku: :a1, qty: 3 }]`
   - `stock = { a1: 10, b2: 4, c3: 2 }`
6. Print `"Total=#{res[:total_units]} SKUs=#{res[:counts].keys.size} Left=#{res[:remaining][:a1]},#{res[:remaining][:b2]},#{res[:remaining][:c3]}"`.
=== hint
Iterate `orders.each { |o| sku = o[:sku]; counts[sku] = counts.fetch(sku, 0) + o[:qty] }`, then build `deducted` or transform `counts` and merge into `stock`.
=== starter
def summarize_cart(orders, stock)
  # Aggregate counts per sku, compute total_units, and calculate remaining stock
end

orders = [{ sku: :a1, qty: 2 }, { sku: :b2, qty: 1 }, { sku: :a1, qty: 3 }]
stock = { a1: 10, b2: 4, c3: 2 }
# Call summarize_cart and print Total, SKUs, and Left
=== solution
def summarize_cart(orders, stock)
  counts = {}
  orders.each do |order|
    sku = order[:sku]
    counts[sku] = counts.fetch(sku, 0) + order[:qty]
  end

  remaining = stock.merge(counts) { |_k, avail, ordered| avail - ordered }
  {
    counts: counts,
    total_units: counts.values.sum,
    remaining: remaining
  }
end

orders = [{ sku: :a1, qty: 2 }, { sku: :b2, qty: 1 }, { sku: :a1, qty: 3 }]
stock = { a1: 10, b2: 4, c3: 2 }
res = summarize_cart(orders, stock)
puts "Total=#{res[:total_units]} SKUs=#{res[:counts].keys.size} Left=#{res[:remaining][:a1]},#{res[:remaining][:b2]},#{res[:remaining][:c3]}"
=== tests
output | Prints aggregated cart totals and remaining stock | Total=6 SKUs=2 Left=5,3,2
expr | Summarizes arbitrary cart batches | $call("summarize_cart", [{ sku: "x", qty: 4 }, { sku: "x", qty: 2 }], { x: 10 }).total_units === 6
code | Uses fetch and merge | /\.fetch\b[\s\S]*\.merge\b/
