---
title: Reading a Multi-File Catalog
kind: theory_practice
xp: 10
---
=== theory
Real Ruby projects split models into separate `.rb` files and load them from `main.rb` using `require_relative "models"`.
When reading a multi-file project, inspect `models.rb` first to discover the classes, `attr_reader` fields, and helper methods available to `main.rb`.
=== task
Read `models.rb` and `main.rb`, then complete `main.rb`:
1. Keep `require_relative "models"` at the top of `main.rb`.
2. Filter `catalog` to items where `p.in_stock?` (`select(&:in_stock?)`) into `available`.
3. Compute `grand_total = available.sum(&:total_value)`.
4. Print `"Available: #{available.size}, Value: #{grand_total}"`.
=== hint
Notice `Product` in `models.rb` already defines `in_stock?` and `total_value`, so you can pass `&:in_stock?` and `&:total_value` directly!
=== starter
==> models.rb <==
class Product
  attr_reader :name, :price, :stock

  def initialize(name, price, stock)
    @name = name
    @price = price
    @stock = stock
  end

  def in_stock?
    @stock > 0
  end

  def total_value
    @price * @stock
  end
end

==> main.rb <==
require_relative "models"

catalog = [
  Product.new("Keyboard", 80, 2),
  Product.new("Monitor", 300, 0),
  Product.new("Mouse", 40, 3)
]

# Filter available products, compute grand_total, and print summary
=== solution
==> models.rb <==
class Product
  attr_reader :name, :price, :stock

  def initialize(name, price, stock)
    @name = name
    @price = price
    @stock = stock
  end

  def in_stock?
    @stock > 0
  end

  def total_value
    @price * @stock
  end
end

==> main.rb <==
require_relative "models"

catalog = [
  Product.new("Keyboard", 80, 2),
  Product.new("Monitor", 300, 0),
  Product.new("Mouse", 40, 3)
]

available = catalog.select(&:in_stock?)
grand_total = available.sum(&:total_value)
puts "Available: #{available.size}, Value: #{grand_total}"
=== tests
output | Prints Available: 2, Value: 280 | Available: 2, Value: 280
code | Uses require_relative and symbol-to-proc | /require_relative\s+"models"[\s\S]*&:(in_stock\?|total_value)/
