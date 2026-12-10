---
title: Show, Don't Just Tell: One Example
kind: theory_practice
xp: 10
---
=== theory
Describing a style in words is hard ("punchy but informative"). Showing **one example** of what you want is often the fastest way to get the format, tone and length right.

Wrap examples in `<example>` tags so the model can tell the example apart from your instructions and from the real input:
```text
Write a one-line release note for each change I list. Match the style of the example.

<example>
Change: added dark mode to the settings page
Release note: Night owls rejoice: Settings now has a dark mode.
</example>

Changes:
- export to CSV
- faster search
```
Two cautions:
- Claude pays close attention to examples and may copy details from them (the length, the opening words, the emoji). Make sure the example shows **exactly** the behaviour you want.
- Say what the example is for ("match the style", "follow this format") so the model knows which features matter.
=== task
Write a prompt that asks for **friendly one-sentence descriptions of library events**, and include **one example** inside `<example>` tags. The example must:
1. Contain at least **8 words**.
2. Show both an input (an event name) and the description you would want.

Also tell the model what the example is for (mention `example` and words like `style`, `format`, `tone` or `match`).
=== hint
Inside `<example>`: a line "Event: Toddler story time" and a line "Description: ...". Above it: "Match the style of the example."
=== starter
Write friendly one-sentence descriptions for these library events:
- Chess club
- Coding for teens
=== solution
Write a friendly one-sentence description for each library event below, matching the tone and format of the example.

<example>
Event: Toddler story time
Description: Bring your little ones for songs, picture books and a whole lot of giggles every Tuesday morning.
</example>

Events:
- Chess club
- Coding for teens
=== tests
expr | Includes one example in <example> tags | $examples() >= 1 && $balanced()
expr | The example has at least 8 words | $tag("example") !== null && $words($tag("example")) >= 8
expr | The example shows an input and the wanted output (two lines or more) | $tag("example") !== null && $tag("example").split("\n").filter(function (l) { return l.trim(); }).length >= 2
expr | Says what the example is for (style / format / tone / match) | $has(/style|format|tone|match/i, $instructions())
