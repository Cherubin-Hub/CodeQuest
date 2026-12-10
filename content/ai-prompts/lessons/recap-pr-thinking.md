---
title: Recap: A Reasoned Recommendation
kind: mastery
xp: 25
gems: 5
---
=== theory
A recap of the chapter:
- Ask the model to **reason before answering** on multi-step problems.
- **Guide** the reasoning with steps when you know the method.
- Separate reasoning and answer with **`<thinking>` and `<answer>`** tags.
- Remember the trade-off: reasoning costs time and tokens, and modern Claude models can also use built-in extended or adaptive thinking.
=== task
The setup defines `REQUIREMENTS` and `VENDORS`. Write a prompt that recommends a **hosting vendor**:
1. Put each placeholder in its own tag.
2. Give **at least 3 numbered** reasoning steps (e.g. check must-haves, compare costs, note risks).
3. Ask for the reasoning in `<thinking>` tags and the recommendation in `<answer>` tags.
4. Set a **length** for the answer (e.g. "under 80 words", "two sentences").
5. Keep tags balanced.
=== hint
Combine the previous three lessons: tags for the data, a numbered method, then thinking/answer tags and a length limit for the answer.
=== starter
Pick the best vendor for us.
{{REQUIREMENTS}}
{{VENDORS}}
=== setup
==> REQUIREMENTS <==
Budget under 200 euros/month. Servers in the EU. 99.9% uptime guarantee. Daily backups.
==> VENDORS <==
CloudNest: 180 euros/month, EU and US regions, 99.95% uptime, weekly backups.
StackHarbor: 210 euros/month, EU region, 99.9% uptime, daily backups.
Byteshore: 150 euros/month, EU region, 99.9% uptime, daily backups, support by email only.
=== solution
Recommend one hosting vendor from <vendors> for the requirements in <requirements>.

In <thinking> tags, work through these steps:
1. List which requirements each vendor meets and which it misses.
2. Remove any vendor that misses a requirement.
3. Compare the remaining vendors on cost and any risks, such as limited support.

Then give your recommendation in <answer> tags, in under 60 words, naming the vendor and the main reason.

<requirements>
{{REQUIREMENTS}}
</requirements>

<vendors>
{{VENDORS}}
</vendors>
=== tests
expr | REQUIREMENTS is in its own tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*REQUIREMENTS\s*\}\}\s*<\/\1>/.test($text())
expr | VENDORS is in its own tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*VENDORS\s*\}\}\s*<\/\1>/.test($text())
expr | At least 3 numbered reasoning steps | $numbered() >= 3
expr | Reasoning in <thinking> tags, recommendation in <answer> tags | $has("<thinking>") && $has("<answer>")
expr | Sets a length for the answer | $format().indexOf("length") !== -1
expr | All tags are balanced | $balanced()
