---
title: Know What a String Length Counts
kind: theory_practice
---
=== theory
JavaScript string.length counts UTF-16 code units. A for...of loop or spread iterates Unicode code points instead. Neither necessarily counts user-perceived characters: a grapheme can contain several code points, such as a base letter plus a combining mark. Choose the model your product needs rather than labeling every length as a character count.
=== task
Write codePointCount(text) returning the number of Unicode code points. Do not claim it counts grapheme clusters.
=== hint
Spread the string into an array of code points.
=== starter
function codePointCount(text){}
=== solution
function codePointCount(text) {
    return [...text].length;
}
=== tests
expr | Counts an astral symbol as one code point | codePointCount("A😀B")===3&&codePointCount("")===0
expr | Keeps combining code points distinct | codePointCount("e"+String.fromCharCode(769))===2

=== quiz
? What is `"😀".length`?
- `1`
+ `2`
- `4`
> `length` counts UTF-16 code units, and this emoji needs two of them.

? What is `[..."😀"].length`?
+ `1`
- `2`
- `0`
> Spreading a string iterates Unicode code points, and this emoji is a single code point.

? `"é"` shows as one accented "é". What is `[..."é"].length`?
- `1`
+ `2`
- `3`
> It's a base letter plus a combining mark: two code points that people see as one character (one grapheme).

? Which statement is accurate?
- `length` counts the characters a person sees
- Spreading a string always counts the characters a person sees
+ Code units, code points and user-perceived characters can all give different counts
> Choose the model your product needs and name it honestly, e.g. "code points", not "characters".
