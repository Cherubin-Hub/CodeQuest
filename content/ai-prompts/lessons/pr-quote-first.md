---
title: Quote the Relevant Passages First
kind: theory_practice
xp: 10
---
=== theory
For questions about long documents, ask Claude to **first pull out the quotes that matter**, then answer using them. This helps the model focus on the relevant parts and cut through everything else, and it makes the answer **easy to check**: you can compare the answer with the quotes.

```text
<contract>
{{CONTRACT}}
</contract>

Find the passages of the contract that are relevant to ending the agreement early.
Copy them word for word into <quotes> tags.
Then, using only those quotes, explain the notice period and any fees in <answer> tags.
```
Two details make this work:
- **Word for word** (exact) quotes, so they can be verified against the source.
- The answer is based **on the quotes**, not on general knowledge.
=== task
The setup defines `HANDBOOK` (an employee handbook extract). Write a prompt that:
1. Puts `{{HANDBOOK}}` in a tag at the top.
2. Asks Claude to **extract relevant quotes** into `<quotes>` tags first.
3. Then answer the question **"How many days can I work remotely each week?"** (or a similar question about remote work) using the quotes, in `<answer>` tags.
=== hint
Order: tagged handbook, then "Find the quotes ... in `<quotes>` tags", then "Then answer ... in `<answer>` tags".
=== starter
<handbook>
{{HANDBOOK}}
</handbook>

How many days can I work remotely each week?
=== setup
==> HANDBOOK <==
Section 4.2 Remote work. Employees may work remotely up to two days per week after completing their probation period.
Remote days must be agreed with the line manager at least one week in advance.
Section 4.3 Equipment. The company provides a laptop; monitors for home use are not reimbursed.
Section 5.1 Holidays. Full-time employees receive 25 days of paid holiday per year.
=== solution
<handbook>
{{HANDBOOK}}
</handbook>

Find the passages of the handbook that are relevant to remote work and copy them word for word into <quotes> tags.
Then, using only those quotes, answer this question in <answer> tags: How many days can I work remotely each week, and are there any conditions?
=== tests
expr | {{HANDBOOK}} sits in a tag at the top | /<([A-Za-z][\w-]*)(\s[^>]*)?>\s*\{\{\s*HANDBOOK\s*\}\}\s*<\/\1>/.test($text()) && $words($text().slice(0, $pos("{{HANDBOOK}}"))) <= 10
expr | Asks for relevant quotes in <quotes> tags | $has("<quotes>") && $has(/quot|passage|excerpt/i, $instructions())
expr | Asks for the answer in <answer> tags after the quotes | $has("<answer>") && $pos("<answer>") > $pos("<quotes>")
expr | Asks about remote work | $has(/remote/i, $instructions())
