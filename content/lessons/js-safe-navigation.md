---
title: Allowlist URL Protocols
kind: theory_practice
---
=== theory
A value that looks like a URL may use javascript:, data:, or another protocol your application should not navigate to. Parse against a known base and allow only the protocols your contract requires. This is a navigation policy, not a universal sanitizer. Cross-origin navigation may still be allowed or forbidden by a separate business rule.
=== task
Write safeURL(value,base) returning a resolved URL string only for http: or https:, otherwise null. Return null for malformed input. Relative links resolve against base.
=== hint
Use URL parsing and compare the protocol against a small allowlist.
=== starter
function safeURL(value,base){}
=== solution
function safeURL(value, base) {
    try {
        const url = new URL(value, base);
        return ["http:", "https:"].includes(url.protocol) ? url.href : null;
    }
    catch {
        return null;
    }
}
=== tests
expr | Resolves normal navigation | safeURL("/help","https://example.test/app")==="https://example.test/help"
expr | Rejects executable and data protocols | safeURL("javascript:alert(1)","https://example.test") === null && safeURL("data:text/html,x","https://example.test") === null
=== quiz
? What does this print?
```js
const u = new URL("JaVaScRiPt:alert(1)", "https://example.test");
console.log(u.protocol);
```
- `https:`
- `JaVaScRiPt:`
+ `javascript:`
> An absolute URL ignores the base, and the protocol is normalized to lowercase. Check the parsed protocol, not the raw text.

? What does this print?
```js
console.log(new URL("/help", "https://example.test/app/page").href);
```
- `https://example.test/app/help`
- `https://example.test/app/page/help`
+ `https://example.test/help`
> A path starting with `/` replaces the whole path of the base.

? What does this print?
```js
console.log(new URL("help", "https://example.test/app/page").href);
```
- `https://example.test/help`
- `https://example.test/app/page/help`
+ `https://example.test/app/help`
> A relative path without `/` replaces only the last segment of the base path.

? Why allow only `http:` and `https:` instead of blocking `javascript:`?
- Blocking is slower
- `javascript:` cannot be detected after parsing
+ A blocklist misses other risky protocols like `data:`, while an allowlist names exactly what is permitted
> Listing what your contract needs is safer than trying to list every dangerous scheme.

? The URL constructor throws for some malformed input. What should `safeURL` do?
- Let the `TypeError` escape to the caller
+ Catch it and return `null`
- Return the original string
> The contract says malformed input returns `null`, the same as a forbidden protocol.
