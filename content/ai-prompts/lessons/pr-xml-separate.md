---
title: Separate Instructions from Data with XML Tags
kind: theory_practice
xp: 10
---
=== theory
When a prompt mixes your **instructions** with **material to work on** (an email, a document, some code), the model has to guess where one ends and the other begins. Claude was trained to pay attention to **XML-style tags**, so wrapping each kind of content in its own tag removes the guesswork:

```text
Summarise the customer email below in two sentences, then list any questions the customer asks.

<email>
{{EMAIL}}
</email>
```
There are no special "official" tag names: pick descriptive names (`<email>`, `<contract>`, `<code>`, `<instructions>`) and use them consistently. Tags also make it easy to swap the content later and to pull parts out of a response.

**Placeholders.** In this journey `{{EMAIL}}` is a template variable. When a lesson has setup data, the checker fills each `{{NAME}}` with the matching value and prints the **filled-in prompt** in the console, so you can see exactly what the model would receive. Setup values are written like this:
```text
==> EMAIL <==
Hi, my order #4411 arrived broken...
```
=== task
The lesson's setup defines `EMAIL`. Write a prompt that:
1. Asks for a **summary** of the email and a **reply suggestion** (or a list of the customer's questions).
2. Puts the `{{EMAIL}}` placeholder **inside a pair of XML tags** (for example `<email>...</email>`), separate from your instructions.
3. Keeps all tags balanced.
=== hint
Instructions first, then a blank line, then `<email>`, `{{EMAIL}}` on its own line, and `</email>`.
=== starter
Summarise this email and suggest a reply: {{EMAIL}}
=== setup
==> EMAIL <==
Hello, I ordered the blue rain jacket (order #4411) on Monday and received a green one in size M instead of L.
Can I exchange it at a store, or do I have to post it back? Also, will I be charged for shipping?
Thanks, Priya
=== solution
Summarise the customer email below in two sentences, then list each question the customer asks
and suggest a short, friendly reply that answers them.

<email>
{{EMAIL}}
</email>
=== tests
expr | Asks for a summary | $has(/summar/i)
expr | The {{EMAIL}} placeholder sits inside a pair of XML tags | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*EMAIL\s*\}\}\s*<\/\1>/.test($text())
expr | All tags are balanced | $tags().length >= 1 && $balanced()
expr | The filled-in prompt contains the email text | $filled().indexOf("order #4411") !== -1
