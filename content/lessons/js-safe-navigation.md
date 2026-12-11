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
