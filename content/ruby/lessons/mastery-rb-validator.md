---
title: Challenge: Safe Order Validator
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite **module mixins**, **classes**, **custom `StandardError` subclasses**, and **`begin`/`rescue`/`ensure`** into a resilient **Order Validator**.
=== task
1. Define `class OrderError < StandardError; end`.
2. Define `module Auditable` with `def audit_tag` returning `"[AUDIT:#{order_id}]"`.
3. Define `class Order`:
   - `include Auditable`
   - `attr_reader :order_id, :sku, :qty`
   - `def initialize(order_id, sku, qty)`:
     - `raise OrderError, "SKU required"` if `sku.nil? || sku.strip.empty?`
     - `raise OrderError, "Quantity must be positive"` if `qty <= 0`
     - Set `@order_id`, `@sku = sku.strip`, `@qty = qty`.
   - `def summary` returning `"#{audit_tag} #{@sku} x#{@qty}"`.
4. Process `specs = [["O1", "KB-1", 2], ["O2", "", 1], ["O3", "MS-9", 0]]`:
   - In `begin`: create `Order.new(id, sku, qty)` and print `order.summary`.
   - In `rescue OrderError => e`: print `"Rejected #{id}: #{e.message}"`.
   - In `ensure`: count `processed += 1`.
5. Print `"Processed=#{processed}"`.
=== hint
Notice `audit_tag` inside `module Auditable` calls `order_id`, which is provided by `attr_reader :order_id` on `Order`!
=== starter
class OrderError < StandardError; end

module Auditable
  # Define audit_tag
end

class Order
  # Mix in Auditable, validate in initialize, and define summary
end

processed = 0
specs = [["O1", "KB-1", 2], ["O2", "", 1], ["O3", "MS-9", 0]]
# Process specs with begin/rescue OrderError/ensure and print Processed count
=== solution
class OrderError < StandardError; end

module Auditable
  def audit_tag
    "[AUDIT:#{order_id}]"
  end
end

class Order
  include Auditable
  attr_reader :order_id, :sku, :qty

  def initialize(order_id, sku, qty)
    raise OrderError, "SKU required" if sku.nil? || sku.strip.empty?
    raise OrderError, "Quantity must be positive" if qty <= 0
    @order_id = order_id
    @sku = sku.strip
    @qty = qty
  end

  def summary
    "#{audit_tag} #{@sku} x#{@qty}"
  end
end

processed = 0
specs = [["O1", "KB-1", 2], ["O2", "", 1], ["O3", "MS-9", 0]]

specs.each do |id, sku, qty|
  begin
    order = Order.new(id, sku, qty)
    puts order.summary
  rescue OrderError => e
    puts "Rejected #{id}: #{e.message}"
  ensure
    processed += 1
  end
end

puts "Processed=#{processed}"
=== tests
output | Validates orders, rescues OrderError, and counts processed in ensure | [AUDIT:O1] KB-1 x2\nRejected O2: SKU required\nRejected O3: Quantity must be positive\nProcessed=3
expr | Tracks processed=3 | $var("processed") === 3
code | Defines Auditable module and OrderError < StandardError | /\bmodule\s+Auditable\b/
code | Defines OrderError subclassing StandardError | /class\s+OrderError\s*<\s*StandardError\b/
code | Uses rescue OrderError and ensure | /\brescue\s+OrderError[\s\S]*\bensure\b/
