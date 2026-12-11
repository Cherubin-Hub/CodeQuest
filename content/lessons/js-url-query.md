---
title: Encode Query Parameters Correctly
kind: theory_practice
---
=== theory
Hand-concatenating a query string breaks when values contain spaces, ampersands, equals signs, or Unicode. URL and URLSearchParams encode values and preserve the distinction between a delimiter and data. Encoding is not permission checking or sanitizing HTML; it solves a different boundary problem. Keep URL construction separate from actually sending a request.
=== task
Write searchURL(base,query,page) using URL and searchParams. Preserve existing parameters while setting q and page. base is an absolute URL. Return the resulting URL string.
=== hint
Use new URL(base), then searchParams.set for each value.
=== starter
function searchURL(base,query,page){}
=== solution
function searchURL(base, query, page) {
    const url = new URL(base);
    url.searchParams.set("q", query);
    url.searchParams.set("page", String(page));
    return url.toString();
}
=== tests
expr | Preserves data with reserved characters | (()=>{const u=new URL(searchURL("https://example.test/search?lang=en","tea & coffee",2));return u.searchParams.get("q")==="tea & coffee"&&u.searchParams.get("page")==="2"&&u.searchParams.get("lang")==="en";})()
=== quiz
? With `query = "tea & coffee"`, what goes wrong in `base + "?q=" + query`?
- Nothing, browsers fix it automatically
+ The `&` starts a new parameter, so `q` becomes `"tea "`
- The URL constructor throws
> Unencoded `&` is a delimiter, so part of the value is read as a separate parameter.

? What does this print?
```js
const u = new URL("https://example.test/search?lang=en");
u.searchParams.set("q", "tea & coffee");
console.log(u.toString());
```
- `https://example.test/search?q=tea & coffee`
+ `https://example.test/search?lang=en&q=tea+%26+coffee`
- `https://example.test/search?q=tea+%26+coffee`
> Existing parameters are kept, and `searchParams` encodes the space as `+` and `&` as `%26`.

? What does this print?
```js
const p = new URLSearchParams("page=1");
p.set("page", "2");
p.append("tag", "a");
p.append("tag", "b");
console.log(p.toString());
```
+ `page=2&tag=a&tag=b`
- `page=1&page=2&tag=a&tag=b`
- `page=2&tag=b`
> `set` replaces any existing value for the key. `append` adds another entry, even if the key exists.

? What does `new URL("/search")` do?
+ Throws a `TypeError`, because a relative URL needs a base
- Returns a URL relative to the current folder
- Returns `"/search"` as a string
> The URL constructor needs an absolute URL, or a relative one plus a base argument.

? Does URL encoding make a value safe to put into HTML?
- Yes, encoded values cannot contain markup
+ No, it only keeps data separate from URL delimiters
> Encoding solves the URL boundary. HTML escaping and permission checks are different problems.
