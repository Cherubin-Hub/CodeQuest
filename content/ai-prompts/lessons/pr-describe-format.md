---
title: Describe the Output Format
kind: theory_practice
xp: 10
---
=== theory
If code will read the answer, or it must fit a layout, **describe the exact format**. The more precise, the more consistent the output:
```text
Read the review in <review> tags and reply with only a JSON object, with no text before or after it:
{
  "product": string,
  "sentiment": "positive" | "neutral" | "negative",
  "rating": number from 1 to 5,
  "summary": one sentence
}
```
Tips for format control:
- **Show the shape**: list the fields and their types, or give a skeleton.
- Say what to do, not only what to avoid: "write in flowing prose paragraphs" works better than "don't use markdown".
- The **style of your prompt** influences the output: a prompt full of bullet points tends to get bullet points back.
- For output that must **always** be valid JSON matching a schema, the Claude API offers **structured outputs**, which constrain the response to your JSON schema. Prompt instructions alone are very reliable but not a guarantee.
=== task
The setup defines `REVIEW`. Write a prompt that extracts data from the review as **JSON**:
1. Put `{{REVIEW}}` in a tag.
2. Ask for **JSON**.
3. Describe **at least 3 fields** (as a skeleton with `"field":` entries, or as a bulleted list).
4. Say the reply should contain **only** the JSON (no other text).
=== hint
Use the skeleton style from the theory, choosing your own fields, and add "Reply with only the JSON object, no other text."
=== starter
<review>
{{REVIEW}}
</review>

Tell me what this review says about the product.
=== setup
==> REVIEW <==
The Breeze 300 desk fan is whisper quiet and the remote is handy, but the base wobbles on carpet. Four stars from me.
=== solution
<review>
{{REVIEW}}
</review>

Extract information from the review above. Reply with only a JSON object, no other text, in this shape:
{
  "product": "product name as written in the review",
  "sentiment": "positive", "neutral" or "negative",
  "rating": number of stars from 1 to 5, or null if not stated,
  "pros": list of short strings,
  "cons": list of short strings
}
=== tests
expr | {{REVIEW}} is in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*REVIEW\s*\}\}\s*<\/\1>/.test($text())
expr | Asks for JSON | $format().indexOf("json") !== -1
expr | Describes at least 3 fields | $count(/"[A-Za-z_]\w*"\s*:/) >= 3 || $bullets() >= 3
expr | Asks for only the JSON | $has(/only (a |the |valid )?(json|object)|no other text|nothing else|no (extra|additional) text|without (any )?(extra|other|additional) text/i)
