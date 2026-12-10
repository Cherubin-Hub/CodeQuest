---
title: Mastery: Answers with Sources
kind: mastery
xp: 25
gems: 5
---
=== theory
Users trust an answer more when they can check it. A RAG app should return **which documents** it used, not just the text.

Give each document an id and title, and put them in the context with clear markers:

```
<context>
<source id="refunds">Refunds are processed within 5 business days.</source>
<source id="shipping">Shipping is free on orders over $50.</source>
</context>
```

Your code already knows which documents it retrieved, so it can attach their ids to the result:

```python
{"answer": "Refunds are processed within 5 business days.", "sources": ["refunds", "returns"]}
```

This is the shape most RAG backends return to a UI, which then renders the sources as links.
=== task
1. `retrieve(query, k=2)`: score each article in `KB` by the query terms found in its `title` **and** `text` combined (use the provided `tokenize`), return the top `k` article dicts (ties in original order, zero scores excluded).
2. `format_context(articles)`: `<context>`, one `<source id="ID">TEXT</source>` line per article, `</context>`, joined with `"\n"`.
3. `ask(question)`: retrieve; if nothing matches return `{"answer": "I don't know.", "sources": []}` without calling the API. Otherwise send `INSTRUCTION`, the context and `Question: ...` (joined with `"\n"`) to `"claude-opus-5-5"` (`max_tokens=500`) and return `{"answer": reply_text, "sources": [ids of the retrieved articles]}`.

Expected output:

```
Refunds are processed within 5 business days of receiving the item.
Sources: refunds, returns
I don't know.
Sources: none
```
=== hint
Score with `tokenize(a["title"] + " " + a["text"])`. The user message is `"\n".join([INSTRUCTION, format_context(found), "Question: " + question])`.
=== starter
import re
import anthropic

client = anthropic.Anthropic()

INSTRUCTION = "Answer using only the sources below. If the answer isn't there, say you don't know."
STOP_WORDS = {"a", "an", "the", "is", "are", "do", "does", "i", "how", "what", "you", "of", "to", "my", "long", "take", "can", "in"}
KB = [
    {"id": "shipping", "title": "Shipping", "text": "Standard shipping takes 3 to 5 days. Shipping is free on orders over $50."},
    {"id": "refunds", "title": "Refunds", "text": "Refunds are processed within 5 business days of receiving the item."},
    {"id": "returns", "title": "Returns", "text": "You can return an item within 30 days for refunds."},
    {"id": "hours", "title": "Support hours", "text": "Support is available 9am to 5pm on weekdays."},
]


def tokenize(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP_WORDS]


def retrieve(query, k=2):
    pass


def format_context(articles):
    pass


def ask(question):
    pass


for q in ["How long do refunds take?", "Do you have a loyalty program?"]:
    result = ask(q)
    print(result["answer"])
    print("Sources: " + (", ".join(result["sources"]) or "none"))
=== solution
import re
import anthropic

client = anthropic.Anthropic()

INSTRUCTION = "Answer using only the sources below. If the answer isn't there, say you don't know."
STOP_WORDS = {"a", "an", "the", "is", "are", "do", "does", "i", "how", "what", "you", "of", "to", "my", "long", "take", "can", "in"}
KB = [
    {"id": "shipping", "title": "Shipping", "text": "Standard shipping takes 3 to 5 days. Shipping is free on orders over $50."},
    {"id": "refunds", "title": "Refunds", "text": "Refunds are processed within 5 business days of receiving the item."},
    {"id": "returns", "title": "Returns", "text": "You can return an item within 30 days for refunds."},
    {"id": "hours", "title": "Support hours", "text": "Support is available 9am to 5pm on weekdays."},
]


def tokenize(text):
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOP_WORDS]


def retrieve(query, k=2):
    terms = set(tokenize(query))

    def score(article):
        words = tokenize(article["title"] + " " + article["text"])
        return sum(words.count(t) for t in terms)
    ranked = sorted(KB, key=lambda a: -score(a))
    return [a for a in ranked if score(a) > 0][:k]


def format_context(articles):
    lines = ["<context>"]
    for a in articles:
        lines.append(f'<source id="{a["id"]}">{a["text"]}</source>')
    lines.append("</context>")
    return "\n".join(lines)


def ask(question):
    found = retrieve(question)
    if not found:
        return {"answer": "I don't know.", "sources": []}
    prompt = "\n".join([INSTRUCTION, format_context(found), "Question: " + question])
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}],
    )
    text = "\n".join(b.text for b in response.content if b.type == "text")
    return {"answer": text, "sources": [a["id"] for a in found]}


for q in ["How long do refunds take?", "Do you have a loyalty program?"]:
    result = ask(q)
    print(result["answer"])
    print("Sources: " + (", ".join(result["sources"]) or "none"))
=== setup
import anthropic
=== tests
output | Answers with sources, or admits it doesn't know | Refunds are processed within 5 business days of receiving the item.\nSources: refunds, returns\nI don't know.\nSources: none
expr | Retrieval scores title and text | [a["id"] for a in retrieve("support hours")] == ["hours"] and [a["id"] for a in retrieve("free shipping")] == ["shipping"]
expr | Context marks each source with its id | format_context(KB[:1]) == '<context>\n<source id="shipping">Standard shipping takes 3 to 5 days. Shipping is free on orders over $50.</source>\n</context>'
expr | Sends instruction, context and question | anthropic.offline.requests[0]["messages"][0]["content"] == INSTRUCTION + "\n" + format_context([KB[1], KB[2]]) + "\nQuestion: How long do refunds take?"
expr | No API call when nothing matches | len(anthropic.offline.requests) == 1
