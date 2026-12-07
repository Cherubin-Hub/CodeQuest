## Introduction & Basics
- Every Java program runs inside a class with `public static void main(String[] args)`.
- Print lines with `System.out.println(...)` or inline text with `System.out.print(...)`.
- Common primitives: `int`, `double`, `boolean`, `char`, `long`; reference text type: `String`.
- Use `final` for constants and `var` for local type inference (`var total = 42;`).
- Dividing two `int` values truncates toward zero (`5 / 2 == 2`); cast `(double) a / b` or use `5.0 / 2` for decimal division.
- Format strings with `String.format("%.2f", price)` or `System.out.printf("%s: %d%n", name, count)`.
- String helpers: `.length()`, `.trim()`, `.toUpperCase()`, `.substring()`, `.contains()`, `.replace()`, `.equals()`, `.isBlank()`.