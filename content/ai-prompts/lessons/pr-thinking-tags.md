---
title: Separating Thinking from the Answer
kind: theory_practice
xp: 10
---
=== theory
If the reasoning and the answer are mixed together, it is hard to show only the answer to your users or to read it with code. Ask for **structured output** instead: reasoning in one tag, the answer in another.
```text
Think through the problem in <thinking> tags. Then give only the final answer in <answer> tags.
```
Your application can then display just the `<answer>` part, and you can still read the `<thinking>` part when debugging a bad answer.

These are tags the model **writes**, so in your prompt you only *mention* them. The checker lists them under "Tags mentioned in instructions".

Note: when **extended or adaptive thinking** is switched on through the API, Claude's reasoning arrives in separate thinking blocks automatically, so you do not need `<thinking>` tags for that. The tag technique is for when built-in thinking is off, or when you want reasoning in a specific shape.
=== task
Write a prompt that asks Claude to **pick the better of two delivery options** described in the setup (`OPTIONS`). It must:
1. Put `{{OPTIONS}}` in a tag.
2. Ask for the reasoning inside `<thinking>` tags.
3. Ask for the final choice inside `<answer>` tags.
4. Say that the answer comes **after** the thinking (e.g. "then", "after").
=== hint
"Compare the options in `<options>` tags. Reason in `<thinking>` tags first, then give your choice and a one-sentence reason in `<answer>` tags."
=== starter
Which delivery option is better? Explain.
{{OPTIONS}}
=== setup
==> OPTIONS <==
Option A: 4.99 euros, arrives in 2 days, no tracking.
Option B: 7.50 euros, arrives tomorrow, tracking and signature required.
The parcel is a 300-euro camera and the customer is away the day after tomorrow.
=== solution
Decide which delivery option in <options> tags is better for this customer.

Reason about cost, speed, risk and the customer's schedule in <thinking> tags.
Then give your choice and a one-sentence reason in <answer> tags.

<options>
{{OPTIONS}}
</options>
=== tests
expr | {{OPTIONS}} sits inside a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*OPTIONS\s*\}\}\s*<\/\1>/.test($text())
expr | Asks for reasoning in <thinking> tags | $has("<thinking>")
expr | Asks for the final choice in <answer> tags | $has("<answer>")
expr | The answer comes after the thinking | $pos("<answer>") > $pos("<thinking>") && $has(/\b(then|after|afterwards|finally|once)\b/i)
expr | All tags are balanced | $balanced()
