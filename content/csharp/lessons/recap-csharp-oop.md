---
title: Recap: Catalog Pricing Engine
kind: mastery
xp: 25
gems: 5
---
=== theory
Unite `record` + `with`, `virtual`/`override`, `static` helpers, and computed properties into a **Catalog Pricing Engine**.
=== task
1. Define `record Product(string Sku, string Name, decimal Price)`:
   - Computed property `public string Tag => $"[{Sku}] {Name}";`.
2. Define `class PricingRule`:
   - `public static decimal DefaultTax = 0.10m;`
   - `public virtual decimal Apply(Product p) => p.Price;`
3. Define `class DiscountRule : PricingRule`:
   - `public decimal Rate { get; }`
   - Constructor `public DiscountRule(decimal rate) { Rate = rate; }`
   - `public override decimal Apply(Product p) => p.Price * (1m - Rate);`
4. Create `var baseItem = new Product("KB-1", "Keyboard", 100m);` and `var upgraded = baseItem with { Price = 120m };`.
5. Use `PricingRule rule = new DiscountRule(0.25m);` to compute `decimal finalPrice = rule.Apply(upgraded);`.
6. Print `$"{upgraded.Tag} final={finalPrice} tax={finalPrice * PricingRule.DefaultTax}"`.
=== hint
With `upgraded.Price = 120m` and a `0.25m` discount, `finalPrice` is `90.00` and `tax` is `9.000`.
=== starter
// Define record Product, class PricingRule, and class DiscountRule

var baseItem = new Product("KB-1", "Keyboard", 100m);
// Create upgraded with 'with', apply DiscountRule(0.25m), and print
=== solution
record Product(string Sku, string Name, decimal Price)
{
    public string Tag => $"[{Sku}] {Name}";
}

class PricingRule
{
    public static decimal DefaultTax = 0.10m;
    public virtual decimal Apply(Product p) => p.Price;
}

class DiscountRule : PricingRule
{
    public decimal Rate { get; }
    public DiscountRule(decimal rate) { Rate = rate; }
    public override decimal Apply(Product p) => p.Price * (1m - Rate);
}

var baseItem = new Product("KB-1", "Keyboard", 100m);
var upgraded = baseItem with { Price = 120m };
PricingRule rule = new DiscountRule(0.25m);
decimal finalPrice = rule.Apply(upgraded);

Console.WriteLine($"{upgraded.Tag} final={finalPrice} tax={finalPrice * PricingRule.DefaultTax}");
=== tests
output | Prints discounted product and tax | [KB-1] Keyboard final=90 tax=9
expr | Computes expected price via polymorphism | $var("upgraded").Price === 120 && $var("finalPrice") === 90
code | Uses record, static, virtual, and override | /\brecord\s+Product\b[\s\S]*\bstatic\b[\s\S]*\bvirtual\b[\s\S]*\boverride\b/
code | Uses with expression | /\bwith\s*\{/
