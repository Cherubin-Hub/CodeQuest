---
title: Final: Word Stats
kind: mastery
xp: 40
gems: 10
---
=== theory
The music festival collected reviews, and the organisers want to know which words people use most. Real text is messy: capital letters, commas and exclamation marks all get in the way of counting.

Clean each word first, count with a `Counter`, then rank the results. Watch out for ties! `most_common()` keeps tied words in the order they first appeared, but this report needs ties sorted **alphabetically**, so you'll sort with your own key.
=== task
1. Write `word_counts(text)` that returns a `Counter` of the words in `text`. Split on whitespace, strip the characters `.,!?:;` from both ends of each word, lowercase it, and skip anything that ends up empty.
2. Write `top_words(text, n)` that returns a list of the `n` most frequent `(word, count)` tuples, highest count first. Break ties alphabetically. If there are fewer than `n` different words, return them all.
3. Print `Words: <total>, unique: <different words>` for `review`, then its top 5 words, numbered from 1, with the word left-aligned in 8 characters and the count right-aligned in 3: `f"{rank}. {word:<8}{count:>3}"`.

Expected output:

```
Words: 32, unique: 18
1. the       6
2. and       3
3. crowd     3
4. drums     3
5. a         2
```
=== hint
`sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))` sorts by count (highest first), then by word. Slice with `[:n]`.
=== starter
from collections import Counter

review = """The drums started, the crowd cheered, and the band played on.
The band played fast! The crowd danced and the drums never stopped.
What a night: drums, lights and a happy crowd."""


def word_counts(text):
    pass


def top_words(text, n):
    pass


# Print the totals and the top 5

=== solution
from collections import Counter

review = """The drums started, the crowd cheered, and the band played on.
The band played fast! The crowd danced and the drums never stopped.
What a night: drums, lights and a happy crowd."""


def word_counts(text):
    words = [word.strip(".,!?:;").lower() for word in text.split()]
    return Counter(word for word in words if word)


def top_words(text, n):
    counts = word_counts(text)
    ranked = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
    return ranked[:n]


counts = word_counts(review)
print(f"Words: {sum(counts.values())}, unique: {len(counts)}")
for rank, (word, count) in enumerate(top_words(review, 5), start=1):
    print(f"{rank}. {word:<8}{count:>3}")
=== tests
output | Prints the totals and the top 5 table | Words: 32, unique: 18\n1. the       6\n2. and       3\n3. crowd     3\n4. drums     3\n5. a         2
expr | word_counts() cleans words and returns a Counter | word_counts("Go, go! STOP. ? stop;") == {"go": 2, "stop": 2} and type(word_counts("hi")).__name__ == "Counter"
expr | top_words() breaks ties alphabetically | top_words("pear fig pear fig kiwi", 2) == [("fig", 2), ("pear", 2)] and top_words("Kiwi! kiwi, fig", 1) == [("kiwi", 2)]
expr | top_words() returns every word when n is larger | top_words("Owl owl bat", 5) == [("owl", 2), ("bat", 1)]
code | Uses Counter | /Counter\s*\(/
