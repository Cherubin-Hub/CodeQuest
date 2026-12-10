---
title: Prompt Templates and Variables
kind: theory_practice
xp: 10
---
=== theory
In an application you rarely write a prompt by hand each time. You write a **template** once, with **variables** for the parts that change, and your code fills them in:
```text
Write a short, friendly reply to {{CUSTOMER_NAME}} about their {{PRODUCT}}.
Their message is in <message> tags.

<message>
{{MESSAGE}}
</message>
```
Benefits:
- **Consistency**: every request gets the same tested instructions.
- **Testing**: you can run the same template against many inputs.
- **Separation**: fixed instructions stay apart from changing data (often inside tags).

Anthropic's tools use the `{{double braces}}` convention too. In this journey the lesson's setup supplies the values, and the console shows the filled-in prompt. Any `{{NAME}}` without a value is reported as "no value in setup".
=== task
The starter is a one-off prompt with the details typed in. Turn it into a **template** that:
1. Uses **at least 3** placeholders, all of which have values in the setup (`CUSTOMER_NAME`, `PRODUCT`, `ISSUE`, `TONE`).
2. Has **no** unfilled placeholders.
3. No longer hard-codes the customer's name (`Maria`) or the product (`Aero blender`).
4. Puts the customer's issue in a tag.
=== hint
Replace each specific detail with its placeholder: `Maria` with `{{CUSTOMER_NAME}}`, and so on. Check the console's "Placeholders" line.
=== starter
Write a reply to Maria about her Aero blender.
Her issue: the lid cracked after two uses.
Use an apologetic tone.
=== setup
CUSTOMER_NAME = Maria
PRODUCT = Aero blender
TONE = apologetic and warm
==> ISSUE <==
The lid cracked after two uses. I'd like a replacement lid, not a whole new blender.
=== solution
Write a short reply to {{CUSTOMER_NAME}} about their {{PRODUCT}}.
Use a {{TONE}} tone, address their issue directly, and explain the next step.

<issue>
{{ISSUE}}
</issue>
=== tests
expr | Uses at least 3 placeholders | $placeholders().length >= 3
expr | Every placeholder has a value in the setup | $unfilled().length === 0
expr | Does not hard-code the customer name or product | !$has("Maria") && !$has("Aero blender")
expr | The issue is in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*ISSUE\s*\}\}\s*<\/\1>/.test($text())
