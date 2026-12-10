---
title: Mastery: Grounded Answers with Citations
kind: mastery
xp: 25
gems: 5
---
=== theory
Put the chapter together into a grounded question-answering prompt:
1. **Documents first**, each in its own tag with a source name.
2. **Quotes first**: relevant passages copied word for word.
3. **Answer only from the sources**, citing which document each point comes from.
4. **Permission to say "I don't know"** when the sources do not answer the question.
5. **The question last**.
=== task
The setup defines `POLICY_DOC`, `PRICING_DOC` and `QUESTION`. Write a prompt that:
1. Wraps the two documents in `<document>` tags (each with a `<source>` tag), before the instructions.
2. Asks for relevant quotes in `<quotes>` tags, then the answer in `<answer>` tags.
3. Asks for **citations** (cite / source / which document).
4. Restricts answers to the documents (`only` / `based on`) and allows "I don't know" / "not in the documents".
5. Ends with `{{QUESTION}}` in a tag (after the documents and instructions).
6. Keeps tags balanced.
=== hint
Reuse the `<documents>` layout from the XML chapter, then four short instruction sentences, then the question tag at the very end.
=== starter
Answer {{QUESTION}} using {{POLICY_DOC}} and {{PRICING_DOC}}.
=== setup
==> POLICY_DOC <==
Members can pause their gym membership once per year for up to 3 months. Pauses must be requested 7 days in advance.
==> PRICING_DOC <==
Monthly membership: 39 euros. Annual membership: 390 euros. A paused month costs 5 euros.
==> QUESTION <==
If I pause my monthly membership for two months, how much will I pay during the pause?
=== solution
<documents>
<document index="1">
<source>membership_policy.txt</source>
<document_content>
{{POLICY_DOC}}
</document_content>
</document>
<document index="2">
<source>pricing.txt</source>
<document_content>
{{PRICING_DOC}}
</document_content>
</document>
</documents>

First, copy the passages from the documents that are relevant to the question word for word into <quotes> tags.
Then answer the question in <answer> tags, based only on those quotes, and cite the source of each point.
If the documents do not contain the answer, say you don't know rather than guessing.

<question>
{{QUESTION}}
</question>
=== tests
expr | Two <document> tags, each with a <source> | $tagAll("document").length >= 2 && $tagAll("source").length >= 2
expr | The documents come before the instructions | $pos("{{POLICY_DOC}}") < $pos("<quotes>") && $pos("{{PRICING_DOC}}") < $pos("<quotes>")
expr | Quotes in <quotes> tags, then the answer in <answer> tags | $has("<quotes>") && $has("<answer>") && $pos("<quotes>") < $pos("<answer>")
expr | Asks for citations | $has(/cite|citation|source|which document/i, $instructions())
expr | Answers only from the documents | $has(/\bonly\b|solely|based on/i, $instructions())
expr | Allows "I don't know" | $has(/(don't|do not|doesn't|does not) know|(not|isn't|is not) (in|covered|mentioned|stated)|(don't|do not|doesn't|does not) (contain|cover|say|mention)|can't find|cannot find|unsure|not sure/i, $instructions())
expr | Ends with {{QUESTION}} in a tag | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*QUESTION\s*\}\}\s*<\/\1>\s*$/.test($text())
expr | All tags are balanced | $balanced()
