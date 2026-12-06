---
title: Challenge: Tip Calculator
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `TextField`, preset selection buttons, computed properties, and currency formatting into a responsive **Tip Calculator**.
=== task
Build `ContentView`:
1. `@State private var billText = "100"` and `@State private var tipPercent = 15`.
2. Computed properties:
   - `var billAmount: Double { Double(billText) ?? 0 }`
   - `var tipAmount: Double { billAmount * Double(tipPercent) / 100 }`
   - `var totalAmount: Double { billAmount + tipAmount }`
3. Helper `func formatMoney(_ amount: Double) -> String` formatting cents to `"$115.00"`.
4. Inside `VStack(spacing: 12)`:
   - `TextField("Bill amount", text: $billText)`
   - `HStack(spacing: 8)` with `Button("10%") { tipPercent = 10 }`, `Button("15%") { tipPercent = 15 }`, `Button("20%") { tipPercent = 20 }`
   - `Text("Tip (\(tipPercent)%): \(formatMoney(tipAmount))")`
   - `Text("Total: \(formatMoney(totalAmount))").font(.title2).bold()`
=== hint
Convert dollars to integer cents (`let cents = Int(amount * 100 + 0.5)`), then build `"$\(cents / 100).\(pad)"`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var billText = "100"
    @State private var tipPercent = 15

    // Add billAmount, tipAmount, totalAmount, and formatMoney

    var body: some View {
        VStack(spacing: 12) {
            TextField("Bill amount", text: $billText)
            // Add 10%, 15%, 20% buttons and Tip/Total texts
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var billText = "100"
    @State private var tipPercent = 15

    var billAmount: Double {
        Double(billText) ?? 0
    }

    var tipAmount: Double {
        self.billAmount * Double(tipPercent) / 100
    }

    var totalAmount: Double {
        self.billAmount + self.tipAmount
    }

    func formatMoney(_ amount: Double) -> String {
        let cents = Int(amount * 100 + 0.5)
        let dollars = cents / 100
        let rem = cents % 100
        let pad = rem < 10 ? "0\(rem)" : "\(rem)"
        return "$\(dollars).\(pad)"
    }

    var body: some View {
        VStack(spacing: 12) {
            TextField("Bill amount", text: $billText)
            HStack(spacing: 8) {
                Button("10%") { tipPercent = 10 }.buttonStyle(.bordered)
                Button("15%") { tipPercent = 15 }.buttonStyle(.bordered)
                Button("20%") { tipPercent = 20 }.buttonStyle(.bordered)
            }
            Text("Tip (\(tipPercent)%): \(formatMoney(self.tipAmount))")
            Text("Total: \(formatMoney(self.totalAmount))")
                .font(.title2)
                .bold()
        }
    }
}
=== tests
expr | Shows initial 15% tip on 100 | $text().includes("Tip (15%): $15.00") && $text().includes("Total: $115.00")
expr | Updating bill to 80 and selecting 20% updates tip and total | (await $type("Bill amount", "80"), await $click('button:nth-of-type(3)'), $text().includes("Tip (20%): $16.00") && $text().includes("Total: $96.00"))
expr | Selecting 10% on 50 yields $5.00 tip and $55.00 total | (await $type("Bill amount", "50"), await $click('button:nth-of-type(1)'), $text().includes("Tip (10%): $5.00") && $text().includes("Total: $55.00"))
