---
title: Validate Text with a Pattern
kind: theory_practice
---
=== theory
A regular expression describes a text pattern. `/^[A-Z]{2}$/` matches exactly two uppercase ASCII letters: ^ anchors the start, $ anchors the end, and {2} repeats a character class twice. `.test(text)` returns a boolean. Keep validation rules explicit rather than claiming that one short expression validates every possible real-world address or name.
=== task
Write `isTicketCode(value)` accepting only strings shaped as two uppercase ASCII letters, a hyphen, then exactly four digits. Example: `AB-0042`. Do not trim or coerce values.
=== hint
Check the type first. Match uppercase letters, a literal hyphen and four digits; reject extra characters and line breaks.
=== starter
function isTicketCode(value) {
  // Check the type and entire string.
}
=== solution
function isTicketCode(value) {
    return typeof value === "string" && value.length === 7 && /^[A-Z]{2}-[0-9]{4}$/.test(value);
}
=== tests
expr | Accepts valid codes | isTicketCode("AB-0042") && isTicketCode("XY-9999")
expr | Rejects partial or lowercase matches | !isTicketCode("ab-1234") && !isTicketCode("AB-12345") && !isTicketCode(" AB-1234") && !isTicketCode("AB-1234\n")
expr | Rejects nonstrings | !isTicketCode(1234) && !isTicketCode(null)
expr | Rejects actual trailing line breaks | !isTicketCode("AB-1234" + String.fromCharCode(10)) && !isTicketCode("AB-1234" + String.fromCharCode(13))

=== quiz
? What does `/^[A-Z]{2}$/.test("ABC")` return?
- `true`
+ `false`
- `"AB"`
> `^` and `$` anchor the whole string, so it must be exactly two uppercase letters.

? What does `/[A-Z]{2}/.test("ABC")` (no anchors) return?
+ `true`
- `false`
> Without `^` and `$`, the pattern only needs to appear somewhere inside the text.

? What does `/^[A-Z]{2}$/.test("ab")` return?
- `true`
+ `false`
> `[A-Z]` matches only uppercase ASCII letters.

? Which pattern matches exactly four digits and nothing else?
- `/\d{4}/`
+ `/^\d{4}$/`
- `/^\d+$/`
> `\d{4}` repeats a digit four times, and the anchors forbid anything extra. `\d+` allows any count.

? What does `.test()` return?
- The matched text
+ A boolean
- The index of the match
> `test` answers yes or no: `true` or `false`.
