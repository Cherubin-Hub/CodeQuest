---
title: Challenge: Sign-Up Form
kind: mastery
xp: 25
gems: 5
---
=== theory
`Form` and `Section` group inputs cleanly for settings and sign-up screens, while `@State` handles live validation before submission.
=== task
Build a Sign-Up `Form` in `ContentView`:
1. Declare `@State private var email = ""`, `@State private var password = ""`, `@State private var agreed = false`, and `@State private var submitted = false`.
2. Inside `Form`:
   - `Section("Account")` with `TextField("Email", text: $email)` and `SecureField("Password", text: $password)`.
   - `Section("Preferences")` with `Toggle("Accept Terms", isOn: $agreed)`.
   - `Button("Create Account") { if !email.isEmpty && agreed { submitted = true } }.buttonStyle(.borderedProminent)`
   - If `submitted` is `true`, render `Text("Account ready for \(email)")`.
=== hint
Only set `submitted = true` when `!email.isEmpty && agreed`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var email = ""
    @State private var password = ""
    @State private var agreed = false
    @State private var submitted = false

    var body: some View {
        Form {
            // Add Account Section, Preferences Section, Button, and confirmation Text
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var email = ""
    @State private var password = ""
    @State private var agreed = false
    @State private var submitted = false

    var body: some View {
        Form {
            Section("Account") {
                TextField("Email", text: $email)
                SecureField("Password", text: $password)
            }
            Section("Preferences") {
                Toggle("Accept Terms", isOn: $agreed)
            }
            Button("Create Account") {
                if !email.isEmpty && agreed {
                    submitted = true
                }
            }
            .buttonStyle(.borderedProminent)
            if submitted {
                Text("Account ready for \(email)")
            }
        }
    }
}
=== tests
expr | Does not submit when email is empty or terms unchecked | (await $click("Create Account"), !$text().includes("Account ready"))
expr | Submits when email provided and terms accepted | (await $type("Email", "ada@swift.dev"), await $click("Accept Terms"), await $click("Create Account"), $text().includes("Account ready for ada@swift.dev"))
code | Uses Form and Section | /Form[\s\S]*Section\s*\(\s*"Account"[\s\S]*Section\s*\(\s*"Preferences"/
