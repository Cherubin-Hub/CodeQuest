---
title: Long Documents First, Question Last
kind: theory_practice
xp: 10
---
=== theory
When a prompt includes a long document (a report, a contract, a transcript), **where** you put things matters. Anthropic's long-context guidance:
- Put the **long material at the top** of the prompt, above your instructions and question.
- Put the **question or task at the end**.

In Anthropic's own tests, putting the query at the end improved response quality noticeably, especially with complex or multi-document inputs.

```text
<report>
{{REPORT}}
</report>

Based on the report above, which region grew fastest last quarter, and what reason does the report give?
```
Compare with the weaker order: question first, then pages of text, after which the question is far away from where the model starts writing.
=== task
The setup defines `MINUTES` (a set of meeting minutes). Write a prompt that:
1. Starts with `{{MINUTES}}` inside a tag, **before** any instructions (at most 10 words before the tag).
2. Ends with your **question** about the minutes (it must contain a `?`), after the closing tag.
3. Refers to the document (e.g. "the minutes above").
=== hint
Move the question from the top of the starter to the bottom, and wrap the placeholder in `<minutes>` tags.
=== starter
What did the team decide about the launch date, and who owns the next step?
{{MINUTES}}
=== setup
==> MINUTES <==
Product sync, 4 March. Attendees: Ana (PM), Ben (engineering), Chloe (marketing).
1. Ben reported that the payment integration needs two more weeks of testing.
2. Chloe said the launch campaign can move without extra cost if decided by Friday.
3. Decision: launch moves from 18 March to 1 April.
4. Ana will tell the sales team about the new date by Wednesday.
5. Ben will share a testing plan on Thursday.
=== solution
<minutes>
{{MINUTES}}
</minutes>

Using the meeting minutes above, what did the team decide about the launch date, and who owns each next step?
=== tests
expr | {{MINUTES}} sits inside a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*MINUTES\s*\}\}\s*<\/\1>/.test($text())
expr | The document comes first (at most 10 words before it) | $pos("{{MINUTES}}") !== -1 && $words($text().slice(0, $pos(/<[A-Za-z][\w-]*(\s[^>]*)?>\s*\{\{\s*MINUTES/))) <= 10
expr | The question comes last, after the document | $text().lastIndexOf("?") > $text().lastIndexOf("{{MINUTES}}")
expr | Refers to the document | $has(/above|minutes|document|notes/i, $instructions())
