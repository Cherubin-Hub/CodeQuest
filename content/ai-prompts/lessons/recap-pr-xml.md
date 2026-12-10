---
title: Recap: Tagging a Real Request
kind: mastery
xp: 25
gems: 5
---
=== theory
A recap of the chapter:
- Wrap each kind of content (data, rules, examples) in its own **descriptively named tag**.
- Keep tags **balanced** and correctly nested.
- **Refer to tags by name** in your instructions.
- You can also ask for **tagged output**, for example "Put the translation in `<translation>` tags", which makes the answer easy to extract with code later.
=== task
The setup defines `POLICY` (a refund policy) and `QUESTION` (a customer's question). Write a prompt that:
1. Puts `{{POLICY}}` and `{{QUESTION}}` in **two separate** pairs of tags.
2. Has instructions outside the tags that **refer to both tags by name** (e.g. "the policy in `<policy>` tags").
3. Asks for the answer inside a named output tag, such as `<answer>` tags (mention the tag in your instructions).
4. Keeps every tag balanced.
=== hint
Instructions like "Answer the question in `<question>` tags using only the policy in `<policy>` tags. Put your reply in `<answer>` tags." followed by the two tagged blocks.
=== starter
Policy: {{POLICY}}
Question: {{QUESTION}}
Answer the question.
=== setup
==> POLICY <==
Unworn items can be returned within 30 days with a receipt for a full refund. Sale items can be exchanged but not refunded. Gift cards are non-refundable.
==> QUESTION <==
I bought a jacket in the sale three weeks ago and never wore it. Can I get my money back?
=== solution
Answer the customer's question in <question> tags using only the refund policy in <policy> tags.
Be friendly and brief, and put your reply in <answer> tags.

<policy>
{{POLICY}}
</policy>

<question>
{{QUESTION}}
</question>
=== tests
expr | POLICY sits inside its own tag pair | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*POLICY\s*\}\}\s*<\/\1>/.test($text())
expr | QUESTION sits inside its own tag pair | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*QUESTION\s*\}\}\s*<\/\1>/.test($text())
expr | The instructions refer to the data tags by name | $tags().length >= 2 && $tags().every(function (t) { return $instructions().toLowerCase().indexOf("<" + t + ">") !== -1; })
expr | Asks for the answer inside a named output tag | $mentions().some(function (m) { return $tags().indexOf(m) === -1; })
expr | All tags are balanced | $balanced()
