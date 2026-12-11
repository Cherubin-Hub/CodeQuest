---
title: Split and Rejoin Text
kind: theory_practice
---
=== theory
split(separator) turns a string into an array. join(separator) turns array items into a string. Choosing the separator matters: splitting on a comma keeps spaces around each resulting item. You can clean each item with a loop and trim(). This simple format has no quoted commas; real CSV needs a dedicated parser.
=== task
Write cleanList(text) for comma-separated words. Trim each word, discard empty words, and return the remaining words joined with " / ".
=== hint
Build a new array with only nonempty trimmed words, then join it.
=== starter
function cleanList(text){
 // Split, clean with a loop, and join.
}
=== solution
function cleanList(text) {
    const words = [];
    for (const word of text.split(",")) {
        const cleaned = word.trim();
        if (cleaned !== "")
            words.push(cleaned);
    }
    return words.join(" / ");
}
=== tests
expr | Cleans words without inventing entries | cleanList(" tea, ,coffee ,milk ")==="tea / coffee / milk"
expr | Handles empty input | cleanList("")===""&&cleanList(",,")===""

=== quiz
? What does `"a, b".split(",")` return?
- `[ 'a', 'b' ]`
+ `[ 'a', ' b' ]`
- `[ 'a,', ' b' ]`
> Splitting on `","` only removes the comma. The space before `b` stays, which is why you `trim` each item.

? What does `"a,,b".split(",")` return?
- `[ 'a', 'b' ]`
- `[ 'a', ',', 'b' ]`
+ `[ 'a', '', 'b' ]`
> There is nothing between the two commas, so you get an empty string in the middle.

? What does `"".split(",")` return?
- `[]`
+ `[ '' ]`
- `''`
> Splitting an empty string gives an array with one empty string, so empty input still needs filtering.

? What does `["tea", "milk"].join(" / ")` return?
+ `"tea / milk"`
- `"tea/milk"`
- `[ 'tea / milk' ]`
> `join` places the separator exactly as written between items and returns one string.

? What does `[].join(" / ")` return?
- `" / "`
- `undefined`
+ `""`
> Joining an empty array gives an empty string, since there are no items to put separators between.
