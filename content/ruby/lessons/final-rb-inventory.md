---
title: Challenge: Warehouse Stock Tracker
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `class`, `attr_reader`, custom `StandardError` subclasses, predicate/bang methods (`in_stock?`, `restock!`, `sell!`), and `begin`/`rescue` into a **Warehouse Stock Tracker**.
=== task
1. Define `class StockError < StandardError; end`.
2. Define `class StockItem`:
   - `attr_reader :sku, :name, :qty, :unit_price`
   - `def initialize(sku, name, qty, unit_price)`: sets `@sku`, `@name`, `@qty`, `@unit_price`.
   - `def in_stock?` returning `@qty > 0`.
   - `def total_value` returning `@qty * @unit_price`.
   - `def restock!(amount)`:
     - `raise StockError, "Invalid restock"` if `amount <= 0`.
     - Adds `amount` to `@qty` and returns `self`.
   - `def sell!(amount)`:
     - `raise StockError, "Invalid qty"` if `amount <= 0`.
     - `raise StockError, "Out of stock"` if `amount > @qty`.
     - Subtracts `amount` from `@qty` and returns `self`.
3. Create `item = StockItem.new("DK-1", "Desk", 5, 120)`.
4. Chain `item.restock!(3).sell!(2)`.
5. Inside `begin ... rescue StockError => e`, call `item.sell!(20)` and print `"Error: #{e.message}"`.
6. Print `"Qty=#{item.qty} InStock=#{item.in_stock?} Value=#{item.total_value}"`.
=== hint
Return `self` from both `restock!` and `sell!` so `item.restock!(3).sell!(2)` works as a clean fluent chain.
=== starter
class StockError < StandardError; end

class StockItem
  # Add attr_reader, initialize, in_stock?, total_value, restock!, and sell!
end

item = StockItem.new("DK-1", "Desk", 5, 120)
# Restock 3, sell 2, rescue StockError on sell!(20), and print summary
=== solution
class StockError < StandardError; end

class StockItem
  attr_reader :sku, :name, :qty, :unit_price

  def initialize(sku, name, qty, unit_price)
    @sku = sku
    @name = name
    @qty = qty
    @unit_price = unit_price
  end

  def in_stock?
    @qty > 0
  end

  def total_value
    @qty * @unit_price
  end

  def restock!(amount)
    raise StockError, "Invalid restock" if amount <= 0
    @qty += amount
    self
  end

  def sell!(amount)
    raise StockError, "Invalid qty" if amount <= 0
    raise StockError, "Out of stock" if amount > @qty
    @qty -= amount
    self
  end
end

item = StockItem.new("DK-1", "Desk", 5, 120)
item.restock!(3).sell!(2)

begin
  item.sell!(20)
rescue StockError => e
  puts "Error: #{e.message}"
end

puts "Qty=#{item.qty} InStock=#{item.in_stock?} Value=#{item.total_value}"
=== tests
output | Catches Out of stock and prints updated StockItem state | Error: Out of stock\nQty=6 InStock=true Value=720
expr | Updates qty to 6 and total_value to 720 | $var("item").qty === 6 && $var("item").unit_price === 120
code | Uses StockError < StandardError, !/? methods, and rescue | /class\s+StockError\s*<\s*StandardError[\s\S]*def\s+in_stock\?[\s\S]*def\s+restock![\s\S]*\brescue\s+StockError/
