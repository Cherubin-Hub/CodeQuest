---
title: Allow "I Don't Know"
kind: theory_practice
xp: 10
---
=== theory
LLMs can **hallucinate**: produce confident statements that are not true. Prompting cannot remove this completely, but a few habits reduce it a lot:
- **Give explicit permission to say "I don't know"** (or "the document doesn't say"). Without it, the model may feel it must produce an answer.
- **Ground the answer in provided sources**: tell the model to use only the documents you supplied, not general knowledge.
- **Ask for evidence**: quotes or citations for each claim, and to retract a claim it cannot support.

```text
<faq>
{{FAQ}}
</faq>

Answer the customer's question using only the FAQ above.
If the FAQ does not contain the answer, say "I don't know based on our FAQ" and suggest contacting support.
Do not guess prices or dates that are not in the FAQ.
```
=== task
The setup defines `FAQ` and `QUESTION` (a question the FAQ does **not** answer). Write a prompt that:
1. Puts both placeholders in tags (the FAQ first, the question near the end).
2. Tells Claude to answer **only** from the FAQ (use `only`, `solely` or `based on`).
3. Gives explicit permission to say it **doesn't know** / that the FAQ **does not contain** the answer.
4. Says what to do instead (e.g. suggest contacting support).
=== hint
Add two sentences: "Answer using only the FAQ" and "If the FAQ doesn't cover the question, say you don't know and suggest emailing support."
=== starter
<faq>
{{FAQ}}
</faq>

Answer this question: {{QUESTION}}
=== setup
==> FAQ <==
Q: How long does shipping take? A: 3-5 working days within the EU.
Q: Can I change my order? A: Yes, within 2 hours of ordering, from your account page.
Q: Do you ship to Norway? A: Yes, with an extra 9 euro fee.
==> QUESTION <==
Do you offer gift wrapping?
=== solution
<faq>
{{FAQ}}
</faq>

Answer the customer's question in <question> tags using only the FAQ above.
If the FAQ does not contain the answer, say that you don't know based on our FAQ, and suggest contacting support at help@example.com.
Do not guess details that are not in the FAQ.

<question>
{{QUESTION}}
</question>
=== tests
expr | FAQ and QUESTION are both in tags | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*FAQ\s*\}\}\s*<\/\1>/.test($text()) && /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*QUESTION\s*\}\}\s*<\/\1>/.test($text())
expr | The FAQ comes before the question | $pos("{{FAQ}}") < $pos("{{QUESTION}}")
expr | Answers only from the FAQ | $has(/\bonly\b|solely|based on/i, $instructions())
expr | Allows "I don't know" | $has(/(don't|do not|doesn't|does not) know|(not|isn't|is not) (in|covered|mentioned|stated)|(doesn't|does not) (contain|cover|say|mention)|can't find|cannot find|unsure|not sure/i, $instructions())
expr | Says what to do instead (e.g. contact support) | $has(/support|contact|email|human|agent|team/i, $instructions())
