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
