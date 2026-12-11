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
