---
title: Lightweight Models with Struct.new
kind: theory_practice
xp: 10
---
=== theory
When you just need a simple data container with getters, setters, `.members`, and structural `==` equality, `Struct.new` saves boilerplate — and even accepts a `do ... end` block for custom methods:
```ruby
Point = Struct.new(:x, :y) do
  def sum
    x + y
  end
end

p1 = Point.new(3, 4)
p2 = Point.new(3, 4)
puts p1 == p2    # true
puts p1.sum      # 7
```
=== task
1. Define `Metric = Struct.new(:name, :value, :unit)` with a `do ... end` block containing `def display` returning `"#{name}: #{value}#{unit}"`.
2. Create:
   - `m1 = Metric.new("Latency", 42, "ms")`
   - `m2 = Metric.new("Latency", 42, "ms")`
3. Update `m2.value = 50`.
4. Print:
   - `m1.display`
   - `"Equal=#{m1 == Metric.new('Latency', 42, 'ms')} Changed=#{m1 == m2} Members=#{m1.members.join(',')}"`
=== hint
Pass symbols `:name, :value, :unit` to `Struct.new(...) do ... end`. Inside `def display`, `name`, `value`, and `unit` are getter methods on the struct.
=== starter
# Define Metric = Struct.new(:name, :value, :unit) with display method

m1 = Metric.new("Latency", 42, "ms")
m2 = Metric.new("Latency", 42, "ms")
# Mutate m2.value = 50 and print display plus equality/members check
=== solution
Metric = Struct.new(:name, :value, :unit) do
  def display
    "#{name}: #{value}#{unit}"
  end
end

m1 = Metric.new("Latency", 42, "ms")
m2 = Metric.new("Latency", 42, "ms")
m2.value = 50

puts m1.display
puts "Equal=#{m1 == Metric.new('Latency', 42, 'ms')} Changed=#{m1 == m2} Members=#{m1.members.join(',')}"
=== tests
output | Prints Struct display, structural equality, and members | Latency: 42ms\nEqual=true Changed=false Members=name,value,unit
expr | Keeps m1.value=42 and m2.value=50 | $var("m1").value === 42 && $var("m2").value === 50
code | Uses Struct.new with symbols | /Struct\.new\s*\(\s*:name\s*,\s*:value\s*,\s*:unit\s*\)/
