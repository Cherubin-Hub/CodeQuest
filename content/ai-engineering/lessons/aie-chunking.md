---
title: Chunking Documents
kind: theory_practice
xp: 10
---
=== theory
A model only knows what it was trained on, plus whatever you put in the prompt. **Retrieval-augmented generation (RAG)** answers questions about *your* documents by:

1. splitting the documents into small **chunks**,
2. **retrieving** the chunks most relevant to the question,
3. putting those chunks in the prompt and asking the model to answer **from them**.

This chapter builds that pipeline in plain Python, starting with chunking.

Why not send the whole document? Long prompts cost more, and irrelevant text distracts the model. Small chunks let you send only what matters.

A simple, robust approach is **fixed-size word windows with overlap**:

```
words:   a b c d e f g      size=3, overlap=1  → step = 2
chunks:  "a b c", "c d e", "e f g"
```

The overlap means a sentence that straddles a boundary still appears whole in at least one chunk. Production systems often chunk by tokens, headings or paragraphs instead, but the idea is the same.
=== task
Write `chunk_words(text, size, overlap)`:

1. If `overlap` is not smaller than `size`, raise `ValueError("overlap must be smaller than size")`.
2. Split the text into words. Starting at word 0, take windows of `size` words, moving forward by `size - overlap` each time, and join each window with single spaces.
3. Stop once a window reaches the last word (don't emit a trailing chunk that's fully inside the previous one). Empty text gives `[]`.

Then print the number of chunks in `HANDBOOK` with `size=12, overlap=3` and the first chunk.

Expected output:

```
4
Employees get 25 days of paid leave per year. Leave requests must
```
=== hint
`step = size - overlap`; loop `for start in range(0, len(words), step):`, append `" ".join(words[start:start + size])`, and `break` when `start + size >= len(words)`.
=== starter
HANDBOOK = (
    "Employees get 25 days of paid leave per year. Leave requests must be approved "
    "by your manager. Remote work is allowed up to three days per week. Expense "
    "reports are due by the 5th of each month."
)


def chunk_words(text, size, overlap):
    pass


chunks = chunk_words(HANDBOOK, 12, 3)
print(len(chunks))
print(chunks[0])
=== solution
HANDBOOK = (
    "Employees get 25 days of paid leave per year. Leave requests must be approved "
    "by your manager. Remote work is allowed up to three days per week. Expense "
    "reports are due by the 5th of each month."
)


def chunk_words(text, size, overlap):
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    words = text.split()
    step = size - overlap
    chunks = []
    for start in range(0, len(words), step):
        chunks.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
    return chunks


chunks = chunk_words(HANDBOOK, 12, 3)
print(len(chunks))
print(chunks[0])
=== setup
def _err(fn, *a):
    try:
        fn(*a)
    except ValueError as e:
        return str(e)
=== tests
output | Prints the chunk count and first chunk | 4\nEmployees get 25 days of paid leave per year. Leave requests must
expr | Overlapping windows | chunk_words("a b c d e f g", 3, 1) == ["a b c", "c d e", "e f g"]
expr | No duplicate trailing chunk | chunk_words("a b c d", 3, 1) == ["a b c", "c d"] and chunk_words("a b c", 3, 1) == ["a b c"]
expr | Short and empty text | chunk_words("a b", 3, 1) == ["a b"] and chunk_words("", 3, 1) == []
expr | Rejects overlap >= size | _err(chunk_words, "a b c", 2, 2) == "overlap must be smaller than size"
