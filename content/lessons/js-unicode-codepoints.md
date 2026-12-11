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
