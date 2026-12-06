---
title: TextField and SecureField
kind: theory_practice
xp: 10
gems: 2
---
=== theory
To capture user text, bind a `TextField` or `SecureField` to an `@State` string using the `$` prefix:

```swift
@State private var email = ""
@State private var secret = ""

VStack {
    TextField("Email", text: $email)
    SecureField("Password", text: $secret)
}
```

`$` turns `@State` into a two-way **Binding** so typing updates the variable and changing the variable updates the field.
=== task
Inside `ContentView`:
1. Declare `@State private var username = ""` and `@State private var password = ""`.
2. In `VStack(spacing: 10)`:
   - Add `TextField("Username", text: $username)`
   - Add `SecureField("Password", text: $password)`
   - If `username.isEmpty`, display `Text("Enter your username")`; otherwise display `Text("Welcome, \(username)")`.
=== hint
Pass `$username` and `$password` (with the `$` prefix) to `text:`.
=== starter
import SwiftUI

struct ContentView: View {
    @State private var username = ""
    @State private var password = ""

    var body: some View {
        VStack(spacing: 10) {
            // Add TextField, SecureField, and conditional greeting Text
        }
    }
}
=== solution
import SwiftUI

struct ContentView: View {
    @State private var username = ""
    @State private var password = ""

    var body: some View {
        VStack(spacing: 10) {
            TextField("Username", text: $username)
            SecureField("Password", text: $password)
            if username.isEmpty {
                Text("Enter your username")
            } else {
                Text("Welcome, \(username)")
            }
        }
    }
}
=== tests
expr | Renders text and password inputs with initial prompt | $exists('[data-view="TextField"]') && $exists('input[type="password"][data-view="SecureField"]') && $text().includes("Enter your username")
expr | Typing username updates greeting live | (await $type("Username", "SwiftDev"), $text().includes("Welcome, SwiftDev"))
expr | Typing into password field updates input value | (await $type("Password", "s3cr3t"), $el('[data-view="SecureField"]').value === "s3cr3t")
code | Uses $username and $password bindings | /\$username[\s\S]*\$password/
