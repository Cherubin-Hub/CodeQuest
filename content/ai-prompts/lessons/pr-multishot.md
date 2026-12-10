---
title: Multishot Prompting
kind: theory_practice
xp: 10
---
=== theory
**Multishot** (or few-shot) prompting means giving **several examples**. Anthropic's guidance suggests around **3 to 5** well-chosen examples for best results. Good example sets are:
- **Relevant**: they look like the real inputs.
- **Diverse**: they cover different cases (short and long inputs, edge cases), so the model does not latch onto one accidental pattern.
- **Clearly marked**: each one in `<example>` tags, all of them inside an `<examples>` tag.

```text
Rewrite each customer comment as a neutral, one-line summary for our dashboard.

<examples>
<example>
Comment: The app crashed THREE times while I was paying. Unacceptable!!
Summary: App crashed repeatedly during payment.
</example>
<example>
Comment: love the new layout, way easier to find stuff
Summary: Positive feedback on the new layout's navigation.
</example>
<example>
Comment: How do I change my email address?
Summary: Question about changing account email.
</example>
</examples>
```
Notice how the three examples differ: a complaint, praise and a question. If they were all complaints, the model might turn every comment into a complaint.
=== task
Write a prompt that turns **messy meeting times** into a standard format (for example `Tuesday 14:00-15:00`). Include:
1. **At least 3** examples, each in its own `<example>` tag.
2. All examples inside one `<examples>` tag.
3. Examples that are **all different** from each other (no copy-pasted duplicates).
4. An instruction (outside the tags) explaining the task.
=== hint
Vary the inputs: "tues 2-3pm", "Wednesday at noon for an hour", "fri 9:30 to 10". Each example has an input line and an output line.
=== starter
Convert these meeting times into a standard format like "Tuesday 14:00-15:00".
<example>
Input: tues 2-3pm
Output: Tuesday 14:00-15:00
</example>
=== solution
Convert each meeting time into the standard format "Day HH:MM-HH:MM" using a 24-hour clock.

<examples>
<example>
Input: tues 2-3pm
Output: Tuesday 14:00-15:00
</example>
<example>
Input: Wednesday at noon for an hour
Output: Wednesday 12:00-13:00
</example>
<example>
Input: fri 9:30 to 10
Output: Friday 09:30-10:00
</example>
</examples>
=== tests
expr | Has at least 3 examples | $examples() >= 3
expr | All examples are inside one <examples> tag | $tag("examples") !== null && ($tag("examples").match(/<example(\s[^>]*)?>/gi) || []).length === $examples()
expr | The examples are all different | $tagAll("example").filter(function (e, i, all) { return all.indexOf(e) === i; }).length === $tagAll("example").length
expr | Explains the task outside the tags | $words($instructions()) >= 6
expr | All tags are balanced | $balanced()
