---
title: Grounded Answers with RAG
kind: theory_practice
xp: 10
---
=== theory
Now connect retrieval to the model. The retrieved chunks go into the prompt, clearly separated from the question, with an instruction to stick to them:

```
Answer using only the context below. If the answer isn't in the context, say you don't know.
<context>
Refunds are processed within 5 business days.
Refunds require the original receipt.
</context>
Question: How long do refunds take?
```

Why this works:

- **Tags** (`<context>`) keep your documents separate from your instructions.
- **"Only the context"** reduces made-up answers (hallucinations), and **"say you don't know"** gives the model a safe way out.
- **Skip the call when retrieval finds nothing.** If no chunk matches, answering "I don't know." directly is cheaper, faster and more honest than asking the model to guess.

> The offline simulator answers RAG prompts by picking the context sentence that best matches the question, which is a decent imitation of a grounded answer.
=== task
1. Write `build_prompt(question, chunks)` that returns exactly the format above: the instruction line, `<context>`, the chunks one per line, `</context>`, then `Question: ` plus the question (all joined with `"\n"`).
2. Write `answer(question)`:
   - retrieve the top 2 chunks from `DOCS` with the provided `retrieve`,
   - if there are none, return `"I don't know."` **without** calling the API,
   - otherwise send the prompt to `"claude-opus-5-5"` (`max_tokens=500`) and return the reply text.

Expected output:

```
Refunds are processed within 5 business days.
I don't know.
```
=== hint
`"\n".join([INSTRUCTION, "<context>", *chunks, "</context>", "Question: " + question])`.
=== starter
import re
import anthropic

client = anthropic.Anthropic()

INSTRUCTION = "Answer using only the context below. If the answer isn't in the context, say you don't know."
STOP_WORDS = {"a", "an", "the", "is", "are", "do", "does", "i", "how", "what", "you", "of", "to", "my", "long", "take", "within", "by", "sell"}
DOCS = [
    "Refunds are processed within 5 business days.",
    "Shipping is free on orders over $50.",
    "Refunds require the original receipt.",
    "Our support team is available 9am to 5pm on weekdays.",
]


def tokenize(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP_WORDS]


def retrieve(query, docs, k=2):
    def score(doc):
        words = tokenize(doc)
        return sum(words.count(t) for t in set(tokenize(query)))
    ranked = sorted(docs, key=lambda d: -score(d))
    return [d for d in ranked if score(d) > 0][:k]


def build_prompt(question, chunks):
    pass


def answer(question):
    pass


print(answer("How long do refunds take?"))
print(answer("Do you sell gift cards?"))
=== solution
import re
import anthropic

client = anthropic.Anthropic()

INSTRUCTION = "Answer using only the context below. If the answer isn't in the context, say you don't know."
STOP_WORDS = {"a", "an", "the", "is", "are", "do", "does", "i", "how", "what", "you", "of", "to", "my", "long", "take", "within", "by", "sell"}
DOCS = [
    "Refunds are processed within 5 business days.",
    "Shipping is free on orders over $50.",
    "Refunds require the original receipt.",
    "Our support team is available 9am to 5pm on weekdays.",
]


def tokenize(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP_WORDS]


def retrieve(query, docs, k=2):
    def score(doc):
        words = tokenize(doc)
        return sum(words.count(t) for t in set(tokenize(query)))
    ranked = sorted(docs, key=lambda d: -score(d))
    return [d for d in ranked if score(d) > 0][:k]


def build_prompt(question, chunks):
    return "\n".join([INSTRUCTION, "<context>", *chunks, "</context>", "Question: " + question])


def answer(question):
    chunks = retrieve(question, DOCS)
    if not chunks:
        return "I don't know."
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": build_prompt(question, chunks)}],
    )
    return "\n".join(b.text for b in response.content if b.type == "text")


print(answer("How long do refunds take?"))
print(answer("Do you sell gift cards?"))
=== setup
import anthropic
=== tests
output | Grounded answer, then an honest "don't know" | Refunds are processed within 5 business days.\nI don't know.
expr | build_prompt uses the exact layout | build_prompt("Q?", ["A.", "B."]) == INSTRUCTION + "\n<context>\nA.\nB.\n</context>\nQuestion: Q?"
expr | Only the retrieved chunks are sent | anthropic.offline.requests[0]["messages"][0]["content"] == build_prompt("How long do refunds take?", ["Refunds are processed within 5 business days.", "Refunds require the original receipt."])
expr | No API call when nothing is retrieved | len(anthropic.offline.requests) == 1
