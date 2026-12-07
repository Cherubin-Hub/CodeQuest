---
title: Recap: Subscription Billing Models
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite **classes**, `attr_accessor`, `<` inheritance with `super`, class factory/counters (`def self.` + `@@cvar`), and `Struct.new` into a clean **Subscription Billing** model layer.
=== task
1. Define `LineItem = Struct.new(:label, :cents)` with `def dollars` returning `cents / 100.0`.
2. Define `class Plan`:
   - `@@created = 0`
   - `attr_reader :name`
   - `attr_accessor :monthly_cents`
   - `def initialize(name, monthly_cents)`: stores `@name`, `@monthly_cents`, increments `@@created += 1`.
   - `def total_cents` returning `@monthly_cents`.
   - `def self.created` returning `@@created`.
3. Define `class ProPlan < Plan`:
   - `attr_reader :seats`
   - `def initialize(name, monthly_cents, seats)`: calls `super(name, monthly_cents)` and sets `@seats = seats`.
   - `def total_cents` returning `super + (@seats * 500)`.
   - `def self.starter_pro` returning `new("Pro", 2000, 3)`.
4. Build `basic = Plan.new("Basic", 1000)`, `pro = ProPlan.starter_pro`, and `addon = LineItem.new("Support", 1500)`.
5. Print `"Basic=#{basic.total_cents} Pro=#{pro.total_cents} Addon=#{addon.dollars} Created=#{Plan.created}"`.
=== hint
Notice `ProPlan < Plan` shares `@@created` with `Plan`, so creating `basic` and `pro` sets `Plan.created == 2`!
=== starter
# Define LineItem with Struct.new, Plan with @@created, and ProPlan < Plan

basic = Plan.new("Basic", 1000)
pro = ProPlan.starter_pro
addon = LineItem.new("Support", 1500)
# Print Basic, Pro, Addon, and Created
=== solution
LineItem = Struct.new(:label, :cents) do
  def dollars
    cents / 100.0
  end
end

class Plan
  @@created = 0
  attr_reader :name
  attr_accessor :monthly_cents

  def initialize(name, monthly_cents)
    @name = name
    @monthly_cents = monthly_cents
    @@created += 1
  end

  def total_cents
    @monthly_cents
  end

  def self.created
    @@created
  end
end

class ProPlan < Plan
  attr_reader :seats

  def initialize(name, monthly_cents, seats)
    super(name, monthly_cents)
    @seats = seats
  end

  def total_cents
    super + (@seats * 500)
  end

  def self.starter_pro
    new("Pro", 2000, 3)
  end
end

basic = Plan.new("Basic", 1000)
pro = ProPlan.starter_pro
addon = LineItem.new("Support", 1500)

puts "Basic=#{basic.total_cents} Pro=#{pro.total_cents} Addon=#{addon.dollars} Created=#{Plan.created}"
=== tests
output | Prints billing totals, addon dollars, and created count | Basic=1000 Pro=3500 Addon=15.0 Created=2
expr | Computes ProPlan total_cents=3500 | $var("pro").seats === 3 && $var("basic").monthly_cents === 1000
code | Uses Struct.new, inheritance <, super, and def self. | /Struct\.new[\s\S]*class\s+ProPlan\s*<\s*Plan[\s\S]*\bsuper\b[\s\S]*def\s+self\./
