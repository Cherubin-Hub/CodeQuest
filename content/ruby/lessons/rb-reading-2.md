---
title: Reading Mixins and Namespaces
kind: theory_practice
xp: 10
---
=== theory
When reading Ruby libraries, check `module` namespaces (`Billing::Invoice`) and mixed-in methods (`include Taxed`) to see what methods every instance inherits.
=== task
Read `billing.rb` and `main.rb`, then complete `main.rb`:
1. Require `billing` with `require_relative "billing"`.
2. Create `inv1 = Billing::Invoice.new("Acme", 100)` and `inv2 = Billing::Invoice.new("Beta", 200)`.
3. Compute `total = [inv1, inv2].sum(&:total_with_tax)`.
4. Print `inv1.label` and `"Total=#{total}"`.
=== hint
Notice `Taxed` in `billing.rb` provides `total_with_tax` using `Billing::TAX_RATE` (`0.1`), so `100` becomes `110.0` and `200` becomes `220.0`.
=== starter
==> billing.rb <==
module Billing
  TAX_RATE = 0.1

  module Taxed
    def total_with_tax
      subtotal + (subtotal * Billing::TAX_RATE)
    end
  end

  class Invoice
    include Taxed
    attr_reader :client, :subtotal

    def initialize(client, subtotal)
      @client = client
      @subtotal = subtotal
    end

    def label
      "#{@client}: $#{total_with_tax}"
    end
  end
end

==> main.rb <==
require_relative "billing"

# Instantiate two Billing::Invoice items and print inv1.label and Total=...
=== solution
==> billing.rb <==
module Billing
  TAX_RATE = 0.1

  module Taxed
    def total_with_tax
      subtotal + (subtotal * Billing::TAX_RATE)
    end
  end

  class Invoice
    include Taxed
    attr_reader :client, :subtotal

    def initialize(client, subtotal)
      @client = client
      @subtotal = subtotal
    end

    def label
      "#{@client}: $#{total_with_tax}"
    end
  end
end

==> main.rb <==
require_relative "billing"

inv1 = Billing::Invoice.new("Acme", 100)
inv2 = Billing::Invoice.new("Beta", 200)
total = [inv1, inv2].sum(&:total_with_tax)

puts inv1.label
puts "Total=#{total}"
=== tests
output | Prints tax-included invoice label and grand total | Acme: $110.0\nTotal=330.0
code | References Billing::Invoice via require_relative | /require_relative\s+"billing"[\s\S]*Billing::Invoice\.new/
