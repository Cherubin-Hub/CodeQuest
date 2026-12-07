---
title: Modules, Mixins, and Namespaces
kind: theory_practice
xp: 10
---
=== theory
Ruby **Modules** serve two essential roles:
1. **Mixins**: Share instance methods across classes via `include Mixin`.
2. **Namespaces**: Group related classes and constants without collisions, accessed via `Mod::ClassName`:
```ruby
module Formattable
  def badge
    "[#{label}]"
  end
end

module Catalog
  TAX_RATE = 0.1
  class Product
    include Formattable
    attr_reader :label
    def initialize(label)
      @label = label
    end
  end
end

p = Catalog::Product.new("Book")
puts p.badge   # [Book]
```
=== task
1. Define `module Timestamped` with method `stamp` returning `"[LOG] #{describe}"`.
2. Define `module Inventory`:
   - Constant `VERSION = 2`.
   - `class Item` inside `Inventory`:
     - `include Timestamped`
     - `attr_reader :sku, :name`
     - `def initialize(sku, name)`
     - `def describe` returning `"#{@sku}: #{@name}"`
3. Create `item = Inventory::Item.new("A1", "Keyboard")`.
4. Print `"#{item.stamp} (v#{Inventory::VERSION})"`.
=== hint
Place `class Item ... end` inside `module Inventory ... end` and call `include Timestamped` inside `class Item`.
=== starter
module Timestamped
  # Define stamp returning "[LOG] #{describe}"
end

module Inventory
  VERSION = 2
  # Define class Item with include Timestamped, initialize(sku, name), and describe
end

item = Inventory::Item.new("A1", "Keyboard")
# Print item.stamp and Inventory::VERSION
=== solution
module Timestamped
  def stamp
    "[LOG] #{describe}"
  end
end

module Inventory
  VERSION = 2

  class Item
    include Timestamped
    attr_reader :sku, :name

    def initialize(sku, name)
      @sku = sku
      @name = name
    end

    def describe
      "#{@sku}: #{@name}"
    end
  end
end

item = Inventory::Item.new("A1", "Keyboard")
puts "#{item.stamp} (v#{Inventory::VERSION})"
=== tests
output | Prints mixed-in stamp and namespaced constant | [LOG] A1: Keyboard (v2)
expr | Instantiates Inventory::Item with sku and name | $var("item").sku === "A1" && $var("item").name === "Keyboard"
code | Uses module, include, and :: namespace | /\bmodule\s+Timestamped[\s\S]*\binclude\s+Timestamped[\s\S]*Inventory::Item/
