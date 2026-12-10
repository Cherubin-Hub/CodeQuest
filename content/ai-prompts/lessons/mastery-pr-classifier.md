---
title: Mastery: A Feedback Classifier
kind: mastery
xp: 25
gems: 5
---
=== theory
Classification is one of the most common real uses of LLMs. A dependable classification prompt has:
- the **list of allowed labels**, each with a short definition,
- **examples** covering several different labels,
- a clear **output format** ("Reply with only the label"),
- what to do with **unclear cases** (an `Other` label).
=== task
The setup defines `FEEDBACK`. Write a prompt that classifies app feedback into **four labels**: `Bug`, `Feature request`, `Praise`, `Other`. Include:
1. All four labels listed in your instructions, with what each one means.
2. At least **3** examples (inside `<examples>` / `<example>` tags) that use **at least 3 different labels**.
3. An output instruction saying to reply with **only** the label (the words `only` and `label`).
4. `{{FEEDBACK}}` in its own tag after the examples.
=== hint
In each example put the feedback in one tag (e.g. `<feedback>`) and the label in another (`<label>`). Choose one bug, one feature request and one praise example.
=== starter
Classify this feedback as Bug, Feature request, Praise or Other: {{FEEDBACK}}
=== setup
==> FEEDBACK <==
It would be great if I could export my workouts to a spreadsheet.
=== solution
Classify the app feedback into exactly one of these labels:
- Bug: something is broken or behaves incorrectly.
- Feature request: the user asks for something new.
- Praise: the user says something positive.
- Other: anything else, including unclear feedback.

Reply with only the label, nothing else.

<examples>
<example>
<feedback>The timer resets every time I lock my phone.</feedback>
<label>Bug</label>
</example>
<example>
<feedback>Please add a dark mode.</feedback>
<label>Feature request</label>
</example>
<example>
<feedback>Best running app I've used, the charts are lovely.</feedback>
<label>Praise</label>
</example>
</examples>

<feedback>
{{FEEDBACK}}
</feedback>
=== tests
expr | Lists all four labels | ["bug", "feature request", "praise", "other"].every(function (l) { return $instructions().toLowerCase().indexOf(l) !== -1; })
expr | Has at least 3 examples inside <examples> | $examples() >= 3 && $tag("examples") !== null
expr | The examples use at least 3 different labels | ["bug", "feature request", "praise", "other"].filter(function (l) { return $tagAll("example").some(function (e) { return e.toLowerCase().indexOf(l) !== -1; }); }).length >= 3
expr | Asks for only the label | $has(/\bonly\b/i, $instructions()) && $has(/label/i, $instructions())
expr | {{FEEDBACK}} is in its own tag after the examples | $pos("{{FEEDBACK}}") > $pos("</examples>") && $pos("</examples>") !== -1 && /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*FEEDBACK\s*\}\}\s*<\/\1>/.test($text())
expr | All tags are balanced | $balanced()
